from enum import StrEnum


class ResourceRefKind(StrEnum):
    DATASETS = "datasets"
    EVALUATION_TEMPLATES = "evaluation-templates"
    PLANS = "plans"
    SOLUTIONS = "solutions"
    SOLUTION_TEMPLATES = "solution-templates"
    TASKS = "tasks"

    def __str__(self) -> str:
        return str(self.value)
