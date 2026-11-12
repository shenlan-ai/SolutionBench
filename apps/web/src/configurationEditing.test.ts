import { afterEach, describe, expect, it } from "vitest";
import { editorFieldHasError } from "./configurationEditing";

describe("editorFieldHasError", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("does not hide a form error when a native required message has no rendered field error", () => {
    document.body.innerHTML = `
      <div data-slot="input">
        <input required data-required-message="Solution instance name must be non-empty text" />
      </div>
    `;

    expect(
      editorFieldHasError(
        document.body,
        "Solution instance name must be non-empty text"
      )
    ).toBe(false);
  });

  it("allows a form error to be suppressed when the field renders the same message", () => {
    document.body.innerHTML = `
      <div data-slot="input">
        <input aria-invalid="true" aria-describedby="name-error" />
        <span id="name-error">Name must be non-empty text</span>
      </div>
    `;

    expect(editorFieldHasError(document.body, "Name must be non-empty text")).toBe(true);
  });
});
