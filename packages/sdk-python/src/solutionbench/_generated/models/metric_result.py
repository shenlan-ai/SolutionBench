from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.metric_result_direction import MetricResultDirection
from ..models.metric_result_scope import MetricResultScope
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_result_slice import MetricResultSlice


T = TypeVar("T", bound="MetricResult")


@_attrs_define
class MetricResult:
    """
    Attributes:
        id (str):
        input_result_version (str):
        metric_name (str):
        metric_version (str):
        run_id (str):
        sample_count (int):
        scope (MetricResultScope):
        value (float):
        case_result_id (None | str | Unset):
        created_at (datetime.datetime | Unset):
        denominator (float | Unset):
        direction (MetricResultDirection | Unset):
        numerator (float | Unset):
        slice_ (MetricResultSlice | Unset):
        target (float | None | Unset):
    """

    id: str
    input_result_version: str
    metric_name: str
    metric_version: str
    run_id: str
    sample_count: int
    scope: MetricResultScope
    value: float
    case_result_id: None | str | Unset = UNSET
    created_at: datetime.datetime | Unset = UNSET
    denominator: float | Unset = UNSET
    direction: MetricResultDirection | Unset = UNSET
    numerator: float | Unset = UNSET
    slice_: MetricResultSlice | Unset = UNSET
    target: float | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        id = self.id

        input_result_version = self.input_result_version

        metric_name = self.metric_name

        metric_version = self.metric_version

        run_id = self.run_id

        sample_count = self.sample_count

        scope = self.scope.value

        value = self.value

        case_result_id: None | str | Unset
        if isinstance(self.case_result_id, Unset):
            case_result_id = UNSET
        else:
            case_result_id = self.case_result_id

        created_at: str | Unset = UNSET
        if not isinstance(self.created_at, Unset):
            created_at = self.created_at.isoformat()

        denominator = self.denominator

        direction: str | Unset = UNSET
        if not isinstance(self.direction, Unset):
            direction = self.direction.value

        numerator = self.numerator

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        target: float | None | Unset
        if isinstance(self.target, Unset):
            target = UNSET
        else:
            target = self.target

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "input_result_version": input_result_version,
                "metric_name": metric_name,
                "metric_version": metric_version,
                "run_id": run_id,
                "sample_count": sample_count,
                "scope": scope,
                "value": value,
            }
        )
        if case_result_id is not UNSET:
            field_dict["case_result_id"] = case_result_id
        if created_at is not UNSET:
            field_dict["created_at"] = created_at
        if denominator is not UNSET:
            field_dict["denominator"] = denominator
        if direction is not UNSET:
            field_dict["direction"] = direction
        if numerator is not UNSET:
            field_dict["numerator"] = numerator
        if slice_ is not UNSET:
            field_dict["slice"] = slice_
        if target is not UNSET:
            field_dict["target"] = target

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_result_slice import MetricResultSlice  # noqa: PLC0415

        d = dict(src_dict)
        id = d.pop("id")

        input_result_version = d.pop("input_result_version")

        metric_name = d.pop("metric_name")

        metric_version = d.pop("metric_version")

        run_id = d.pop("run_id")

        sample_count = d.pop("sample_count")

        scope = MetricResultScope(d.pop("scope"))

        value = d.pop("value")

        def _parse_case_result_id(data: object) -> None | str | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(None | str | Unset, data)

        case_result_id = _parse_case_result_id(d.pop("case_result_id", UNSET))

        _created_at = d.pop("created_at", UNSET)
        created_at: datetime.datetime | Unset
        if isinstance(_created_at, Unset):
            created_at = UNSET
        else:
            created_at = datetime.datetime.fromisoformat(_created_at)

        denominator = d.pop("denominator", UNSET)

        _direction = d.pop("direction", UNSET)
        direction: MetricResultDirection | Unset
        if isinstance(_direction, Unset):
            direction = UNSET
        else:
            direction = MetricResultDirection(_direction)

        numerator = d.pop("numerator", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: MetricResultSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = MetricResultSlice.from_dict(_slice_)

        def _parse_target(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        target = _parse_target(d.pop("target", UNSET))

        metric_result = cls(
            id=id,
            input_result_version=input_result_version,
            metric_name=metric_name,
            metric_version=metric_version,
            run_id=run_id,
            sample_count=sample_count,
            scope=scope,
            value=value,
            case_result_id=case_result_id,
            created_at=created_at,
            denominator=denominator,
            direction=direction,
            numerator=numerator,
            slice_=slice_,
            target=target,
        )

        metric_result.additional_properties = d
        return metric_result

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
