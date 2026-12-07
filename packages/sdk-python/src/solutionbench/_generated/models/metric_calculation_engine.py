from enum import StrEnum


class MetricCalculationEngine(StrEnum):
    METRIC_FORMULAV1 = "metric-formula/v1"
    METRIC_FORMULAV2 = "metric-formula/v2"
    METRIC_FORMULAV3 = "metric-formula/v3"

    def __str__(self) -> str:
        return str(self.value)
