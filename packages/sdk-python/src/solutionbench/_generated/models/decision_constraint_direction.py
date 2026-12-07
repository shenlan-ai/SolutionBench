from enum import StrEnum


class DecisionConstraintDirection(StrEnum):
    HIGHER = "higher"
    LOWER = "lower"
    TARGET = "target"

    def __str__(self) -> str:
        return str(self.value)
