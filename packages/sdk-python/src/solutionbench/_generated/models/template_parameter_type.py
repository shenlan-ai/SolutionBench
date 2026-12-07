from enum import StrEnum


class TemplateParameterType(StrEnum):
    BOOLEAN = "boolean"
    INTEGER = "integer"
    NUMBER = "number"
    OBJECT = "object"
    STRING = "string"
    STRING_LIST = "string-list"

    def __str__(self) -> str:
        return str(self.value)
