from enum import StrEnum


class CreateArtifactBodyKind(StrEnum):
    DATASET_SOURCE = "dataset-source"
    MEDIA = "media"
    RAW_RESULT = "raw-result"
    REPORT = "report"

    def __str__(self) -> str:
        return str(self.value)
