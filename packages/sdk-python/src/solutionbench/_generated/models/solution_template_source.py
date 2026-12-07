from enum import StrEnum


class SolutionTemplateSource(StrEnum):
    BUILTIN = "builtin"
    USER = "user"

    def __str__(self) -> str:
        return str(self.value)
