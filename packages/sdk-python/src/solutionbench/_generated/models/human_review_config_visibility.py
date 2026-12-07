from enum import StrEnum


class HumanReviewConfigVisibility(StrEnum):
    BLIND_OUTPUT = "blind-output"
    FULL_CONTEXT = "full-context"
    INPUT_ONLY = "input-only"

    def __str__(self) -> str:
        return str(self.value)
