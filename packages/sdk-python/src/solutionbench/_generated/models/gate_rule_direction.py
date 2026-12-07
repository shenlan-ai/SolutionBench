from enum import StrEnum


class GateRuleDirection(StrEnum):
    HIGHER = "higher"
    LOWER = "lower"
    TARGET = "target"

    def __str__(self) -> str:
        return str(self.value)
