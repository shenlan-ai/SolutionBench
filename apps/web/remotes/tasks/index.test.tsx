import { vi } from "vitest";

import { defineSimpleRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./TasksPage", () => ({
  TasksPage: () => <div>Tasks page</div>
}));

import { mount, unmount, update } from "./index";

defineSimpleRemoteEntryTests({
  appId: "tasks",
  entry: { mount, unmount, update },
  basename: "/tasks",
  listPath: "/tasks",
  marker: "Tasks page"
});
