from enum import StrEnum


class InferredFieldTypeType1(StrEnum):
    ARRAY = "array"
    BOOLEAN = "boolean"
    DATETIME = "datetime"
    INTEGER = "integer"
    NUMBER = "number"
    OBJECT = "object"
    STRING = "string"

    def __str__(self) -> str:
        return str(self.value)
