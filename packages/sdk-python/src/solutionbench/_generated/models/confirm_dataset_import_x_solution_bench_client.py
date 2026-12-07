from enum import StrEnum


class ConfirmDatasetImportXSolutionBenchClient(StrEnum):
    AUTOMATION = "automation"
    CLI = "cli"
    GO_SDK = "go-sdk"
    MCP = "mcp"
    PYTHON_SDK = "python-sdk"
    WEB = "web"

    def __str__(self) -> str:
        return str(self.value)
