from enum import StrEnum


class HumanReviewConfigReviewMode(StrEnum):
    ACCEPT_REJECT = "accept-reject"
    LABEL_ANNOTATION = "label-annotation"
    PAIRWISE_PREFERENCE = "pairwise-preference"
    RUBRIC_SCORE = "rubric-score"

    def __str__(self) -> str:
        return str(self.value)
