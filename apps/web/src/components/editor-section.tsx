import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SlDot } from "@shenlan/ui";
import { t } from "../i18n";
import { Button, InlineError, formatError } from "../ui";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { HelpTooltip } from "./help-tooltip";
import { editorDraftSnapshot } from "../editor-draft";

export type EditorStep = { key: string; label: string };
type StepState = { currentStep: string; steps: EditorStep[]; changeStep: (key: string) => void; disabled?: boolean };
const EditorSteps = createContext<StepState | null>(null);

export function EditorStageProvider({ children, ...state }: StepState & { children: ReactNode }) {
  return <EditorSteps.Provider value={state}>{children}</EditorSteps.Provider>;
}

export function EditorForm({ as: Root = "div", steps, children, disabled = false, ref, className = "sheet-form editor-form", ...props }: HTMLAttributes<HTMLElement> & {
  as?: "div" | "fieldset"; steps: EditorStep[]; disabled?: boolean; ref?: Ref<HTMLElement>;
}) {
  const root = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState(steps[0]?.key ?? "");
  const currentStep = steps.some(step => step.key === selected) ? selected : steps[0]?.key ?? "";
  const [error, setError] = useState("");
  const attach = useCallback((element: HTMLElement | null) => {
    root.current = element;
    if (typeof ref === "function") ref(element);
    else if (ref) ref.current = element;
  }, [ref]);
  function changeStep(key: string) {
    if (disabled || key === currentStep || !steps.some(step => step.key === key)) return;
    try {
      validateEditorFields(root.current?.querySelector<HTMLElement>(`[data-editor-section="${currentStep}"]`) ?? null);
      setError(""); setSelected(key);
    } catch (reason) { const message = formatError(reason); setError(editorFieldHasError(root.current, message) ? "" : message); }
  }
  useEffect(() => {
    const element = root.current;
    const reveal = (event: Event) => {
      const key = (event as CustomEvent<string>).detail;
      if (steps.some(step => step.key === key)) setSelected(key);
    };
    element?.addEventListener("editor:reveal-section", reveal);
    return () => element?.removeEventListener("editor:reveal-section", reveal);
  }, [steps]);
  const previous = useRef(currentStep);
  useEffect(() => {
    if (previous.current === currentStep) return;
    previous.current = currentStep;
    const frame = requestAnimationFrame(() => {
      const body = root.current?.closest<HTMLElement>('[data-slot="sheet-scroll"]');
      if (body) body.scrollTop = 0;
      const section = root.current?.querySelector<HTMLElement>(`[data-editor-section="${currentStep}"]`);
      const invalid = section?.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
      if (invalid) { invalid.focus({ preventScroll: true }); invalid.reportValidity(); }
      else section?.querySelector<HTMLElement>("h3, summary")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [currentStep]);
  return <EditorStageProvider currentStep={currentStep} steps={steps} changeStep={changeStep} disabled={disabled}>
    <Root {...props} ref={attach} disabled={Root === "fieldset" ? disabled : undefined} className={`${className} editor-step-flow`} data-editor-step={currentStep}>
      <EditorOutline steps={steps} />
      {error ? <InlineError>{error}</InlineError> : null}
      {children}
    </Root>
  </EditorStageProvider>;
}

export function EditorOutline({ steps, currentStep, onStepChange, disabled = false }: { steps: EditorStep[]; currentStep?: string; onStepChange?: (key: string) => void; disabled?: boolean }) {
  const context = useContext(EditorSteps);
  const active = currentStep ?? context?.currentStep ?? steps[0]?.key;
  const change = onStepChange ?? context?.changeStep;
  if (steps.length < 2) return null;
  return <nav className="editor-outline editor-step-navigation" aria-label={t("编辑步骤")}>
    {steps.map((step, index) => <Button type="button" variant="ghost" key={step.key} data-editor-target={step.key} disabled={disabled || context?.disabled} onClick={() => change?.(step.key)} aria-current={active === step.key ? "step" : undefined}><span className="editor-outline-number">{String(index + 1).padStart(2, "0")}</span><span className="editor-outline-label">{step.label}</span>{index < steps.length - 1 ? <ChevronRight size={12} aria-hidden="true" /> : null}</Button>)}
  </nav>;
}

export function EditorSection({ name, title, hint, children, hidden = false, hideHeading = false }: { name: string; title: string; hint?: string; children: ReactNode; hidden?: boolean; hideHeading?: boolean }) {
  const heading = useId();
  const context = useContext(EditorSteps);
  return <section className="editor-section" data-editor-section={name} aria-labelledby={heading} hidden={hidden || Boolean(context && context.currentStep !== name)}>
    <header className={hideHeading ? "sr-only" : "editor-section-heading"}><div className="editor-section-title"><h3 id={heading} tabIndex={-1}>{title}</h3>{hint ? <HelpTooltip label={title}>{hint}</HelpTooltip> : null}</div></header>
    {children}
  </section>;
}

export function EditorStage({ name, children }: { name: string; children: ReactNode }) {
  const context = useContext(EditorSteps);
  return <div className="editor-stage" data-editor-section={name} hidden={Boolean(context && context.currentStep !== name)}>{children}</div>;
}

export function EditorStepActions() {
  const context = useContext(EditorSteps);
  if (!context || context.steps.length < 2) return null;
  const index = context.steps.findIndex(step => step.key === context.currentStep);
  return <div className="editor-step-actions">
    <Button type="button" variant="quiet" disabled={context.disabled || index === 0} onClick={() => context.changeStep(context.steps[index - 1].key)}><ChevronLeft size={14} />{t("上一步")}</Button>
    {index < context.steps.length - 1 ? <Button type="button" variant="primary" disabled={context.disabled} onClick={() => context.changeStep(context.steps[index + 1].key)}>{t("下一步")}<ChevronRight size={14} /></Button> : null}
  </div>;
}

export function EditorFinalAction({ children }: { children: ReactNode }) {
  const context = useContext(EditorSteps);
  return <div className="editor-final-action" hidden={Boolean(context && context.currentStep !== context.steps.at(-1)?.key)}>{children}</div>;
}

export function EditorSaveStatus({ value, pending = false, dirty: explicitDirty }: { value: unknown; pending?: boolean; dirty?: boolean }) {
  const snapshot = editorDraftSnapshot(value);
  const [initial] = useState(snapshot);
  const dirty = explicitDirty ?? snapshot !== initial;
  return <span className={`editor-save-status${dirty ? " is-dirty" : ""}`} role="status">{pending || dirty ? <SlDot decorative size="sm" tone={pending ? "brand" : "warning"} /> : null}{pending ? t("保存中") : dirty ? t("有未保存修改") : null}</span>;
}
