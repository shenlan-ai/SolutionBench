import { useRef, useState, type ReactNode } from "react";
import { validateEditorFields } from "../configurationEditing";
import { t } from "../i18n";
import { formatError, InlineError } from "../ui";
import { HelpTooltip } from "./help-tooltip";
import { PersistentTabs } from "./shenlan-controls";

export function ResourceEditorWorkspace({ name, version, help, actions, saving, contextLabel, context, children }: {
  name: string; version?: string; help?: string; actions: ReactNode; saving: boolean; contextLabel?: string; context?: ReactNode; children: ReactNode;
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
  const toolbar = <div className="resource-editor-toolbar">
    <div className="resource-editor-identity"><div className="help-heading"><strong>{name}</strong>{help ? <HelpTooltip label={name}>{help}</HelpTooltip> : null}</div>{version ? <span>v{version}</span> : null}</div>
    <fieldset disabled={saving} className="resource-editor-actions">{actions}</fieldset>
  </div>;
  if (!context || !contextLabel) return <div className="resource-editor-workspace">{toolbar}{children}</div>;
  return <div className="resource-editor-workspace">
    {toolbar}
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
