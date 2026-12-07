import { vi } from "vitest";

import { defineRoutedRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./RunsPage", () => ({
  RunsPage: () => <div>Runs page</div>,
  RunDetailPage: () => <div>Run detail page</div>
}));

import { mount, unmount, update } from "./index";

defineRoutedRemoteEntryTests({
  appId: "runs",
  entry: { mount, unmount, update },
  basename: "/runs",
  listPath: "/runs",
  detailPath: "/runs/run-1",
  listMarker: "Runs page",
  detailMarker: "Run detail page"
});
