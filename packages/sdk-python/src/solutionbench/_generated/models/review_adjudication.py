from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.review_adjudication_verdict import ReviewAdjudicationVerdict
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.review_adjudication_review_output import ReviewAdjudicationReviewOutput


T = TypeVar("T", bound="ReviewAdjudication")


@_attrs_define
class ReviewAdjudication:
    """
    Attributes:
        adjudicator (str):
        verdict (ReviewAdjudicationVerdict):
        review_output (ReviewAdjudicationReviewOutput | Unset):
    """

    adjudicator: str
    verdict: ReviewAdjudicationVerdict
    review_output: ReviewAdjudicationReviewOutput | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        adjudicator = self.adjudicator

        verdict = self.verdict.value

        review_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.review_output, Unset):
            review_output = self.review_output.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "adjudicator": adjudicator,
                "verdict": verdict,
            }
        )
        if review_output is not UNSET:
            field_dict["review_output"] = review_output

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.review_adjudication_review_output import ReviewAdjudicationReviewOutput  # noqa: PLC0415

        d = dict(src_dict)
        adjudicator = d.pop("adjudicator")

        verdict = ReviewAdjudicationVerdict(d.pop("verdict"))

        _review_output = d.pop("review_output", UNSET)
        review_output: ReviewAdjudicationReviewOutput | Unset
        if isinstance(_review_output, Unset):
            review_output = UNSET
        else:
            review_output = ReviewAdjudicationReviewOutput.from_dict(_review_output)

        review_adjudication = cls(
            adjudicator=adjudicator,
            verdict=verdict,
            review_output=review_output,
        )

        return review_adjudication
