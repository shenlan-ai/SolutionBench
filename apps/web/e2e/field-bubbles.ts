import { expect, type Locator } from "@playwright/test";

export async function openFieldBubble(scope: Locator, name: string, english = false) {
  const action = english ? "(?:Expand|Collapse)" : "(?:展开|收起)";
  const toggle = scope.getByRole("button", {
    name: new RegExp(`^${action} ${escapeRegExp(name)}$`)
  });
  await expect(toggle).toHaveCount(1);
  const bubble = toggle.locator("xpath=ancestor::article[@data-editable-field-bubble][1]");
  await expect(bubble).toHaveCount(1);
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  return bubble;
}

export async function revealFieldBubbleAncestors(target: Locator) {
  const ancestors = target.locator(
    "xpath=ancestor::article[@data-editable-field-bubble]"
  );
  const count = await ancestors.count();
  for (let index = 0; index < count; index += 1) {
    const bubble = ancestors.nth(index);
    const toggle = bubble
      .locator(':scope > header .field-list-expand')
      .getByRole('button');
    if ((await toggle.count()) === 0) continue;
    if ((await toggle.getAttribute("aria-expanded")) !== "true") {
      await toggle.click();
    }
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
