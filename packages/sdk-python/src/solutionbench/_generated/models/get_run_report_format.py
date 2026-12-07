from enum import StrEnum


class GetRunReportFormat(StrEnum):
    CSV = "csv"
    HTML = "html"
    JSON = "json"

    def __str__(self) -> str:
        return str(self.value)
