import { describe, expect, it } from "vitest";

import { sidebarAppIds } from "./microfrontend/types";
import {
  PAGE_BFF_MAPPINGS,
  SERVICE_LAYER_FLOW,
  missingPageBffMappings,
  pageBffMappingFor,
  pageBffOwnsPath
} from "./service-layers";

describe("page BFF service-layer mapping", () => {
  it("covers every sidebar app exactly once", () => {
    expect(missingPageBffMappings()).toEqual([]);
    expect(PAGE_BFF_MAPPINGS.map((mapping) => mapping.appId)).toEqual(sidebarAppIds);
    expect(new Set(PAGE_BFF_MAPPINGS.map((mapping) => mapping.appId)).size).toBe(
      sidebarAppIds.length
    );
    expect(new Set(PAGE_BFF_MAPPINGS.map((mapping) => mapping.bffId)).size).toBe(
      sidebarAppIds.length
    );
  });

  it("keeps the required gateway direction and prevents BFF-to-BFF calls", () => {
    expect(SERVICE_LAYER_FLOW).toEqual([
      "external-gateway",
      "page-bff",
      "internal-gateway",
      "domain-service"
    ]);
    for (const mapping of PAGE_BFF_MAPPINGS) {
      expect(mapping.upstream).toBe("external-gateway");
      expect(mapping.downstream).toBe("internal-gateway");
      expect(mapping.domainServices.length).toBeGreaterThan(0);
    }
  });

  it("uses stable /api/v1 resource semantics without duplicate entries", () => {
    for (const mapping of PAGE_BFF_MAPPINGS) {
      expect(mapping.publicRoutePrefix).toBe("/api/v1");
      expect(mapping.resourcePrefixes.length).toBeGreaterThan(0);
      expect(new Set(mapping.resourcePrefixes).size).toBe(mapping.resourcePrefixes.length);
      expect(
        [...mapping.resourcePrefixes, ...mapping.transports.sse, ...mapping.transports.uploads].every(
          (path) => path.startsWith("/api/v1/")
        )
      ).toBe(true);
    }
  });

  it("declares the owned SSE and upload transports explicitly", () => {
    expect(pageBffMappingFor("runs").transports.sse).toEqual([
      "/api/v1/runs/{runId}/events"
    ]);
    expect(pageBffMappingFor("datasets").transports.uploads).toContain(
      "/api/v1/uploads/{uploadId}/chunks"
    );
    expect(pageBffMappingFor("overview").transports).toEqual({ sse: [], uploads: [] });
  });

  it("matches resource paths only inside the declared page ownership", () => {
    expect(pageBffOwnsPath("datasets", "/api/v1/datasets/demo/versions?cursor=x")).toBe(true);
    expect(pageBffOwnsPath("datasets", "/api/v1/runs/demo/events")).toBe(false);
    expect(pageBffOwnsPath("runs", "/api/v1/runs/demo/events")).toBe(true);
    expect(pageBffOwnsPath("runs", "/api/v1/runs-extra")).toBe(false);
  });
});
