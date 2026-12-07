from enum import StrEnum


class RegressionScheduleTriggerSkippedReason(StrEnum):
    NOT_DUE = "not_due"
    SCHEDULE_DISABLED = "schedule_disabled"

    def __str__(self) -> str:
        return str(self.value)
