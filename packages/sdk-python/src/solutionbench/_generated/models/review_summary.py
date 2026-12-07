from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.review_summary_agreement_status import ReviewSummaryAgreementStatus
from ..types import UNSET, Unset

T = TypeVar("T", bound="ReviewSummary")


@_attrs_define
class ReviewSummary:
    """
    Attributes:
        completion_rate (float):
        conflicted_items (int):
        consistent_items (int):
        failed (int):
        finalized_items (int):
        independent_reviews (int):
        multi_reviewer_items (int):
        passed (int):
        pending (int):
        reviewed (int):
        total (int):
        uncertain (int):
        uncertain_rate (float):
        unresolved_conflicts (int):
        agreement (float | None | Unset):
        agreement_status (ReviewSummaryAgreementStatus | Unset):
        kappa (float | None | Unset):
        mean_score (float | None | Unset):
        pass_rate (float | None | Unset):
        score_std_dev (float | None | Unset):
    """

    completion_rate: float
    conflicted_items: int
    consistent_items: int
    failed: int
    finalized_items: int
    independent_reviews: int
    multi_reviewer_items: int
    passed: int
    pending: int
    reviewed: int
    total: int
    uncertain: int
    uncertain_rate: float
    unresolved_conflicts: int
    agreement: float | None | Unset = UNSET
    agreement_status: ReviewSummaryAgreementStatus | Unset = UNSET
    kappa: float | None | Unset = UNSET
    mean_score: float | None | Unset = UNSET
    pass_rate: float | None | Unset = UNSET
    score_std_dev: float | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        completion_rate = self.completion_rate

        conflicted_items = self.conflicted_items

        consistent_items = self.consistent_items

        failed = self.failed

        finalized_items = self.finalized_items

        independent_reviews = self.independent_reviews

        multi_reviewer_items = self.multi_reviewer_items

        passed = self.passed

        pending = self.pending

        reviewed = self.reviewed

        total = self.total

        uncertain = self.uncertain

        uncertain_rate = self.uncertain_rate

        unresolved_conflicts = self.unresolved_conflicts

        agreement: float | None | Unset
        if isinstance(self.agreement, Unset):
            agreement = UNSET
        else:
            agreement = self.agreement

        agreement_status: str | Unset = UNSET
        if not isinstance(self.agreement_status, Unset):
            agreement_status = self.agreement_status.value

        kappa: float | None | Unset
        if isinstance(self.kappa, Unset):
            kappa = UNSET
        else:
            kappa = self.kappa

        mean_score: float | None | Unset
        if isinstance(self.mean_score, Unset):
            mean_score = UNSET
        else:
            mean_score = self.mean_score

        pass_rate: float | None | Unset
        if isinstance(self.pass_rate, Unset):
            pass_rate = UNSET
        else:
            pass_rate = self.pass_rate

        score_std_dev: float | None | Unset
        if isinstance(self.score_std_dev, Unset):
            score_std_dev = UNSET
        else:
            score_std_dev = self.score_std_dev

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "completion_rate": completion_rate,
                "conflicted_items": conflicted_items,
                "consistent_items": consistent_items,
                "failed": failed,
                "finalized_items": finalized_items,
                "independent_reviews": independent_reviews,
                "multi_reviewer_items": multi_reviewer_items,
                "passed": passed,
                "pending": pending,
                "reviewed": reviewed,
                "total": total,
                "uncertain": uncertain,
                "uncertain_rate": uncertain_rate,
                "unresolved_conflicts": unresolved_conflicts,
            }
        )
        if agreement is not UNSET:
            field_dict["agreement"] = agreement
        if agreement_status is not UNSET:
            field_dict["agreement_status"] = agreement_status
        if kappa is not UNSET:
            field_dict["kappa"] = kappa
        if mean_score is not UNSET:
            field_dict["mean_score"] = mean_score
        if pass_rate is not UNSET:
            field_dict["pass_rate"] = pass_rate
        if score_std_dev is not UNSET:
            field_dict["score_std_dev"] = score_std_dev

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        completion_rate = d.pop("completion_rate")

        conflicted_items = d.pop("conflicted_items")

        consistent_items = d.pop("consistent_items")

        failed = d.pop("failed")

        finalized_items = d.pop("finalized_items")

        independent_reviews = d.pop("independent_reviews")

        multi_reviewer_items = d.pop("multi_reviewer_items")

        passed = d.pop("passed")

        pending = d.pop("pending")

        reviewed = d.pop("reviewed")

        total = d.pop("total")

        uncertain = d.pop("uncertain")

        uncertain_rate = d.pop("uncertain_rate")

        unresolved_conflicts = d.pop("unresolved_conflicts")

        def _parse_agreement(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        agreement = _parse_agreement(d.pop("agreement", UNSET))

        _agreement_status = d.pop("agreement_status", UNSET)
        agreement_status: ReviewSummaryAgreementStatus | Unset
        if isinstance(_agreement_status, Unset):
            agreement_status = UNSET
        else:
            agreement_status = ReviewSummaryAgreementStatus(_agreement_status)

        def _parse_kappa(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        kappa = _parse_kappa(d.pop("kappa", UNSET))

        def _parse_mean_score(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        mean_score = _parse_mean_score(d.pop("mean_score", UNSET))

        def _parse_pass_rate(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        pass_rate = _parse_pass_rate(d.pop("pass_rate", UNSET))

        def _parse_score_std_dev(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        score_std_dev = _parse_score_std_dev(d.pop("score_std_dev", UNSET))

        review_summary = cls(
            completion_rate=completion_rate,
            conflicted_items=conflicted_items,
            consistent_items=consistent_items,
            failed=failed,
            finalized_items=finalized_items,
            independent_reviews=independent_reviews,
            multi_reviewer_items=multi_reviewer_items,
            passed=passed,
            pending=pending,
            reviewed=reviewed,
            total=total,
            uncertain=uncertain,
            uncertain_rate=uncertain_rate,
            unresolved_conflicts=unresolved_conflicts,
            agreement=agreement,
            agreement_status=agreement_status,
            kappa=kappa,
            mean_score=mean_score,
            pass_rate=pass_rate,
            score_std_dev=score_std_dev,
        )

        review_summary.additional_properties = d
        return review_summary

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
