from enum import StrEnum


class AffectedPlanReasonsItem(StrEnum):
    DATASET_VERSION = "dataset_version"
    EVALUATION_TEMPLATE = "evaluation_template"
    PLAN = "plan"
    SOLUTION = "solution"
    SOLUTION_TEMPLATE = "solution_template"
    TASK = "task"

    def __str__(self) -> str:
        return str(self.value)
