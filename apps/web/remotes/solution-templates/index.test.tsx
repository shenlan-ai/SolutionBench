import { vi } from "vitest";

import { defineRoutedRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./SolutionTemplatesPage", () => ({
  SolutionTemplatesPage: () => <div>Solution templates page</div>,
  SolutionTemplateDetailPage: () => <div>Solution template detail page</div>
}));

import { mount, unmount, update } from "./index";

defineRoutedRemoteEntryTests({
  appId: "solution-templates",
  entry: { mount, unmount, update },
  basename: "/solution-templates",
  listPath: "/solution-templates",
  detailPath: "/solution-templates/template-1",
  listMarker: "Solution templates page",
  detailMarker: "Solution template detail page"
});
