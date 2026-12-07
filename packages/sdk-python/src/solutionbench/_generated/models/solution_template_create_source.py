from enum import StrEnum


class SolutionTemplateCreateSource(StrEnum):
    USER = "user"

    def __str__(self) -> str:
        return str(self.value)
