import { describe, expect, it } from "vitest";
import { editorDraftSnapshot } from "./editor-draft";

describe("editorDraftSnapshot", () => {
  it("ignores JSON whitespace and object key order", () => {
    expect(editorDraftSnapshot(["{\"b\":2,\"a\":1}"])).toBe(editorDraftSnapshot(["{\n  \"a\": 1,\n  \"b\": 2\n}"]));
  });

  it("preserves array order as configuration meaning", () => {
    expect(editorDraftSnapshot(["[\"first\",\"second\"]"])).not.toBe(editorDraftSnapshot(["[\"second\",\"first\"]"]));
  });
});
