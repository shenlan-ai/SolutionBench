from enum import StrEnum


class MetricCalculationAggregation(StrEnum):
    COUNT = "count"
    MACRO_F1 = "macro-f1"
    MACRO_PRECISION = "macro-precision"
    MACRO_RECALL = "macro-recall"
    MEAN = "mean"
    PERCENTILE = "percentile"
    RATE = "rate"
    RATIO_OF_SUMS = "ratio-of-sums"
    SUM = "sum"

    def __str__(self) -> str:
        return str(self.value)
