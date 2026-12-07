from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define

from ..models.review_item_update_verdict import ReviewItemUpdateVerdict
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.review_item_update_review_output import ReviewItemUpdateReviewOutput


T = TypeVar("T", bound="ReviewItemUpdate")


@_attrs_define
class ReviewItemUpdate:
    """
    Attributes:
        verdict (ReviewItemUpdateVerdict):
        notes (str | Unset):
        review_output (ReviewItemUpdateReviewOutput | Unset):
        reviewer (str | Unset):
        score (int | None | Unset):
    """

    verdict: ReviewItemUpdateVerdict
    notes: str | Unset = UNSET
    review_output: ReviewItemUpdateReviewOutput | Unset = UNSET
    reviewer: str | Unset = UNSET
    score: int | None | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        verdict = self.verdict.value

        notes = self.notes

        review_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.review_output, Unset):
            review_output = self.review_output.to_dict()

        reviewer = self.reviewer

        score: int | None | Unset
        if isinstance(self.score, Unset):
            score = UNSET
        else:
            score = self.score

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "verdict": verdict,
            }
        )
        if notes is not UNSET:
            field_dict["notes"] = notes
        if review_output is not UNSET:
            field_dict["review_output"] = review_output
        if reviewer is not UNSET:
            field_dict["reviewer"] = reviewer
        if score is not UNSET:
            field_dict["score"] = score

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.review_item_update_review_output import ReviewItemUpdateReviewOutput  # noqa: PLC0415

        d = dict(src_dict)
        verdict = ReviewItemUpdateVerdict(d.pop("verdict"))

        notes = d.pop("notes", UNSET)

        _review_output = d.pop("review_output", UNSET)
        review_output: ReviewItemUpdateReviewOutput | Unset
        if isinstance(_review_output, Unset):
            review_output = UNSET
        else:
            review_output = ReviewItemUpdateReviewOutput.from_dict(_review_output)

        reviewer = d.pop("reviewer", UNSET)

        def _parse_score(data: object) -> int | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(int | None | Unset, data)

        score = _parse_score(d.pop("score", UNSET))

        review_item_update = cls(
            verdict=verdict,
            notes=notes,
            review_output=review_output,
            reviewer=reviewer,
            score=score,
        )

        return review_item_update
