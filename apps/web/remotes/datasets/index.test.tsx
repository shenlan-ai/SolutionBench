import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  publishRemotePage: vi.fn(),
  clearRemotePage: vi.fn()
}));

vi.mock("./DatasetsPage", () => ({
  DatasetsPage: () => <div>Datasets page</div>
}));

vi.mock("../../src/shared/microfrontend/remote-root", async () => {
  const actual = await vi.importActual<typeof import("../../src/shared/microfrontend/remote-root")>(
    "../../src/shared/microfrontend/remote-root"
  );
  return {
    ...actual,
    publishRemotePage: mocks.publishRemotePage,
    clearRemotePage: mocks.clearRemotePage
  };
});

import { mount, unmount, update } from "./index";
import type { MicroAppProps } from "../../src/shared/microfrontend/types";

function runtimeProps(pathname = "/datasets"): MicroAppProps {
  return {
    appId: "datasets",
    basename: "/datasets",
    pathname,
    locale: "zh-CN",
    api: {} as MicroAppProps["api"],
    queryClient: {} as MicroAppProps["queryClient"],
    navigate: vi.fn()
  };
}

describe("datasets remote entry", () => {
  beforeEach(() => {
    mocks.publishRemotePage.mockReset();
    mocks.clearRemotePage.mockReset();
  });

  it("publishes the page through the host bridge without creating a remote React root", () => {
    const container = document.createElement("div");
    const props = runtimeProps();

    mount(container, props);

    expect(mocks.publishRemotePage).toHaveBeenCalledTimes(1);
    expect(mocks.publishRemotePage).toHaveBeenCalledWith(props, expect.anything());
    expect(container).toBeEmptyDOMElement();
  });

  it("updates the published page with the latest host props", () => {
    const container = document.createElement("div");
    const first = runtimeProps("/datasets");
    const second = runtimeProps("/datasets/dataset-1");

    mount(container, first);
    update(container, second);

    expect(mocks.publishRemotePage).toHaveBeenNthCalledWith(2, second, expect.anything());
  });

  it("ignores updates and unmounts from a stale container", () => {
    const active = document.createElement("div");
    const stale = document.createElement("div");
    const props = runtimeProps();

    mount(active, props);
    update(stale, runtimeProps("/datasets/stale"));
    unmount(stale);

    expect(mocks.publishRemotePage).toHaveBeenCalledTimes(1);
    expect(mocks.clearRemotePage).not.toHaveBeenCalled();
  });

  it("clears host content when the active remote unmounts", () => {
    const container = document.createElement("div");
    const props = runtimeProps();

    mount(container, props);
    unmount(container);

    expect(mocks.clearRemotePage).toHaveBeenCalledWith(props);
  });
});
