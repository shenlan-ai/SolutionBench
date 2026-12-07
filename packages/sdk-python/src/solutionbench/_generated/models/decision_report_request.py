from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_policy import DecisionPolicy


T = TypeVar("T", bound="DecisionReportRequest")


@_attrs_define
class DecisionReportRequest:
    """
    Attributes:
        baseline_run_id (str):
        candidate_run_ids (list[str]):
        policy (DecisionPolicy):
        execution_id (str | Unset):
        plan_id (str | Unset):
        schedule_id (str | Unset):
    """

    baseline_run_id: str
    candidate_run_ids: list[str]
    policy: DecisionPolicy
    execution_id: str | Unset = UNSET
    plan_id: str | Unset = UNSET
    schedule_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        baseline_run_id = self.baseline_run_id

        candidate_run_ids = self.candidate_run_ids

        policy = self.policy.to_dict()

        execution_id = self.execution_id

        plan_id = self.plan_id

        schedule_id = self.schedule_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "baseline_run_id": baseline_run_id,
                "candidate_run_ids": candidate_run_ids,
                "policy": policy,
            }
        )
        if execution_id is not UNSET:
            field_dict["execution_id"] = execution_id
        if plan_id is not UNSET:
            field_dict["plan_id"] = plan_id
        if schedule_id is not UNSET:
            field_dict["schedule_id"] = schedule_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_policy import DecisionPolicy  # noqa: PLC0415

        d = dict(src_dict)
        baseline_run_id = d.pop("baseline_run_id")

        candidate_run_ids = cast(list[str], d.pop("candidate_run_ids"))

        policy = DecisionPolicy.from_dict(d.pop("policy"))

        execution_id = d.pop("execution_id", UNSET)

        plan_id = d.pop("plan_id", UNSET)

        schedule_id = d.pop("schedule_id", UNSET)

        decision_report_request = cls(
            baseline_run_id=baseline_run_id,
            candidate_run_ids=candidate_run_ids,
            policy=policy,
            execution_id=execution_id,
            plan_id=plan_id,
            schedule_id=schedule_id,
        )

        decision_report_request.additional_properties = d
        return decision_report_request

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
