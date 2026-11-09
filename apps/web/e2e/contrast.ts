import { expect, type Locator } from "@playwright/test";

export async function expectReadableText(root: Locator) {
  const entries = await root.evaluate((element) => {
    type Color = [number, number, number, number];
    const parse = (value: string): Color => {
      const channels = value.match(/[\d.]+/g)?.map(Number);
      if (!channels || channels.length < 3) throw new Error(`Unsupported color: ${value}`);
      return [channels[0], channels[1], channels[2], channels[3] ?? 1];
    };
    const over = (front: Color, back: Color): Color => {
      const alpha = front[3] + back[3] * (1 - front[3]);
      return alpha ? [
        ...[0, 1, 2].map(index =>
          (front[index] * front[3] + back[index] * back[3] * (1 - front[3])) / alpha
        ), alpha
      ] as Color : [0, 0, 0, 0];
    };
    const luminance = (color: Color) => color.slice(0, 3)
      .map(channel => channel / 255)
      .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

    return [element, ...element.querySelectorAll("*")].flatMap(node => {
      if (!node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ||
        node.closest('[disabled], [aria-disabled="true"]')) return [];
      const texts = [...node.childNodes].filter(child => {
        if (child.nodeType !== Node.TEXT_NODE || !child.textContent?.trim()) return false;
        const range = document.createRange();
        range.selectNodeContents(child);
        return [...range.getClientRects()].some(rect => rect.width > 0 && rect.height > 0 &&
          rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight);
      });
      if (!texts.length) return [];
      let foreground = parse(getComputedStyle(node).color);
      let background: Color = [0, 0, 0, 0];
      for (let ancestor: Element | null = node; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        const layer = parse(style.backgroundColor);
        foreground = over(foreground, layer);
        background = over(background, layer);
        foreground[3] *= Number(style.opacity);
        background[3] *= Number(style.opacity);
      }
      foreground = over(foreground, [255, 255, 255, 1]);
      background = over(background, [255, 255, 255, 1]);
      const front = luminance(foreground), back = luminance(background);
      return [{ text: texts.map(text => text.textContent?.trim()).join(" "),
        className: node.getAttribute("class"), foreground, background,
        ratio: (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05) }];
    });
  });
  expect(entries.length, "contrast check must inspect visible text").toBeGreaterThan(0);
  for (const entry of entries) {
    expect(entry.ratio, JSON.stringify(entry)).toBeGreaterThanOrEqual(4.5);
  }
  return entries;
}
