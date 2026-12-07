from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_policy import DecisionPolicy
    from ..models.decision_report_report import DecisionReportReport


T = TypeVar("T", bound="DecisionReport")


@_attrs_define
class DecisionReport:
    """
    Attributes:
        baseline_run_id (str):
        candidate_run_ids (list[str]):
        content_hash (str):
        created_at (datetime.datetime):
        id (str):
        policy (DecisionPolicy):
        report (DecisionReportReport):
        execution_id (str | Unset):
        plan_id (str | Unset):
    """

    baseline_run_id: str
    candidate_run_ids: list[str]
    content_hash: str
    created_at: datetime.datetime
    id: str
    policy: DecisionPolicy
    report: DecisionReportReport
    execution_id: str | Unset = UNSET
    plan_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        baseline_run_id = self.baseline_run_id

        candidate_run_ids = self.candidate_run_ids

        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        id = self.id

        policy = self.policy.to_dict()

        report = self.report.to_dict()

        execution_id = self.execution_id

        plan_id = self.plan_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "baseline_run_id": baseline_run_id,
                "candidate_run_ids": candidate_run_ids,
                "content_hash": content_hash,
                "created_at": created_at,
                "id": id,
                "policy": policy,
                "report": report,
            }
        )
        if execution_id is not UNSET:
            field_dict["execution_id"] = execution_id
        if plan_id is not UNSET:
            field_dict["plan_id"] = plan_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_policy import DecisionPolicy  # noqa: PLC0415
        from ..models.decision_report_report import DecisionReportReport  # noqa: PLC0415

        d = dict(src_dict)
        baseline_run_id = d.pop("baseline_run_id")

        candidate_run_ids = cast(list[str], d.pop("candidate_run_ids"))

        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        policy = DecisionPolicy.from_dict(d.pop("policy"))

        report = DecisionReportReport.from_dict(d.pop("report"))

        execution_id = d.pop("execution_id", UNSET)

        plan_id = d.pop("plan_id", UNSET)

        decision_report = cls(
            baseline_run_id=baseline_run_id,
            candidate_run_ids=candidate_run_ids,
            content_hash=content_hash,
            created_at=created_at,
            id=id,
            policy=policy,
            report=report,
            execution_id=execution_id,
            plan_id=plan_id,
        )

        decision_report.additional_properties = d
        return decision_report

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
