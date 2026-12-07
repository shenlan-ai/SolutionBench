from enum import StrEnum


class DatasetDriftFindingKind(StrEnum):
    MISSINGNESS = "missingness"
    SLICE_DISTRIBUTION = "slice_distribution"

    def __str__(self) -> str:
        return str(self.value)
