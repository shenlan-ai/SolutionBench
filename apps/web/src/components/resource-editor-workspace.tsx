import { useRef, useState, type ReactNode } from "react";
import { validateEditorFields } from "../configurationEditing";
import { t } from "../i18n";
import { formatError, InlineError } from "../ui";
import { PageHeader } from "../workbench";
import { PersistentTabs } from "./shenlan-controls";

export function ResourceEditorWorkspace({ title, name, version, help, actions, saving, contextLabel, context, children }: {
  title: string; name: string; version?: string; help?: string; actions?: ReactNode; saving: boolean; contextLabel?: string; context?: ReactNode; children: ReactNode;
}) {
  const [panel, setPanel] = useState("configuration");
  const [error, setError] = useState("");
  const configuration = useRef<HTMLDivElement>(null);
  const changePanel = (next: string) => {
    if (saving) return;
    try {
      if (panel === "configuration") validateEditorFields(configuration.current);
      setError(""); setPanel(next);
    } catch (reason) { setError(formatError(reason)); }
  };
  const meta = <span className="resource-editor-identity">
    <strong>{name}</strong>
    {version ? <span>v{version}</span> : null}
  </span>;
  const pageActions = actions ? <fieldset disabled={saving} className="resource-editor-actions">{actions}</fieldset> : undefined;
  if (!context || !contextLabel) return <div className="page-stack routed-resource-editor resource-editor-workspace">
    <PageHeader title={title} meta={meta} description={help} actions={pageActions} />
    {error ? <InlineError>{error}</InlineError> : null}
    <div ref={configuration} className="resource-editor-panel">{children}</div>
  </div>;
  return <div className="page-stack routed-resource-editor resource-editor-workspace">
    <PageHeader title={title} meta={meta} description={help} actions={pageActions} />
    {error ? <InlineError>{error}</InlineError> : null}
    <PersistentTabs
      className="resource-editor-tabs"
      value={panel}
      ariaLabel={t("资源内容")}
      onValueChange={changePanel}
      items={[
        {
          id: "configuration",
          label: t("配置"),
          disabled: saving,
          content: <div ref={configuration} className="resource-editor-panel">{children}</div>
        },
        {
          id: "context",
          label: contextLabel,
          disabled: saving,
          content: <div className="resource-editor-panel resource-editor-panel-context"><div className="detail-drawer-body">{context}</div></div>
        }
      ]}
    />
  </div>;
}
