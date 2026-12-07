from enum import StrEnum


class DatasetVersionStatus(StrEnum):
    ACTIVE = "active"
    DRAFT = "draft"
    INVALID = "invalid"

    def __str__(self) -> str:
        return str(self.value)
