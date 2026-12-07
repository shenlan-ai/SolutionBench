from enum import StrEnum


class EvaluationTemplateCreateSource(StrEnum):
    USER = "user"

    def __str__(self) -> str:
        return str(self.value)
