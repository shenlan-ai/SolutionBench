from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.review_item_final_verdict import ReviewItemFinalVerdict
from ..models.review_item_verdict import ReviewItemVerdict
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.review_decision import ReviewDecision
    from ..models.review_item_automatic_metrics import ReviewItemAutomaticMetrics
    from ..models.review_item_final_review_output import ReviewItemFinalReviewOutput
    from ..models.review_item_input import ReviewItemInput
    from ..models.review_item_normalized_output import ReviewItemNormalizedOutput
    from ..models.review_item_reference_output import ReviewItemReferenceOutput
    from ..models.review_item_review_output import ReviewItemReviewOutput


T = TypeVar("T", bound="ReviewItem")


@_attrs_define
class ReviewItem:
    """
    Attributes:
        case_id (str):
        case_result_id (str):
        created_at (datetime.datetime):
        external_id (str):
        id (str):
        ordinal (int):
        session_id (str):
        verdict (ReviewItemVerdict):
        adjudicated_at (datetime.datetime | None | Unset):
        adjudicator (str | Unset):
        automatic_metrics (ReviewItemAutomaticMetrics | Unset):
        decisions (list[ReviewDecision] | Unset):
        final_verdict (ReviewItemFinalVerdict | Unset):
        final_review_output (ReviewItemFinalReviewOutput | Unset):
        input_ (ReviewItemInput | Unset):
        latency_ms (int | Unset):
        normalized_output (ReviewItemNormalizedOutput | Unset):
        notes (str | Unset):
        reference_output (ReviewItemReferenceOutput | Unset):
        reviewed_at (datetime.datetime | None | Unset):
        review_output (ReviewItemReviewOutput | Unset):
        reviewer (str | Unset):
        score (int | None | Unset):
        solution_id (str | Unset):
        solution_name (str | Unset):
    """

    case_id: str
    case_result_id: str
    created_at: datetime.datetime
    external_id: str
    id: str
    ordinal: int
    session_id: str
    verdict: ReviewItemVerdict
    adjudicated_at: datetime.datetime | None | Unset = UNSET
    adjudicator: str | Unset = UNSET
    automatic_metrics: ReviewItemAutomaticMetrics | Unset = UNSET
    decisions: list[ReviewDecision] | Unset = UNSET
    final_verdict: ReviewItemFinalVerdict | Unset = UNSET
    final_review_output: ReviewItemFinalReviewOutput | Unset = UNSET
    input_: ReviewItemInput | Unset = UNSET
    latency_ms: int | Unset = UNSET
    normalized_output: ReviewItemNormalizedOutput | Unset = UNSET
    notes: str | Unset = UNSET
    reference_output: ReviewItemReferenceOutput | Unset = UNSET
    reviewed_at: datetime.datetime | None | Unset = UNSET
    review_output: ReviewItemReviewOutput | Unset = UNSET
    reviewer: str | Unset = UNSET
    score: int | None | Unset = UNSET
    solution_id: str | Unset = UNSET
    solution_name: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        case_id = self.case_id

        case_result_id = self.case_result_id

        created_at = self.created_at.isoformat()

        external_id = self.external_id

        id = self.id

        ordinal = self.ordinal

        session_id = self.session_id

        verdict = self.verdict.value

        adjudicated_at: None | str | Unset
        if isinstance(self.adjudicated_at, Unset):
            adjudicated_at = UNSET
        elif isinstance(self.adjudicated_at, datetime.datetime):
            adjudicated_at = self.adjudicated_at.isoformat()
        else:
            adjudicated_at = self.adjudicated_at

        adjudicator = self.adjudicator

        automatic_metrics: dict[str, Any] | Unset = UNSET
        if not isinstance(self.automatic_metrics, Unset):
            automatic_metrics = self.automatic_metrics.to_dict()

        decisions: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.decisions, Unset):
            decisions = []
            for decisions_item_data in self.decisions:
                decisions_item = decisions_item_data.to_dict()
                decisions.append(decisions_item)

        final_verdict: str | Unset = UNSET
        if not isinstance(self.final_verdict, Unset):
            final_verdict = self.final_verdict.value

        final_review_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.final_review_output, Unset):
            final_review_output = self.final_review_output.to_dict()

        input_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.input_, Unset):
            input_ = self.input_.to_dict()

        latency_ms = self.latency_ms

        normalized_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.normalized_output, Unset):
            normalized_output = self.normalized_output.to_dict()

        notes = self.notes

        reference_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.reference_output, Unset):
            reference_output = self.reference_output.to_dict()

        reviewed_at: None | str | Unset
        if isinstance(self.reviewed_at, Unset):
            reviewed_at = UNSET
        elif isinstance(self.reviewed_at, datetime.datetime):
            reviewed_at = self.reviewed_at.isoformat()
        else:
            reviewed_at = self.reviewed_at

        review_output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.review_output, Unset):
            review_output = self.review_output.to_dict()

        reviewer = self.reviewer

        score: int | None | Unset
        if isinstance(self.score, Unset):
            score = UNSET
        else:
            score = self.score

        solution_id = self.solution_id

        solution_name = self.solution_name

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "case_id": case_id,
                "case_result_id": case_result_id,
                "created_at": created_at,
                "external_id": external_id,
                "id": id,
                "ordinal": ordinal,
                "session_id": session_id,
                "verdict": verdict,
            }
        )
        if adjudicated_at is not UNSET:
            field_dict["adjudicated_at"] = adjudicated_at
        if adjudicator is not UNSET:
            field_dict["adjudicator"] = adjudicator
        if automatic_metrics is not UNSET:
            field_dict["automatic_metrics"] = automatic_metrics
        if decisions is not UNSET:
            field_dict["decisions"] = decisions
        if final_verdict is not UNSET:
            field_dict["final_verdict"] = final_verdict
        if final_review_output is not UNSET:
            field_dict["final_review_output"] = final_review_output
        if input_ is not UNSET:
            field_dict["input"] = input_
        if latency_ms is not UNSET:
            field_dict["latency_ms"] = latency_ms
        if normalized_output is not UNSET:
            field_dict["normalized_output"] = normalized_output
        if notes is not UNSET:
            field_dict["notes"] = notes
        if reference_output is not UNSET:
            field_dict["reference_output"] = reference_output
        if reviewed_at is not UNSET:
            field_dict["reviewed_at"] = reviewed_at
        if review_output is not UNSET:
            field_dict["review_output"] = review_output
        if reviewer is not UNSET:
            field_dict["reviewer"] = reviewer
        if score is not UNSET:
            field_dict["score"] = score
        if solution_id is not UNSET:
            field_dict["solution_id"] = solution_id
        if solution_name is not UNSET:
            field_dict["solution_name"] = solution_name

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.review_decision import ReviewDecision  # noqa: PLC0415
        from ..models.review_item_automatic_metrics import ReviewItemAutomaticMetrics  # noqa: PLC0415
        from ..models.review_item_final_review_output import ReviewItemFinalReviewOutput  # noqa: PLC0415
        from ..models.review_item_input import ReviewItemInput  # noqa: PLC0415
        from ..models.review_item_normalized_output import ReviewItemNormalizedOutput  # noqa: PLC0415
        from ..models.review_item_reference_output import ReviewItemReferenceOutput  # noqa: PLC0415
        from ..models.review_item_review_output import ReviewItemReviewOutput  # noqa: PLC0415

        d = dict(src_dict)
        case_id = d.pop("case_id")

        case_result_id = d.pop("case_result_id")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        external_id = d.pop("external_id")

        id = d.pop("id")

        ordinal = d.pop("ordinal")

        session_id = d.pop("session_id")

        verdict = ReviewItemVerdict(d.pop("verdict"))

        def _parse_adjudicated_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                adjudicated_at_type_0 = datetime.datetime.fromisoformat(data)

                return adjudicated_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        adjudicated_at = _parse_adjudicated_at(d.pop("adjudicated_at", UNSET))

        adjudicator = d.pop("adjudicator", UNSET)

        _automatic_metrics = d.pop("automatic_metrics", UNSET)
        automatic_metrics: ReviewItemAutomaticMetrics | Unset
        if isinstance(_automatic_metrics, Unset):
            automatic_metrics = UNSET
        else:
            automatic_metrics = ReviewItemAutomaticMetrics.from_dict(_automatic_metrics)

        _decisions = d.pop("decisions", UNSET)
        decisions: list[ReviewDecision] | Unset = UNSET
        if _decisions is not UNSET:
            decisions = []
            for decisions_item_data in _decisions:
                decisions_item = ReviewDecision.from_dict(decisions_item_data)

                decisions.append(decisions_item)

        _final_verdict = d.pop("final_verdict", UNSET)
        final_verdict: ReviewItemFinalVerdict | Unset
        if isinstance(_final_verdict, Unset):
            final_verdict = UNSET
        else:
            final_verdict = ReviewItemFinalVerdict(_final_verdict)

        _final_review_output = d.pop("final_review_output", UNSET)
        final_review_output: ReviewItemFinalReviewOutput | Unset
        if isinstance(_final_review_output, Unset):
            final_review_output = UNSET
        else:
            final_review_output = ReviewItemFinalReviewOutput.from_dict(_final_review_output)

        _input_ = d.pop("input", UNSET)
        input_: ReviewItemInput | Unset
        if isinstance(_input_, Unset):
            input_ = UNSET
        else:
            input_ = ReviewItemInput.from_dict(_input_)

        latency_ms = d.pop("latency_ms", UNSET)

        _normalized_output = d.pop("normalized_output", UNSET)
        normalized_output: ReviewItemNormalizedOutput | Unset
        if isinstance(_normalized_output, Unset):
            normalized_output = UNSET
        else:
            normalized_output = ReviewItemNormalizedOutput.from_dict(_normalized_output)

        notes = d.pop("notes", UNSET)

        _reference_output = d.pop("reference_output", UNSET)
        reference_output: ReviewItemReferenceOutput | Unset
        if isinstance(_reference_output, Unset):
            reference_output = UNSET
        else:
            reference_output = ReviewItemReferenceOutput.from_dict(_reference_output)

        def _parse_reviewed_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                reviewed_at_type_0 = datetime.datetime.fromisoformat(data)

                return reviewed_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        reviewed_at = _parse_reviewed_at(d.pop("reviewed_at", UNSET))

        _review_output = d.pop("review_output", UNSET)
        review_output: ReviewItemReviewOutput | Unset
        if isinstance(_review_output, Unset):
            review_output = UNSET
        else:
            review_output = ReviewItemReviewOutput.from_dict(_review_output)

        reviewer = d.pop("reviewer", UNSET)

        def _parse_score(data: object) -> int | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(int | None | Unset, data)

        score = _parse_score(d.pop("score", UNSET))

        solution_id = d.pop("solution_id", UNSET)

        solution_name = d.pop("solution_name", UNSET)

        review_item = cls(
            case_id=case_id,
            case_result_id=case_result_id,
            created_at=created_at,
            external_id=external_id,
            id=id,
            ordinal=ordinal,
            session_id=session_id,
            verdict=verdict,
            adjudicated_at=adjudicated_at,
            adjudicator=adjudicator,
            automatic_metrics=automatic_metrics,
            decisions=decisions,
            final_verdict=final_verdict,
            final_review_output=final_review_output,
            input_=input_,
            latency_ms=latency_ms,
            normalized_output=normalized_output,
            notes=notes,
            reference_output=reference_output,
            reviewed_at=reviewed_at,
            review_output=review_output,
            reviewer=reviewer,
            score=score,
            solution_id=solution_id,
            solution_name=solution_name,
        )

        review_item.additional_properties = d
        return review_item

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
