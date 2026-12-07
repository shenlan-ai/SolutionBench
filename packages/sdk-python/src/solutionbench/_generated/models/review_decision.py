from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.review_decision_verdict import ReviewDecisionVerdict
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.review_decision_review_output import ReviewDecisionReviewOutput


T = TypeVar("T", bound="ReviewDecision")


@_attrs_define
class ReviewDecision:
    """
    Attributes:
        id (str):
        item_id (str):
        notes (str):
        reviewed_at (datetime.datetime):
        reviewer (str):
        verdict (ReviewDecisionVerdict):
        review_output (ReviewDecisionReviewOutput | Unset):
        score (int | None | Unset):
    """

    id: str
    item_id: str
    notes: str
    reviewed_at: datetime.datetime
    reviewer: str
    verdict: ReviewDecisionVerdict
    review_output: ReviewDecisionReviewOutput | Unset = UNSET
    score: int | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        id = self.id

        item_id = self.item_id

        notes = self.notes

        reviewed_at = self.reviewed_at.isoformat()

        reviewer = self.reviewer

        verdict = self.verdict.value

        review_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.review_output, Unset):
            review_output = self.review_output.to_dict()

        score: int | None | Unset
        if isinstance(self.score, Unset):
            score = UNSET
        else:
            score = self.score

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "item_id": item_id,
                "notes": notes,
                "reviewed_at": reviewed_at,
                "reviewer": reviewer,
                "verdict": verdict,
            }
        )
        if review_output is not UNSET:
            field_dict["review_output"] = review_output
        if score is not UNSET:
            field_dict["score"] = score

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.review_decision_review_output import ReviewDecisionReviewOutput  # noqa: PLC0415

        d = dict(src_dict)
        id = d.pop("id")

        item_id = d.pop("item_id")

        notes = d.pop("notes")

        reviewed_at = datetime.datetime.fromisoformat(d.pop("reviewed_at"))

        reviewer = d.pop("reviewer")

        verdict = ReviewDecisionVerdict(d.pop("verdict"))

        _review_output = d.pop("review_output", UNSET)
        review_output: ReviewDecisionReviewOutput | Unset
        if isinstance(_review_output, Unset):
            review_output = UNSET
        else:
            review_output = ReviewDecisionReviewOutput.from_dict(_review_output)

        def _parse_score(data: object) -> int | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(int | None | Unset, data)

        score = _parse_score(d.pop("score", UNSET))

        review_decision = cls(
            id=id,
            item_id=item_id,
            notes=notes,
            reviewed_at=reviewed_at,
            reviewer=reviewer,
            verdict=verdict,
            review_output=review_output,
            score=score,
        )

        review_decision.additional_properties = d
        return review_decision

    @property
    def additional_keys(self) -> list[str]:
        return list(self.additional_properties.keys())

    def __getitem__(self, key: str) -> Any:
        return self.additional_properties[key]

    def __setitem__(self, key: str, value: Any) -> None:
        self.additional_properties[key] = value

    def __delitem__(self, key: str) -> None:
        del self.additional_properties[key]

    def __contains__(self, key: str) -> bool:
        return key in self.additional_properties
