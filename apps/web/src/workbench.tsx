import { ContentSection } from "./components/content-section";
import { ContentDisclosure } from "./components/content-disclosure";
import { HelpTooltip } from "./components/help-tooltip";
import { SolutionOutputMapping } from "./components/solution-output-mapping";
import { SlNumberField } from "@shenlan/ui";
/* eslint-disable react-refresh/only-export-components */
import { t } from "@/i18n";
import { Check } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { parseConfiguration } from "./configurationEditing";

import { Badge, Checkbox, Input, Textarea } from "./components/shenlan-controls";
import { LibrarySelect } from "./components/library-controls";
import { StructuredValueEditor } from "./components/configuration-editor";
import { localizedTemplateValue } from "./labels";
import type {
  TemplateParameter
} from "./types";
import { Field, InlineError, formatError, parseJSONObject } from "./ui";

export function PageHeader({
  title,
  description,
  meta,
  actions
}: {
  title: string;
  description?: string;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header workbench-motion-header">
      <div className="page-header-copy">
        <div className="page-header-title-row">
          <div className="help-heading page-header-heading"><h1 data-page-heading tabIndex={-1}>{title}</h1>{description ? <HelpTooltip label={title}>{description}</HelpTooltip> : null}</div>
          {meta ? <div className="page-header-meta">{meta}</div> : null}
        </div>
      </div>
      {actions ? <div className="page-header-actions">{actions}</div> : null}
    </header>
  );
}

export function HeaderCount({
  loading,
  children
}: {
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <span className="header-note" aria-live="polite">
      {loading ? t("正在加载") : children}
    </span>
  );
}

export function SelectionActionBar({ visible, children }: { visible: boolean; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <SelectionActionBarPresence key="selection-actions" reduceMotion={Boolean(reduceMotion)}>{children}</SelectionActionBarPresence>
      ) : null}
    </AnimatePresence>
  );
}

function SelectionActionBarPresence({ children, reduceMotion }: { children: ReactNode; reduceMotion: boolean }) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      className="selection-bar"
      data-motion-state={isPresent ? "present" : "exiting"}
      inert={!isPresent}
      initial={reduceMotion ? false : { opacity: 0, y: -8, scaleY: 0.94, clipPath: "inset(0 0 100%)" }}
      animate={{ opacity: 1, y: 0, scaleY: 1, clipPath: "inset(0 0 0%)" }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -5, scaleY: 0.97, clipPath: "inset(0 0 100%)" }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function WorkbenchSection({
  id,
  title,
  description,
  action,
  children,
  className = "",
  tone = "plain"
}: {
  id?: string;
  motionOrder?: number;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: "plain" | "quiet" | "signal";
}) {
  return (
    <section
      id={id}
      className={`workbench-section workbench-section-${tone} workbench-motion-section ${className}`.trim()}
    >
      <header className="workbench-section-header">
        <div>
          <div className="help-heading"><h2>{title}</h2>{description ? <HelpTooltip label={title}>{description}</HelpTooltip> : null}</div>
        </div>
        {action ? <div className="workbench-section-action">{action}</div> : null}
      </header>
      <div className="workbench-section-body">{children}</div>
    </section>
  );
}

export function TableCatalog({
  label,
  children,
  className = ""
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`table-catalog ${className}`.trim()}
      data-page-region="table-catalog"
      data-catalog-label={label}
    >
      {children}
    </section>
  );
}

export function WorkbenchSteps({
  steps,
  active
}: {
  steps: Array<{ id: string; label: string; detail?: string }>;
  active?: string;
}) {
  return (
    <nav className="workbench-steps" aria-label={t("流程步骤")}>
      {steps.map((step, index) => {
        const isActive = step.id === active;
        return (
          <div key={step.id} className="workbench-step-wrapper"><a
            href={`#${step.id}`}
            className={isActive ? "workbench-step workbench-step-active" : "workbench-step"}
          >
            <span className="workbench-step-index">{String(index + 1).padStart(2, "0")}</span>
            <span>
              <strong>{step.label}</strong>
              
            </span>
          </a>{step.detail ? <HelpTooltip label={step.label}>{step.detail}</HelpTooltip> : null}</div>
        );
      })}
    </nav>
  );
}

