from enum import StrEnum


class ReviewItemFinalVerdict(StrEnum):
    FAIL = "fail"
    PASS = "pass"
    UNCERTAIN = "uncertain"

    def __str__(self) -> str:
        return str(self.value)
