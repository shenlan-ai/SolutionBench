import { ContentDisclosure } from "./content-disclosure";
import { HelpTooltip } from "./help-tooltip";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@heroui/react";
import { Pressable } from "react-aria-components";
import { Play, X } from "lucide-react";
import { api } from "../api";
import { t } from "../i18n";
import { metricExampleFields, metricSample, type SampleField } from "../metricCalculation";
import { formulaFieldBindings, type FormulaField } from "../singleMetricFormula";
import type { MetricCalculation } from "../types";
import { Button, Field, InlineError, formatError } from "../ui";
import { LibrarySelect } from "./library-controls";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

type TryoutField = FormulaField & { sampleType?: SampleField["type"] };

export function MetricFormulaTryout({ calculation, source, text, fields }: { calculation: MetricCalculation; source: string; text: string; fields: TryoutField[] }) {
  const [open, setOpen] = useState(false);
  const [samples, setSamples] = useState('[\n  {"answer": {}, "output": {}, "record": {}}\n]');
  const [mode, setMode] = useState("fields");
  const [sampleFields, setSampleFields] = useState<Record<string, SampleField>>({});
  const [preview, setPreview] = useState<{ fingerprint: string; result?: Record<string, unknown>; error?: string }>();
  const [pending, setPending] = useState(false);
  const generation = useRef(0), running = useRef(false);
  const references = formulaFieldBindings(source);
  const bindings = calculation.engine === "metric-formula/v3"
    ? Object.fromEntries(Object.entries(references).map(([alias, name]) => [alias, calculation.bindings?.[name] ?? ""]))
    : references;
  const paths = [...new Set(Object.values(bindings))].filter(Boolean);
  const fingerprint = JSON.stringify([calculation, mode, samples, sampleFields]);
  const result = preview?.fingerprint === fingerprint ? preview : undefined;
  const option = (path: string) => fields.find(field => field.value === path || (calculation.engine === "metric-formula/v3" && calculation.bindings?.[field.value] === path));
  const label = (path: string) => String(option(path)?.label ?? path);

  useEffect(() => () => { generation.current++; }, []);
  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) { generation.current++; running.current = false; setPending(false); }
  }
  async function calculate() {
    if (running.current) return;
    const request = ++generation.current;
    running.current = true; setPending(true); setPreview(undefined);
    try {
      const result = await api.previewMetric({ calculation, samples: mode === "json" ? JSON.parse(samples) : [metricSample(bindings, sampleFields)] });
      if (request === generation.current) setPreview({ fingerprint, result });
    } catch (error) {
      if (request === generation.current) setPreview({ fingerprint, error: formatError(error) });
    } finally {
      if (request === generation.current) { running.current = false; setPending(false); }
    }
  }
  return <Modal isOpen={open} onOpenChange={changeOpen}>
    <Pressable><Button type="button" variant="quiet" className="metric-tryout-trigger"><Play size={14} aria-hidden="true" />{t("试算公式")}</Button></Pressable>
    <Modal.Backdrop className="formula-tryout-backdrop">
      <Modal.Container className="formula-tryout-container" placement="center" scroll="inside" size="lg">
        <Modal.Dialog className="formula-tryout-dialog">
          <Modal.Header className="formula-tryout-header">
            <div className="help-heading"><Modal.Heading>{t("试算公式")}</Modal.Heading><HelpTooltip label={t("试算公式")}>{t("仅计算样例，不运行方案。留空表示缺失，0 按零计算。")}</HelpTooltip></div>
            <Button type="button" variant="ghost" className="formula-tryout-close" aria-label={t("关闭试算")} onClick={() => changeOpen(false)}><X size={18} aria-hidden="true" /></Button>
          </Modal.Header>
          <Modal.Body className="formula-tryout-body">
            <code className="formula-tryout-expression">{text}</code>
            <div className="formula-tryout-controls">
              <Field label={t("样例填写方式")}><LibrarySelect ariaLabel={t("样例填写方式")} value={mode} onChange={setMode} options={[{ value: "fields", label: t("按字段填写") }, { value: "json", label: t("批量 JSON（高级）") }]} /></Field>
              <Button type="button" variant="quiet" disabled={!paths.length} onClick={() => { setSampleFields(metricExampleFields(bindings, Object.fromEntries(paths.flatMap(path => option(path)?.sampleType ? [[path, option(path)!.sampleType!]] : [])), "custom")); setMode("fields"); }}>{t("填入示例")}</Button>
            </div>
            {mode === "fields" ? <div className="metric-field-bindings">{paths.length ? paths.map(path => {
              const field = sampleFields[path] ?? { text: "", type: option(path)?.sampleType ?? "text" as const };
              const change = (patch: Partial<SampleField>) => setSampleFields({ ...sampleFields, [path]: { ...field, ...patch } });
              return <div className="metric-sample-field" key={path}>
                <Field label={label(path)}>{field.type === "boolean" ? <LibrarySelect ariaLabel={label(path)} value={field.text} onChange={text => change({ text })} options={[{ value: "", label: t("缺失") }, { value: "true", label: t("是") }, { value: "false", label: t("否") }]} /> : <Input aria-label={label(path)} value={field.text} onChange={event => change({ text: event.target.value })} />}</Field>
                <Field label={t("样例值类型")} width="compact"><LibrarySelect ariaLabel={`${t("样例值类型")} ${label(path)}`} value={field.type} onChange={type => change({ type: type as SampleField["type"], text: "" })} options={[{ value: "text", label: t("文本") }, { value: "number", label: t("数值") }, { value: "boolean", label: t("布尔值") }]} /></Field>
              </div>;
            }) : <div className="help-heading"><span>{t("此公式未引用字段")}</span><HelpTooltip label={t("样例填写方式")}>{t("此公式未引用字段，可直接试算；多题样例请使用批量 JSON。")}</HelpTooltip></div>}</div> : <Field label={t("预览样例")} wide><Textarea aria-label={t("预览样例")} className="code-editor formula-tryout-json" value={samples} onChange={event => setSamples(event.target.value)} /></Field>}
            {result?.error ? <InlineError>{result.error}</InlineError> : result?.result ? <div className="metric-preview-result" aria-live="polite">
              <strong>{t("计算结果")} · {String(result.result.value ?? t("无有效结果"))}</strong>
              <p>{t("参与 {evaluated} 题 · 跳过 {skipped} 题 · 错误 {errors} 项", { evaluated: Number(result.result.evaluated ?? 0), skipped: Number(result.result.skipped ?? 0), errors: Number(result.result.error_count ?? 0) })}</p>
              {Array.isArray(result.result.errors) && result.result.errors.length ? <InlineError>{result.result.errors.map(String).join(" · ")}</InlineError> : null}
              <ContentDisclosure validate={false} title={<>{t("查看计算明细")}</>}><pre className="metric-preview">{JSON.stringify(result.result, null, 2)}</pre></ContentDisclosure>
            </div> : null}
          </Modal.Body>
          <Modal.Footer className="formula-tryout-footer">
            <Button type="button" variant="quiet" onClick={() => changeOpen(false)}>{t("关闭")}</Button>
            <Button type="button" variant="primary" disabled={pending} onClick={() => void calculate()}>{pending ? t("计算中") : t("预览计算")}</Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  </Modal>;
}
