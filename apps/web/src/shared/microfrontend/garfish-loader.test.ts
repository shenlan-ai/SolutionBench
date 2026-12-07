import { afterEach, describe, expect, it, vi } from "vitest";
import type { interfaces } from "@garfish/core";

import {
  createGarfishLoader,
  releaseGarfishProvider
} from "./garfish-loader";
import {
  clearRemoteProvider,
  getRemoteProvider
} from "./provider-registry";
import type { MicroAppProps } from "./types";

function runtimeProps(overrides: Partial<MicroAppProps> = {}): MicroAppProps {
  return {
    appId: "datasets",
    basename: "/datasets",
    pathname: "/datasets",
    locale: "zh-CN",
    api: {} as MicroAppProps["api"],
    queryClient: {} as MicroAppProps["queryClient"],
    navigate: vi.fn(),
    ...overrides
  };
}

function appInfo(name: string, props: MicroAppProps = runtimeProps()): interfaces.AppInfo {
  return {
    name,
    entry: "/remotes/datasets/index.html",
    props
  };
}

function provider(): interfaces.Provider {
  return {
    render: vi.fn(),
    destroy: vi.fn()
  };
}

afterEach(() => {
  clearRemoteProvider("datasets");
});

describe("createGarfishLoader", () => {
  it("registers the provider exposed by the remote entry", () => {
    const remoteProvider = provider();
    const loader = createGarfishLoader();
    const info = appInfo("datasets");

    expect(loader(remoteProvider, info)).toBeUndefined();
    expect(getRemoteProvider("datasets")).toBe(remoteProvider);
  });

  it("reports provider validation failures to the host", () => {
    const onRemoteError = vi.fn();
    const loader = createGarfishLoader();
    const info = appInfo(
      "runs",
      runtimeProps({ appId: "runs", onRemoteError })
    );

    expect(() => loader(undefined, info)).toThrow(
      "must expose __GARFISH_EXPORTS__.provider"
    );
    expect(onRemoteError).toHaveBeenCalledWith(expect.any(Error));
  });

  it("rejects providers without a Garfish lifecycle", () => {
    const loader = createGarfishLoader();
    expect(() => loader({} as interfaces.Provider, appInfo("tasks"))).toThrow(
      "provider must expose render and destroy"
    );
  });

  it("clears the active provider when the remote is released", () => {
    const remoteProvider = provider();
    const info = appInfo("datasets");
    createGarfishLoader()(remoteProvider, info);

    releaseGarfishProvider(info);

    expect(getRemoteProvider("datasets")).toBeUndefined();
  });
});
