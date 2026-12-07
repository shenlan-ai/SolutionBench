from enum import StrEnum


class ImportSessionStatus(StrEnum):
    CONFIRMED = "confirmed"
    PREVIEW = "preview"
    REJECTED = "rejected"

    def __str__(self) -> str:
        return str(self.value)
