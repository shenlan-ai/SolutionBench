from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.evaluator_spec_direction import EvaluatorSpecDirection
from ..models.evaluator_spec_type import EvaluatorSpecType
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluator_spec_fields_item import EvaluatorSpecFieldsItem


T = TypeVar("T", bound="EvaluatorSpec")


@_attrs_define
class EvaluatorSpec:
    """
    Attributes:
        name (str):
        type_ (EvaluatorSpecType):
        case_sensitive (bool | Unset):
        direction (EvaluatorSpecDirection | Unset):
        expected (Any | Unset):
        fields (list[EvaluatorSpecFieldsItem] | Unset):
        output_path (str | Unset):
        pattern (str | Unset):
        reference_path (str | Unset):
        target (float | None | Unset):
        tolerance (float | Unset):
        weight (float | Unset):
    """

    name: str
    type_: EvaluatorSpecType
    case_sensitive: bool | Unset = UNSET
    direction: EvaluatorSpecDirection | Unset = UNSET
    expected: Any | Unset = UNSET
    fields: list[EvaluatorSpecFieldsItem] | Unset = UNSET
    output_path: str | Unset = UNSET
    pattern: str | Unset = UNSET
    reference_path: str | Unset = UNSET
    target: float | None | Unset = UNSET
    tolerance: float | Unset = UNSET
    weight: float | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        type_ = self.type_.value

        case_sensitive = self.case_sensitive

        direction: str | Unset = UNSET
        if not isinstance(self.direction, Unset):
            direction = self.direction.value

        expected = self.expected

        fields: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.fields, Unset):
            fields = []
            for fields_item_data in self.fields:
                fields_item = fields_item_data.to_dict()
                fields.append(fields_item)

        output_path = self.output_path

        pattern = self.pattern

        reference_path = self.reference_path

        target: float | None | Unset
        if isinstance(self.target, Unset):
            target = UNSET
        else:
            target = self.target

        tolerance = self.tolerance

        weight = self.weight

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "type": type_,
            }
        )
        if case_sensitive is not UNSET:
            field_dict["case_sensitive"] = case_sensitive
        if direction is not UNSET:
            field_dict["direction"] = direction
        if expected is not UNSET:
            field_dict["expected"] = expected
        if fields is not UNSET:
            field_dict["fields"] = fields
        if output_path is not UNSET:
            field_dict["output_path"] = output_path
        if pattern is not UNSET:
            field_dict["pattern"] = pattern
        if reference_path is not UNSET:
            field_dict["reference_path"] = reference_path
        if target is not UNSET:
            field_dict["target"] = target
        if tolerance is not UNSET:
            field_dict["tolerance"] = tolerance
        if weight is not UNSET:
            field_dict["weight"] = weight

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluator_spec_fields_item import EvaluatorSpecFieldsItem  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        type_ = EvaluatorSpecType(d.pop("type"))

        case_sensitive = d.pop("case_sensitive", UNSET)

        _direction = d.pop("direction", UNSET)
        direction: EvaluatorSpecDirection | Unset
        if isinstance(_direction, Unset):
            direction = UNSET
        else:
            direction = EvaluatorSpecDirection(_direction)

        expected = d.pop("expected", UNSET)

        _fields = d.pop("fields", UNSET)
        fields: list[EvaluatorSpecFieldsItem] | Unset = UNSET
        if _fields is not UNSET:
            fields = []
            for fields_item_data in _fields:
                fields_item = EvaluatorSpecFieldsItem.from_dict(fields_item_data)

                fields.append(fields_item)

        output_path = d.pop("output_path", UNSET)

        pattern = d.pop("pattern", UNSET)

        reference_path = d.pop("reference_path", UNSET)

        def _parse_target(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        target = _parse_target(d.pop("target", UNSET))

        tolerance = d.pop("tolerance", UNSET)

        weight = d.pop("weight", UNSET)

        evaluator_spec = cls(
            name=name,
            type_=type_,
            case_sensitive=case_sensitive,
            direction=direction,
            expected=expected,
            fields=fields,
            output_path=output_path,
            pattern=pattern,
            reference_path=reference_path,
            target=target,
            tolerance=tolerance,
            weight=weight,
        )

        evaluator_spec.additional_properties = d
        return evaluator_spec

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
