import { vi } from "vitest";

import { defineSimpleRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./SchedulesPage", () => ({
  SchedulesPage: () => <div>Schedules page</div>
}));

import { mount, unmount, update } from "./index";

defineSimpleRemoteEntryTests({
  appId: "schedules",
  entry: { mount, unmount, update },
  basename: "/schedules",
  listPath: "/schedules",
  marker: "Schedules page"
});