export function SelectionCard({
  selected,
  disabled = false,
  title,
  subtitle,
  meta,
  onToggle
}: {
  selected: boolean;
  disabled?: boolean;
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  onToggle: (selected: boolean) => void;
}) {
  return (
    <label
      className={[
        "selection-card",
        selected ? "selection-card-selected" : "",
        disabled ? "selection-card-disabled" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Checkbox
        checked={selected}
        disabled={disabled}
        onCheckedChange={(checked) => onToggle(checked === true)}
      />
      <span className="selection-card-copy">
        <strong>{title}</strong>
        {subtitle ? <small>{subtitle}</small> : null}
      </span>
      {meta ? <span className="selection-card-meta">{meta}</span> : null}
    </label>
  );
}

export function ParameterFields({
  parameters,
  values,
  onChange,
  structured = false,
  outputSchema
}: {
  parameters: TemplateParameter[];
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
  structured?: boolean;
  outputSchema?: Record<string, unknown>;
}) {
  if (parameters.length === 0) {
    return (
      <div className="help-heading">
        <Check size={14} />
        <span>{t("模板参数")} · 0</span><HelpTooltip label={t("模板参数")}>{t("这个模板不需要额外参数。")}</HelpTooltip></div>
    );
  }

  const basic = parameters.filter((parameter) => !parameter.advanced);
  const advanced = parameters.filter((parameter) => parameter.advanced);
  const renderParameter = (parameter: TemplateParameter) => parameter.name === "output_mapping" && outputSchema ? <SolutionOutputMapping key={parameter.name} schema={outputSchema} value={values[parameter.name]} onChange={value => onChange({ ...values, [parameter.name]: value })} /> : (
    <ParameterInput
      key={parameter.name}
      parameter={parameter}
      structured={structured}
      value={values[parameter.name]}
      onChange={(value) =>
        onChange({
          ...values,
          [parameter.name]: value
        })
      }
    />
  );

  return (
    <>
      {basic.length > 0 ? <div className="parameter-grid">{basic.map(renderParameter)}</div> : null}
      {advanced.length > 0 ? (
        <ContentSection className="parameter-advanced" title={<><span>{t("高级设置")}</span>
            <span className="content-disclosure-count">{t("{count} 个可选参数", { count: advanced.length })}</span>
            </>}>
          <div className="parameter-grid">{advanced.map(renderParameter)}</div>
        </ContentSection>
      ) : null}
    </>
  );
}

export function TemplateParameterReference({
  parameters,
  source,
  title,
  grouped = false
}: {
  parameters: TemplateParameter[];
  source: string;
  title?: string;
  grouped?: boolean;
}) {
  if (parameters.length === 0) {
    return <div className="help-heading"><span>{t("模板参数")} · 0</span><HelpTooltip label={t("模板参数")}>{t("这个模板不需要参数。")}</HelpTooltip></div>;
  }

  const basic = grouped ? parameters.filter((parameter) => !parameter.advanced) : parameters;
  const advanced = grouped ? parameters.filter((parameter) => parameter.advanced) : [];

  return (
    <div className="parameter-reference">
      {title ? <h3>{title}</h3> : null}
      {basic.length > 0 ? (
        <TemplateParameterGroup
          label={grouped ? t("基础参数") : undefined}
          parameters={basic}
          source={source}
        />
      ) : null}
      {advanced.length > 0 ? (
        <TemplateParameterGroup
          label={t("高级参数")}
          parameters={advanced}
          source={source}
        />
      ) : null}
    </div>
  );
}

function TemplateParameterGroup({
  label,
  parameters,
  source
}: {
  label?: string;
  parameters: TemplateParameter[];
  source: string;
}) {
  return (
    <section className="parameter-reference-group">
      {label ? (
        <header className="parameter-reference-group-header">
          <span>{label}</span>
          <small>{parameters.length}</small>
        </header>
      ) : null}
      <div className="parameter-reference-columns" aria-hidden="true">
        <span>{t("参数")}</span>
        <span>{t("默认值")}</span>
      </div>
      <div className="parameter-reference-list">
        {parameters.map((parameter) => (
          <article
            className="parameter-reference-row"
            data-parameter-name={parameter.name}
            key={parameter.name}
          >
            <div className="parameter-reference-term">
              <span className="help-heading"><code>{parameter.name}</code><HelpTooltip label={parameter.name}>{localizedTemplateValue(parameter.description, parameter.name === "name" && parameter.description === "Solution instance name" ? "builtin" : source, "未提供参数说明")}</HelpTooltip></span>
              <span>
                {parameter.type} · {parameter.required ? t("必填") : t("可选")}
              </span>
            </div>
            <div className="parameter-reference-copy">
              {parameter.default !== undefined ? (
                <output
                  className="parameter-reference-default"
                  aria-label={parameter.default === ""
                    ? formatParameterDefault(parameter.default)
                    : t("默认值：{value}", {
                      value: formatParameterDefault(parameter.default)
                    })}
                >
                  {formatParameterDefault(parameter.default)}
                </output>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function missingRequiredParameters(
  parameters: TemplateParameter[],
  values: Record<string, unknown>
) {
  return parameters
    .filter((parameter) => {
      if (!parameter.required) return false;
      const value = values[parameter.name];
      return (
        value === undefined ||
        value === null ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)
      );
    })
    .map((parameter) => parameter.name);
}

function formatParameterDefault(value: unknown) {
  if (value === "") return t("默认为空字符串");
  if (typeof value === "string") return value;
  const serialized = JSON.stringify(value);
  return serialized === undefined ? String(value) : serialized;
}

export function AdvancedJSON({
  label,
  value,
  onChange,
  hint,
  minHeight = 220
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  minHeight?: number;
}) {
  const { field, error } = useJSONValidity(value, "array");
  return (
    <Field label={label} hint={hint} wide>
      <Textarea
        ref={field}
        aria-label={label}
        data-editor-error={error || undefined}
        aria-invalid={!!error}
        className="code-editor"
        style={{ minHeight }}
        spellCheck={false}
        wrap="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function JSONDisclosure({
  summary = t("高级 JSON"),
  value,
  onChange
}: {
  summary?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { field, error } = useJSONValidity(value, "object");
  return (
    <ContentDisclosure className="json-disclosure" title={<>{summary}</>}>
      <Textarea
        ref={field}
        aria-label={summary}
        data-editor-error={error || undefined}
        aria-invalid={!!error}
        className="code-editor"
        spellCheck={false}
        wrap="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <InlineError>{error}</InlineError> : null}
    </ContentDisclosure>
  );
}

function useJSONValidity(value: string, root: "array" | "object") {
  const field = useRef<HTMLTextAreaElement>(null);
  let error = "";
  try { parseConfiguration(value, root); } catch (reason) { error = formatError(reason); }
  useEffect(() => { field.current?.setCustomValidity(error); }, [error]);
  return { field, error };
}

export function TemplateBadge({
  source,
  children
}: {
  source?: "builtin" | "user";
  children: ReactNode;
}) {
  return (
    <Badge variant="outline" className={`template-badge template-badge-${source ?? "user"}`}>
      {children}
    </Badge>
  );
}

function ParameterInput({
  parameter,
  value,
  onChange,
  structured = false
}: {
  parameter: TemplateParameter;
  value: unknown;
  onChange: (value: unknown) => void;
  structured?: boolean;
}) {
  if (structured && (parameter.type === "number" || parameter.type === "integer")) {
    return (
      <SlNumberField
        className="field-size-compact"
        label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
        description={parameter.description}
        required={parameter.required}
        value={typeof value === "number" ? value : undefined}
        {...(parameter.minimum !== undefined ? { minValue: parameter.minimum } : {})}
        {...(parameter.maximum !== undefined ? { maxValue: parameter.maximum } : {})}
        step={parameter.type === "integer" ? 1 : 0.01}
        onValueChange={onChange}
      />
    );
  }
  if (structured && ["object", "string-list"].includes(parameter.type)) {
    const initial = parameter.type === "object" ? {} : parameter.type === "string-list" ? [] : 0;
    return <div className={`configuration-parameter ${parameter.type === "number" || parameter.type === "integer" ? "field-size-compact" : "field-wide field-size-full"}`} data-configuration-parameter={parameter.name}>
      <div className="help-heading"><strong>{parameter.name}</strong>{parameter.required ? <em>{t("必填")}</em> : null}{parameter.description ? <HelpTooltip label={parameter.name}>{parameter.description}</HelpTooltip> : null}</div>
      <StructuredValueEditor value={value ?? parameter.default ?? initial} onChange={onChange} path={parameter.name} title={null}
        definition={parameter.type === "string-list" ? { item: { type: "string", fixed: true } } : {}} />
    </div>;
  }
  if (parameter.type === "boolean") {
    return (
      <div className="parameter-card-help"><label className="parameter-card parameter-card-boolean">
        <Checkbox
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked === true)}
        />
        <span>
          <strong>{parameter.name}</strong>

        </span>
        {parameter.required ? <em>{t("必填")}</em> : null}
      </label>{parameter.description ? <HelpTooltip label={parameter.name}>{parameter.description}</HelpTooltip> : null}</div>
    );
  }

  if (parameter.type === "string" && parameter.options?.length) {
    return (
      <Field
        label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
        hint={parameter.description}
        width={parameter.options.every(option => /^[\x20-\x7E]{1,12}$/.test(option)) ? "compact" : "standard"}
      >
        <LibrarySelect
          ariaLabel={parameter.name}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          placeholder={t("请选择")}
          options={[
            { value: "", label: t("请选择") },
            ...parameter.options.map((option) => ({
              value: option,
              label: option
            }))
          ]}
        />
      </Field>
    );
  }

  if (parameter.type === "object") {
    return (
      <ObjectParameterInput
        parameter={parameter}
        value={value}
        onChange={onChange}
      />
    );
  }

  if (parameter.type === "string-list") {
    return (
      <ListParameterInput
        parameter={parameter}
        value={value}
        onChange={onChange}
      />
    );
  }

  if (parameter.type === "number" || parameter.type === "integer") {
    return (
      <SlNumberField
        className="field-size-compact"
        label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
        description={parameter.description}
        required={parameter.required}
        value={typeof value === "number" ? value : undefined}
        {...(parameter.minimum !== undefined ? { minValue: parameter.minimum } : {})}
        {...(parameter.maximum !== undefined ? { maxValue: parameter.maximum } : {})}
        step={parameter.type === "integer" ? 1 : 0.01}
        onValueChange={onChange}
      />
    );
  }

  return (
    <Field
      label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
      hint={parameter.description}
      width="standard"
    >
      <Input
        aria-label={parameter.name}
        type="text"
        value={value === undefined || value === null ? "" : String(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function ObjectParameterInput({
  parameter,
  value,
  onChange
}: {
  parameter: TemplateParameter;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const serialized =
    value && typeof value === "object" ? JSON.stringify(value, null, 2) : "{}";
  const [draft, setDraft] = useState(serialized);
  const { field, error } = useJSONValidity(draft, "object");
  useEffect(() => setDraft(serialized), [serialized]);

  return (
    <Field
      label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
      hint={parameter.description}
      wide
    >
      <Textarea
        ref={field}
        aria-label={parameter.name}
        data-editor-error={error || undefined}
        aria-invalid={Boolean(error)}
        className="code-editor parameter-json"
        wrap="off"
        value={draft}
        spellCheck={false}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          try {
            onChange(parseJSONObject(next));
          } catch { /* Preserve malformed input until corrected. */ }
        }}
      />
      {error ? <small className="workbench-field-error">{error}</small> : null}
    </Field>
  );
}

function ListParameterInput({
  parameter,
  value,
  onChange
}: {
  parameter: TemplateParameter;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const serialized = Array.isArray(value) ? value.join(", ") : "";
  const [draft, setDraft] = useState(serialized);
  useEffect(() => setDraft(serialized), [serialized]);

  return (
    <Field
      label={`${parameter.name}${parameter.required ? ` · ${t("必填")}` : ""}`}
      hint={parameter.description}
    >
      <Input
        aria-label={parameter.name}
        value={draft}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          onChange(
            next
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          );
        }}
      />
    </Field>
  );
}

