import { vi } from "vitest";

import { defineRoutedRemoteEntryTests } from "../remote-entry-test-utils";

vi.mock("./EvaluationTemplatesPage", () => ({
  EvaluationTemplatesPage: () => <div>Evaluation templates page</div>,
  EvaluationTemplateDetailPage: () => <div>Evaluation template detail page</div>
}));

import { mount, unmount, update } from "./index";

defineRoutedRemoteEntryTests({
  appId: "evaluation-templates",
  entry: { mount, unmount, update },
  basename: "/evaluation-templates",
  listPath: "/evaluation-templates",
  detailPath: "/evaluation-templates/template-1",
  listMarker: "Evaluation templates page",
  detailMarker: "Evaluation template detail page"
});
