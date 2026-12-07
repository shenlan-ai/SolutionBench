from enum import StrEnum


class EvaluationMetricDefinitionAggregation(StrEnum):
    COUNT = "count"
    MEAN = "mean"
    PERCENTILE = "percentile"
    RATE = "rate"
    SUM = "sum"

    def __str__(self) -> str:
        return str(self.value)
