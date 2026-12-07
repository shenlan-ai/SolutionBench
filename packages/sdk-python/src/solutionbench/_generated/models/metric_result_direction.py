from enum import StrEnum


class MetricResultDirection(StrEnum):
    HIGHER = "higher"
    LOWER = "lower"
    TARGET = "target"

    def __str__(self) -> str:
        return str(self.value)
