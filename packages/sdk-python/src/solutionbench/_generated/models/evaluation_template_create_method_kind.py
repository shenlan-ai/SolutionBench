from enum import StrEnum


class EvaluationTemplateCreateMethodKind(StrEnum):
    DETERMINISTIC = "deterministic"
    HUMAN_REVIEW = "human-review"
    LLM_JUDGE = "llm-judge"
    PERFORMANCE_COST = "performance-cost"
    PYTHON_PLUGIN = "python-plugin"

    def __str__(self) -> str:
        return str(self.value)
