import { describe, expect, it } from "vitest";

import {
  fileSelectionItems,
  mergeFileSelection,
  removeFileSelection
} from "./file-selection";

const scope = "template";

describe("file selection mapping", () => {
  it("shows each selected file as one native SlFileUpload item", () => {
    const file = new File(["{}"], "template.json", {
      type: "application/json",
      lastModified: 12
    });

    expect(fileSelectionItems([file], scope)).toEqual([
      expect.objectContaining({
        name: "template.json",
        type: "application/json",
        lastModified: 12,
        status: "queued"
      })
    ]);
  });

  it("merges add and replace selections without dropping existing files", () => {
    const first = new File(["a"], "a.json", { lastModified: 1 });
    const second = new File(["b"], "b.json", { lastModified: 2 });
    const replacement = new File(["c"], "c.json", { lastModified: 3 });

    const added = mergeFileSelection(
      [first],
      [second],
      { mode: "add" },
      scope
    );
    expect(added).toEqual([first, second]);

    const replaced = mergeFileSelection(
      added,
      [replacement],
      {
        mode: "replace",
        replacedId: fileSelectionItems(added, scope)[0]!.id
      },
      scope
    );
    expect(replaced).toEqual([replacement, second]);
  });

  it("removes only the selected native upload item", () => {
    const first = new File(["a"], "a.json", { lastModified: 1 });
    const second = new File(["b"], "b.json", { lastModified: 2 });
    const files = [first, second];
    const removeId = fileSelectionItems(files, scope)[1]!.id;

    expect(removeFileSelection(files, removeId, scope)).toEqual([first]);
  });
});
