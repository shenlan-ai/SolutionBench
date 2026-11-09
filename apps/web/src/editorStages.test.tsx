import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { EditorFinalAction, EditorForm, EditorSection, EditorStepActions } from "./components/editor-section";
import { ConfigurationEditor } from "./components/configuration-editor";
import { validateEditorFields } from "./configurationEditing";

function Fixture() {
  const [name, setName] = useState("original");
  const [json, setJson] = useState('{"count":0}');
  const root = useRef<HTMLElement>(null);
  return <EditorForm ref={root} steps={[{ key: "basics", label: "Basics" }, { key: "config", label: "Configuration" }]}>
    <EditorSection name="basics" title="Basics"><input aria-label="Name" required value={name} onChange={event => setName(event.target.value)} /></EditorSection>
    <EditorSection name="config" title="Configuration"><ConfigurationEditor label="Payload" value={json} onChange={setJson} /></EditorSection>
    <EditorStepActions /><EditorFinalAction><button onClick={() => validateEditorFields(root.current)}>Save</button></EditorFinalAction>
  </EditorForm>;
}

describe("editor stages", () => {
  it("changes only by buttons, preserves drafts, and excludes hidden fields from accessible queries", async () => {
    const { container } = render(<Fixture />);
    expect(screen.queryByRole("region", { name: "Configuration" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "draft" } });
    fireEvent.scroll(container.querySelector(".editor-form")!, { target: { scrollTop: 900 } });
    expect(screen.getByRole("region", { name: "Basics" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "下一步" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Configuration" })).toHaveFocus());
    expect(screen.queryByRole("textbox", { name: "Name" })).not.toBeInTheDocument();
    expect(container.querySelector('input[aria-label="Name"]')).toHaveValue("draft");
    expect(screen.getByRole("button", { name: "Save" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("draft");
  });

  it("blocks navigation when the current stage is invalid and reveals hidden invalid stages", async () => {
    const { container } = render(<Fixture />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("region", { name: "Basics" })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "valid" } });
    fireEvent.click(screen.getByRole("button", { name: "下一步" }));
    const hiddenName = container.querySelector<HTMLInputElement>('input[aria-label="Name"]')!;
    fireEvent.change(hiddenName, { target: { value: "" } });
    expect(() => validateEditorFields(container.querySelector(".editor-form"))).toThrow();
    await waitFor(() => expect(screen.getByRole("region", { name: "Basics" })).toBeVisible());
    await waitFor(() => expect(hiddenName).toHaveFocus());
  });

  it("keeps malformed JSON visible and prevents leaving its stage until corrected", async () => {
    render(<Fixture />);
    fireEvent.click(screen.getByRole("button", { name: "下一步" }));
    fireEvent.click(screen.getByRole("tab", { name: "JSON 编辑" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Payload" }), { target: { value: "{" } });
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByRole("textbox", { name: "Payload" })).toHaveValue("{");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Configuration" })).toBeVisible();
    fireEvent.change(screen.getByRole("textbox", { name: "Payload" }), { target: { value: '{"count":0}' } });
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByRole("region", { name: "Basics" })).toBeVisible();
  });
});
