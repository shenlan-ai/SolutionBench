import { useEffect, useRef } from "react";
import { ContentDisclosure } from "./content-disclosure";
import { t } from "../i18n";
import { Field } from "../ui";
import { Input } from "./shenlan-controls";
import { instanceNameParameter } from "../solutionInstanceName";

export function SolutionInstanceNameField({ value, onChange }: { value: unknown; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const validationMessage = t("方案实例名称必须是非空文本");

  useEffect(() => {
    if (!input.current) return;
    input.current.pattern = ".*\\S.*";
    input.current.dataset.requiredMessage = validationMessage;
  }, [validationMessage]);

  return <Field label={t("方案实例名称")} hint={t("必填，用于标识创建的方案实例。")} width="long" required>
    <Input ref={input} aria-label={t("方案实例名称")} data-required-message={validationMessage} required value={typeof value === "string" ? value : ""} onChange={event => onChange(event.target.value)} />
  </Field>;
}

export function SolutionInstanceNameDefinition() {
  const parameter = instanceNameParameter();
  return <ContentDisclosure
    className="parameter-definition-editor parameter-form-item editor-config-bubble parameter-bubble builtin-parameter-bubble"
    data-builtin-parameter={parameter.name}
    aria-label={t("方案实例名称")}
    headingLevel={4}
    defaultOpen
    validate={false}
    triggerMode="icon"
    expandLabel={t("展开 {name}", { name: parameter.name })}
    collapseLabel={t("收起 {name}", { name: parameter.name })}
    title={<span className="builtin-parameter-title">
      <code>{parameter.name}</code>
      <span>{t("方案实例名称")}</span>
      <span className="builtin-parameter-badge">{t("必填")}</span>
    </span>}
  >
    <div className="builtin-parameter-body">
      <div className="builtin-parameter-meta"><code>{parameter.type}</code><span>{t("必填")}</span></div>
      <p>{t("方案实例名称是固定的必填首字段，创建方案时填写。")}</p>
    </div>
  </ContentDisclosure>;
}