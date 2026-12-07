import { vi } from "vitest";

import { defineRoutedRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./PlansPage", () => ({
  PlansPage: () => <div>Plans page</div>,
  PlanDetailPage: () => <div>Plan detail page</div>
}));

import { mount, unmount, update } from "./index";

defineRoutedRemoteEntryTests({
  appId: "plans",
  entry: { mount, unmount, update },
  basename: "/plans",
  listPath: "/plans",
  detailPath: "/plans/plan-1",
  listMarker: "Plans page",
  detailMarker: "Plan detail page"
});
