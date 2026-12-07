from enum import StrEnum


class EvaluatorSpecDirection(StrEnum):
    HIGHER = "higher"
    LOWER = "lower"
    TARGET = "target"

    def __str__(self) -> str:
        return str(self.value)
