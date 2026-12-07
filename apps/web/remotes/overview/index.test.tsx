import { vi } from "vitest";

import { defineSimpleRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./OverviewPage", () => ({
  OverviewPage: () => <div>Overview page</div>
}));

import { mount, unmount, update } from "./index";

defineSimpleRemoteEntryTests({
  appId: "overview",
  entry: { mount, unmount, update },
  basename: "/overview",
  listPath: "/overview",
  marker: "Overview page"
});
