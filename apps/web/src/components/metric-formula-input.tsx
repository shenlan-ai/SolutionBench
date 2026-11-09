import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Label, ListBox } from "@heroui/react";
import { Braces, Circle, CircleCheck, CircleX, FunctionSquare } from "lucide-react";
import { t } from "../i18n";
import { formulaCompletion, formulaFieldLabel, formulaFunctionContext, formulaFunctions, type FormulaField } from "../singleMetricFormula";
import { Button, InlineError } from "../ui";
import { Textarea } from "./ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { HelpTooltip } from "./help-tooltip";

export type FormulaSyntaxStatus = "valid" | "invalid" | "checking" | "unavailable";

export function MetricFormulaInput({ text: source, onChange, fields, syntaxStatus, syntaxError }: { text: string; onChange: (text: string) => void; fields: FormulaField[]; syntaxStatus: FormulaSyntaxStatus; syntaxError?: string }) {
  const input = useRef<HTMLTextAreaElement>(null), id = useId();
  const [text, setText] = useState(source);
  // Grid collection updates may arrive after local completion state changes.
  useEffect(() => setText(source), [source]);
  const [completion, setCompletion] = useState<NonNullable<ReturnType<typeof formulaCompletion>> | undefined>();
  const [active, setActive] = useState(0);
  const [composing, setComposing] = useState(false);
  const [focused, setFocused] = useState(false), [caret, setCaret] = useState(0);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusLabel = t({ valid: "公式语法有效", invalid: "公式语法无效", checking: "正在检查公式语法", unavailable: "暂时无法校验公式" }[syntaxStatus]);
  const StatusIcon = syntaxStatus === "valid" ? CircleCheck : syntaxStatus === "invalid" ? CircleX : Circle;
  const context = focused ? formulaFunctionContext(text, caret) : undefined;
  const parameterLabels: Record<string, string> = { value: "数值或逐题表达式", condition: "判断条件", numerator: "分子", denominator: "分母", actual: "方案输出", expected: "参考答案", a: "值 1", b: "值 2", text: "文本", fragment: "待查找文本", number: "数值", "95": "百分位（1–100）" };
  const candidates = [
    ...fields.map(field => ({ key: field.value, title: formulaFieldLabel(field, fields), detail: field.value, search: `${formulaFieldLabel(field, fields)} ${field.value}`, insert: `[${formulaFieldLabel(field, fields)}]`, kind: "field" })),
    ...formulaFunctions.map(fn => ({ key: fn.name, title: fn.signature, detail: t(fn.help), search: `${fn.name} ${t(fn.help)}`, insert: fn.insert, kind: "function" }))
  ].filter(item => completion && (!completion.fieldOnly || item.kind === "field") && item.search.toLowerCase().includes(completion.query))
    .sort((a, b) => {
      const rank = (item: { key: string; title: string }) => !completion?.query ? 0 : item.title.toLowerCase().startsWith(completion.query) ? 0 : item.key.split(".").at(-1)?.toLowerCase().startsWith(completion.query) ? 1 : 2;
      return rank(a) - rank(b);
    });
  const selected = Math.min(active, Math.max(0, candidates.length - 1));
  const activeId = completion && candidates[selected] ? `${id}-${selected}` : undefined;
  useEffect(() => { if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" }); }, [activeId]);
  const suggest = (value: string, position: number) => { setCaret(position); setCompletion(formulaCompletion(value, position)); setActive(0); };
  const insert = (key: string) => {
    const item = candidates.find(candidate => candidate.key === key);
    if (!item || !completion) return;
    const existingCall = item.kind === "function" ? text.slice(completion.end).match(/^\s*\(/) : undefined;
    const fragment = existingCall ? item.key : item.insert;
    const next = text.slice(0, completion.start) + fragment + text.slice(completion.end);
    const position = completion.start + (existingCall ? fragment.length + existingCall[0].length : item.kind === "function" ? fragment.indexOf("(") + 1 : fragment.length);
    flushSync(() => { setText(next); onChange(next); setCompletion(undefined); setCaret(position); });
    input.current?.focus(); input.current?.setSelectionRange(position, position);
  };
  const open = () => {
    const caret = input.current?.selectionStart ?? text.length;
    const fragment = caret === input.current?.selectionEnd ? formulaCompletion(text, caret) : undefined;
    if (fragment) { setCompletion(fragment); setActive(0); input.current?.focus(); return; }
    setCompletion({ start: caret, end: input.current?.selectionEnd ?? caret, query: "", fieldOnly: false }); setActive(0); input.current?.focus();
  };
  return <div className="single-formula-workspace" onFocus={() => setFocused(true)} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) { setCompletion(undefined); setFocused(false); }
  }}>
    <div className="formula-input-surface">
    <Textarea ref={input} aria-label={t("计算公式")} role="combobox" aria-multiline="true" aria-autocomplete="list" aria-expanded={!!completion} aria-controls={completion ? id : undefined}
      aria-activedescendant={completion && candidates[selected] ? `${id}-${selected}` : undefined}
      className="metric-expression single-formula-input" value={text} placeholder={t("输入字段名或 [ 选择字段，例如 mean([执行耗时])")}
      aria-invalid={syntaxStatus === "invalid"}
      aria-describedby={[`${id}-status`, context ? `${id}-context` : "", syntaxError ? `${id}-error` : ""].filter(Boolean).join(" ")}
      onFocus={event => setCaret(event.currentTarget.selectionStart)}
      onSelect={event => setCaret(event.currentTarget.selectionStart)}
      onChange={event => { setText(event.target.value); onChange(event.target.value); if (!composing) suggest(event.target.value, event.target.selectionStart); }}
      onCompositionStart={() => { setComposing(true); setCompletion(undefined); }} onCompositionEnd={event => { setComposing(false); suggest(event.currentTarget.value, event.currentTarget.selectionStart); }}
      onKeyDown={event => {
        if (composing || event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && completion) { event.preventDefault(); event.stopPropagation(); setCompletion(undefined); return; }
        if ((event.ctrlKey || event.metaKey) && event.key === " ") { event.preventDefault(); open(); return; }
        if (!completion) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setActive((selected + (event.key === "ArrowDown" ? 1 : -1) + candidates.length) % Math.max(1, candidates.length)); }
        else if (event.key === "Enter" && candidates[selected]) { event.preventDefault(); insert(candidates[selected].key); }
        else if (["ArrowLeft", "ArrowRight", "Home", "End", "Tab"].includes(event.key)) setCompletion(undefined);
      }} onClick={event => suggest(text, event.currentTarget.selectionStart)} />
      <TooltipProvider delayDuration={0}><Tooltip open={statusOpen} onOpenChange={setStatusOpen}>
        <TooltipTrigger asChild><Button type="button" variant="ghost" className={`formula-syntax-indicator is-${syntaxStatus}`} aria-label={statusLabel} onClick={event => { event.preventDefault(); setStatusOpen(open => !open); }}><StatusIcon size={18} aria-hidden="true" /></Button></TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} className="metric-help-tooltip">{statusLabel}</TooltipContent>
      </Tooltip></TooltipProvider>
      <span id={`${id}-status`} className="sr-only" role="status">{statusLabel}</span>
    </div>
    {completion ? <div className="formula-completions">
      <ListBox id={id} aria-label={t("字段与函数建议")} selectionMode="none" onAction={key => insert(String(key))}>
        {candidates.map((item, index) => <ListBox.Item id={item.key} key={item.key} textValue={item.title} className={index === selected ? "formula-candidate is-active" : "formula-candidate"}>
          <div id={`${id}-${index}`} className="formula-candidate-content">{item.kind === "field" ? <Braces size={15} aria-hidden="true" /> : <FunctionSquare size={15} aria-hidden="true" />}<div><Label>{item.title}</Label><span>{item.detail}</span></div></div>
        </ListBox.Item>)}
      </ListBox>
      {!candidates.length ? <p className="form-hint">{t("没有匹配字段或函数")}</p> : null}
    </div> : null}
    {context ? <div id={`${id}-context`} className="formula-function-context"><code>{context.name}({context.parameters.map((parameter, index) => <span key={index}>{index ? ", " : ""}<span className={index === context.argument ? "is-current" : undefined}>{t(parameterLabels[parameter] ?? parameter)}</span></span>)})</code><HelpTooltip label={context.name}>{t(context.help)}</HelpTooltip></div> : null}
    {syntaxError ? <div id={`${id}-error`}><InlineError>{syntaxError}</InlineError></div> : null}
  </div>;
}
