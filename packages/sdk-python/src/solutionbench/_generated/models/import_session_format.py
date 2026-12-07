from enum import StrEnum


class ImportSessionFormat(StrEnum):
    COCO = "coco"
    CSV = "csv"
    JSON = "json"
    JSONL = "jsonl"
    LABEL_STUDIO = "label-studio"
    PARQUET = "parquet"
    SRT = "srt"
    VTT = "vtt"

    def __str__(self) -> str:
        return str(self.value)
