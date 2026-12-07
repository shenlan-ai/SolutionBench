from enum import StrEnum


class SolutionManifestProvider(StrEnum):
    HTTP = "http"
    OPENAI_COMPATIBLE = "openai-compatible"
    PYTHON_CODE = "python-code"

    def __str__(self) -> str:
        return str(self.value)
