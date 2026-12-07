from enum import StrEnum


class RegressionScheduleNotificationPolicy(StrEnum):
    ALWAYS = "always"
    FAILURES = "failures"
    NEVER = "never"
    REGRESSIONS = "regressions"

    def __str__(self) -> str:
        return str(self.value)
