import { expect, type Locator } from "@playwright/test";

export async function expectReadableText(root: Locator) {
  const entries = await root.evaluate((element) => {
    type Color = [number, number, number, number];
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas color parsing is unavailable");

    const parse = (value: string): Color => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const channels = context.getImageData(0, 0, 1, 1).data;
      return [channels[0], channels[1], channels[2], channels[3] / 255];
    };
    const withOpacity = (color: Color, opacity: number): Color => {
      const alpha = color[3] * opacity;
      return alpha ? [color[0], color[1], color[2], alpha] : [0, 0, 0, 0];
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

    const inspect = (node: Element, text: string, color: string) => {
      const layers: { color: Color; opacity: number }[] = [];
      let opacity = 1;
      for (let ancestor: Element | null = node; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        const layerOpacity = Number(style.opacity);
        layers.push({ color: parse(style.backgroundColor), opacity: layerOpacity });
        opacity *= layerOpacity;
      }
      const textRects = [...node.getClientRects()];
      let background: Color = [255, 255, 255, 1];
      for (const layer of layers.reverse()) {
        background = over(withOpacity(layer.color, layer.opacity), background);
      }
      const selectionIndicator = node
        .closest('[data-slot="sidebar-item"][aria-current="page"]')
        ?.closest('[data-slot="sidebar-nav"]')
        ?.querySelector<HTMLElement>(
          '[data-slot="sidebar-selection-indicator"][data-visible="true"]'
        );
      const indicatorRect = selectionIndicator?.getBoundingClientRect();
      if (
        selectionIndicator &&
        indicatorRect &&
        textRects.some(
          rect =>
            Math.min(rect.right, indicatorRect.right) > Math.max(rect.left, indicatorRect.left) &&
            Math.min(rect.bottom, indicatorRect.bottom) > Math.max(rect.top, indicatorRect.top)
        )
      ) {
        const indicatorStyle = getComputedStyle(selectionIndicator);
        background = over(
          withOpacity(
            parse(indicatorStyle.backgroundColor),
            Number(indicatorStyle.opacity)
          ),
          background
        );
      }
      const foreground = over(withOpacity(parse(color), opacity), background);
      const front = luminance(foreground), back = luminance(background);
      const rects = textRects.map(rect => ({
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left
      }));
      const style = getComputedStyle(node);
      return [{ text: text.trim(),
        tag: node.tagName,
        className: node.getAttribute("class"),
        parentTag: node.parentElement?.tagName,
        parentClass: node.parentElement?.getAttribute("class"),
        clip: style.clip,
        clipPath: style.clipPath,
        overflow: style.overflow,
        rects,
        foreground, background,
        ratio: (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05) }];
    };
    const rendered = (rect: DOMRect, node: Element) => {
      if (rect.width <= 0.5 || rect.height <= 0.5) return false;
      let left = Math.max(rect.left, 0);
      let right = Math.min(rect.right, window.innerWidth);
      let top = Math.max(rect.top, 0);
      let bottom = Math.min(rect.bottom, window.innerHeight);
      for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        if (style.overflowX === "visible" && style.overflowY === "visible") continue;
        const box = ancestor.getBoundingClientRect();
        left = Math.max(left, box.left);
        right = Math.min(right, box.right);
        top = Math.max(top, box.top);
        bottom = Math.min(bottom, box.bottom);
      }
      return right > left + 0.5 && bottom > top + 0.5;
    };

    return [element, ...element.querySelectorAll("*")].flatMap(node => {
      if (!node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return [];
      const entries = [];
      const texts = [...node.childNodes].filter(child => {
        if (child.nodeType !== Node.TEXT_NODE || !child.textContent?.trim()) return false;
        const range = document.createRange();
        range.selectNodeContents(child);
        return [...range.getClientRects()].some(rect => rendered(rect, node));
      });
      if (texts.length) {
        entries.push(...inspect(
          node,
          texts.map(text => text.textContent?.trim()).join(" "),
          getComputedStyle(node).color
        ));
      }
      const textualInput =
        node instanceof HTMLTextAreaElement ||
        (node instanceof HTMLInputElement &&
          !["checkbox", "radio", "file", "range", "color", "hidden"].includes(node.type));
      if (textualInput) {
        const control = node as HTMLInputElement | HTMLTextAreaElement;
        const value = control.value.trim() || control.placeholder.trim();
        if (value) {
          const color = control.value.trim()
            ? getComputedStyle(node).color
            : getComputedStyle(node, "::placeholder").color;
          entries.push(...inspect(node, value, color));
        }
      }
      return entries;
    });
  });
  const diagnostics = entries.length
    ? null
    : await root.evaluate((element) => ({
        text: (element.textContent ?? "").trim().slice(0, 240),
        rect: element.getBoundingClientRect().toJSON(),
        chain: Array.from(
          { length: 6 },
          (_, index) => {
            let current: Element | null = element;
            for (let step = 0; current && step < index; step += 1) {
              current = current.parentElement;
            }
            if (!current) return null;
            const style = getComputedStyle(current);
            return {
              tag: current.tagName,
              className: current.getAttribute("class"),
              opacity: style.opacity,
              visibility: style.visibility,
              display: style.display
            };
          }
        )
      }));
  expect(entries.length, JSON.stringify(diagnostics)).toBeGreaterThan(0);
  for (const entry of entries) {
    expect(entry.ratio, JSON.stringify(entry)).toBeGreaterThanOrEqual(4.5);
  }
  return entries;
}
