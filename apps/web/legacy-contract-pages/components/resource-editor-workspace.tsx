import { useRef, useState, type ReactNode } from "react";
import { validateEditorFields } from "../configurationEditing";
import { t } from "../i18n";
import { formatError, InlineError } from "../ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { HelpTooltip } from "./help-tooltip";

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
  return <Tabs value={panel} onValueChange={changePanel} className="resource-editor-workspace">
    {toolbar}
    <TabsList aria-label={t("资源内容")} variant="line" className="resource-editor-tabs">
      <TabsTrigger value="configuration" disabled={saving}>{t("配置")}</TabsTrigger>
      <TabsTrigger value="context" disabled={saving}>{contextLabel}</TabsTrigger>
    </TabsList>
    {error ? <InlineError>{error}</InlineError> : null}
    <TabsContent ref={configuration} forceMount value="configuration" hidden={panel !== "configuration"} className="resource-editor-panel">{children}</TabsContent>
    <TabsContent forceMount value="context" hidden={panel !== "context"} className="resource-editor-panel resource-editor-panel-context"><div className="detail-drawer-body">{context}</div></TabsContent>
  </Tabs>;
}
