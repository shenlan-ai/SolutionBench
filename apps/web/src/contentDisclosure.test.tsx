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
  it("uses the provided expand and collapse labels", () => {
    render(<ContentDisclosure title="Advanced" expandLabel="Expand Advanced" collapseLabel="Collapse Advanced"><p>Body</p></ContentDisclosure>);
    fireEvent.click(screen.getByRole("button", { name: "Expand Advanced" }));
    const collapse = screen.getByRole("button", { name: "Collapse Advanced" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(collapse);
    expect(screen.getByRole("button", { name: "Expand Advanced" })).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the title outside an independent icon trigger", () => {
    const { container } = render(<ContentDisclosure title="Accuracy" triggerMode="icon" defaultOpen expandLabel="Expand Accuracy" collapseLabel="Collapse Accuracy"><p>Body</p></ContentDisclosure>);
    const trigger = screen.getByRole("button", { name: "Collapse Accuracy" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.contains(container.querySelector(".content-disclosure-title"))).toBe(false);
    expect(container.querySelector(".content-disclosure-title")).toHaveTextContent("Accuracy");
    const iconTrigger = container.querySelector(".content-disclosure-trigger-icon");
    expect(iconTrigger).not.toBeNull();
    expect(iconTrigger?.querySelector("button")).toBe(trigger);
    expect(iconTrigger?.contains(container.querySelector(".content-disclosure-title"))).toBe(false);
    fireEvent.click(trigger);
    expect(screen.getByRole("button", { name: "Expand Accuracy" })).toHaveAttribute("aria-expanded", "false");
  });

  it("renders leading actions before the heading", () => {
    const { container } = render(<ContentDisclosure title="Accuracy" leadingActions={<input aria-label="Enable Accuracy" type="checkbox" />}><p>Body</p></ContentDisclosure>);
    const checkbox = screen.getByLabelText("Enable Accuracy");
    const title = container.querySelector(".content-disclosure-title");
    expect(checkbox.compareDocumentPosition(title!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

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
