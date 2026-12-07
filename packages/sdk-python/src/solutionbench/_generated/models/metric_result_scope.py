from enum import StrEnum


class MetricResultScope(StrEnum):
    AGGREGATE = "aggregate"
    CASE = "case"
    SLICE = "slice"

    def __str__(self) -> str:
        return str(self.value)
