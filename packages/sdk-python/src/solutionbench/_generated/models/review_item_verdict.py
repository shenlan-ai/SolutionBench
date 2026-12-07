from enum import StrEnum


class ReviewItemVerdict(StrEnum):
    FAIL = "fail"
    PASS = "pass"
    PENDING = "pending"
    UNCERTAIN = "uncertain"

    def __str__(self) -> str:
        return str(self.value)
