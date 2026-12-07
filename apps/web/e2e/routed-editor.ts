import type { Locator, Page } from "@playwright/test";

export function routedEditor(page: Page): Locator {
  return page.locator(".resource-editor-workspace");
}

export function routedCatalogLink(page: Page, catalog: string): Locator {
  return page.locator(`.toolbar-breadcrumb a[href="/${catalog}"]`);
}
