from enum import StrEnum


class ReviewAdjudicationVerdict(StrEnum):
    FAIL = "fail"
    PASS = "pass"
    UNCERTAIN = "uncertain"

    def __str__(self) -> str:
        return str(self.value)
