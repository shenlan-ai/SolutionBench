from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.plan_matrix_item_slice import PlanMatrixItemSlice


T = TypeVar("T", bound="PlanMatrixItem")


@_attrs_define
class PlanMatrixItem:
    """
    Attributes:
        candidate_snapshot_id (str):
        created_at (datetime.datetime):
        execution_id (str):
        id (str):
        plan_id (str):
        random_seed (int):
        repetition (int):
        run_id (str):
        solution_id (str):
        status (str):
        cold_start (bool | Unset):
        slice_ (PlanMatrixItemSlice | Unset):
    """

    candidate_snapshot_id: str
    created_at: datetime.datetime
    execution_id: str
    id: str
    plan_id: str
    random_seed: int
    repetition: int
    run_id: str
    solution_id: str
    status: str
    cold_start: bool | Unset = UNSET
    slice_: PlanMatrixItemSlice | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        candidate_snapshot_id = self.candidate_snapshot_id

        created_at = self.created_at.isoformat()

        execution_id = self.execution_id

        id = self.id

        plan_id = self.plan_id

        random_seed = self.random_seed

        repetition = self.repetition

        run_id = self.run_id

        solution_id = self.solution_id

        status = self.status

        cold_start = self.cold_start

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "candidate_snapshot_id": candidate_snapshot_id,
                "created_at": created_at,
                "execution_id": execution_id,
                "id": id,
                "plan_id": plan_id,
                "random_seed": random_seed,
                "repetition": repetition,
                "run_id": run_id,
                "solution_id": solution_id,
                "status": status,
            }
        )
        if cold_start is not UNSET:
            field_dict["cold_start"] = cold_start
        if slice_ is not UNSET:
            field_dict["slice"] = slice_

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.plan_matrix_item_slice import PlanMatrixItemSlice  # noqa: PLC0415

        d = dict(src_dict)
        candidate_snapshot_id = d.pop("candidate_snapshot_id")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        execution_id = d.pop("execution_id")

        id = d.pop("id")

        plan_id = d.pop("plan_id")

        random_seed = d.pop("random_seed")

        repetition = d.pop("repetition")

        run_id = d.pop("run_id")

        solution_id = d.pop("solution_id")

        status = d.pop("status")

        cold_start = d.pop("cold_start", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: PlanMatrixItemSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = PlanMatrixItemSlice.from_dict(_slice_)

        plan_matrix_item = cls(
            candidate_snapshot_id=candidate_snapshot_id,
            created_at=created_at,
            execution_id=execution_id,
            id=id,
            plan_id=plan_id,
            random_seed=random_seed,
            repetition=repetition,
            run_id=run_id,
            solution_id=solution_id,
            status=status,
            cold_start=cold_start,
            slice_=slice_,
        )

        plan_matrix_item.additional_properties = d
        return plan_matrix_item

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
