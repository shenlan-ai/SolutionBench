from enum import StrEnum


class EvaluatorSpecType(StrEnum):
    CONTAINS = "contains"
    EXACT_MATCH = "exact-match"
    JSON_PATH_EQUALS = "json-path-equals"
    NUMERIC_TOLERANCE = "numeric-tolerance"
    REGEX = "regex"
    WEIGHTED_FIELDS = "weighted-fields"

    def __str__(self) -> str:
        return str(self.value)
