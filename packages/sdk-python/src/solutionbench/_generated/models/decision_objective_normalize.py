from enum import StrEnum


class DecisionObjectiveNormalize(StrEnum):
    HIGHER = "higher"
    LOWER = "lower"

    def __str__(self) -> str:
        return str(self.value)
