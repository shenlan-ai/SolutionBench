from enum import StrEnum


class ReviewSummaryAgreementStatus(StrEnum):
    AVAILABLE = "available"
    INSUFFICIENT_SAMPLE = "insufficient_sample"

    def __str__(self) -> str:
        return str(self.value)
