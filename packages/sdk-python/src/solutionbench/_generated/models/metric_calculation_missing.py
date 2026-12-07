from enum import StrEnum


class MetricCalculationMissing(StrEnum):
    ERROR = "error"
    SKIP = "skip"
    ZERO = "zero"

    def __str__(self) -> str:
        return str(self.value)
