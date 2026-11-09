import { useParams } from "@tanstack/react-router";

import { TasksPage } from "./TasksPage";

export function TaskDetailPage() {
  const params = useParams({ strict: false }) as { taskId?: string };
  return <TasksPage selectedId={params.taskId} />;
}
