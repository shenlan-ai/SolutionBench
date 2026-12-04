import { vi } from "vitest";

import { defineRoutedRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./SolutionsPage", () => ({
  SolutionsPage: () => <div>Solutions page</div>,
  SolutionDetailPage: () => <div>Solution detail page</div>
}));

import { mount, unmount, update } from "./index";

defineRoutedRemoteEntryTests({
  appId: "solutions",
  entry: { mount, unmount, update },
  basename: "/solutions",
  listPath: "/solutions",
  detailPath: "/solutions/solution-1",
  listMarker: "Solutions page",
  detailMarker: "Solution detail page"
});
