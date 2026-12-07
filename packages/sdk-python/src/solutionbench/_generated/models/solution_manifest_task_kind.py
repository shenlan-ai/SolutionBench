from enum import StrEnum


class SolutionManifestTaskKind(StrEnum):
    ASR = "asr"
    OCR = "ocr"
    SINGLE_STAGE = "single-stage"
    TEXT_CLASSIFICATION = "text-classification"
    TTS = "tts"

    def __str__(self) -> str:
        return str(self.value)
