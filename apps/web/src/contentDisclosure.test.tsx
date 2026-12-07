import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { ContentDisclosure } from "./components/content-disclosure";
import { validateEditorFields } from "./configurationEditing";
import { ContentSection } from "./components/content-section";
import { EditableFieldList } from "./components/editable-field-list";

function Fixture({ valid = true }: { valid?: boolean }) {
  const [text, setText] = useState(valid ? "initial" : "");
  return <ContentDisclosure title="Advanced">
    <ContentDisclosure title="Nested" defaultOpen headingLevel={5}>
      <input aria-label="Draft" required value={text} onChange={event => setText(event.target.value)} />
    </ContentDisclosure>
  </ContentDisclosure>;
}

describe("content disclosure", () => {
  it("preserves the mounted draft and user state across parent renders", () => {
    const { container, rerender } = render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Advanced" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector('input')).toHaveValue("initial");
    fireEvent.click(trigger);
    fireEvent.change(screen.getByLabelText("Draft"), { target: { value: "edited" } });
    fireEvent.click(trigger);
    rerender(<Fixture />);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector('input')).toHaveValue("edited");
    fireEvent.click(trigger);
    expect(screen.getByLabelText("Draft")).toHaveValue("edited");
  });

  it("reveals nested invalid fields synchronously and prevents hiding them", () => {
    const { container } = render(<Fixture valid={false} />);
    act(() => expect(() => validateEditorFields(container)).toThrow());
    const trigger = screen.getByRole("button", { name: "Advanced" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Draft")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Nested" }));
    expect(screen.getByRole("button", { name: "Nested" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Draft")).toHaveFocus();
  });

  it("keeps table details visible and focuses invalid fields without a collapse control", () => {
    const { container, rerender } = render(<ContentSection title="Group"><EditableFieldList label="Fields" rows={[{ id: "nested", name: "Nested", value: "Object", details: <input aria-label="Nested draft" required defaultValue="valid" /> }]} /></ContentSection>);
    expect(container.querySelector(".content-section-heading button")).toBeNull();
    const input = screen.getByLabelText("Nested draft");
    fireEvent.change(input, { target: { value: "" } });
    const mountedInput = input;
    act(() => expect(() => validateEditorFields(container)).toThrow());
    expect(input).toBeVisible();
    expect(input).toHaveFocus();
    rerender(<ContentSection title="Group"><EditableFieldList label="Fields" rows={[{ id: "nested", name: "Renamed", value: "Object", details: <input aria-label="Nested draft" required defaultValue="valid" /> }]} /></ContentSection>);
    const nextInput = screen.getByLabelText("Nested draft");
    expect(nextInput).toBe(mountedInput);
    expect(screen.getByLabelText("Nested draft")).toHaveValue("");
    expect(screen.getByLabelText("Nested draft")).toBeVisible();
  });
});
