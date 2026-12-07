from enum import StrEnum


class MetricConfigTextNormalization(StrEnum):
    UNICODE_CASED = "unicode-cased"
    UNICODE_CASED_PUNCTUATION = "unicode-cased-punctuation"
    UNICODE_DEFAULT = "unicode-default"

    def __str__(self) -> str:
        return str(self.value)
