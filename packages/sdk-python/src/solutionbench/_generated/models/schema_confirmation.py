from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.inferred_field import InferredField
    from ..models.schema_confirmation_slice_candidates_item import (
        SchemaConfirmationSliceCandidatesItem,
    )


T = TypeVar("T", bound="SchemaConfirmation")


@_attrs_define
class SchemaConfirmation:
    """
    Attributes:
        fields (list[InferredField]):
        id_field (str):
        label_field (str | Unset):
        reference_fields (list[str] | Unset):
        retention_days (int | Unset):
        sensitive_fields (list[str] | Unset):
        slice_candidates (list[SchemaConfirmationSliceCandidatesItem] | Unset):
    """

    fields: list[InferredField]
    id_field: str
    label_field: str | Unset = UNSET
    reference_fields: list[str] | Unset = UNSET
    retention_days: int | Unset = UNSET
    sensitive_fields: list[str] | Unset = UNSET
    slice_candidates: list[SchemaConfirmationSliceCandidatesItem] | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        fields = []
        for fields_item_data in self.fields:
            fields_item = fields_item_data.to_dict()
            fields.append(fields_item)

        id_field = self.id_field

        label_field = self.label_field

        reference_fields: list[str] | Unset = UNSET
        if not isinstance(self.reference_fields, Unset):
            reference_fields = self.reference_fields

        retention_days = self.retention_days

        sensitive_fields: list[str] | Unset = UNSET
        if not isinstance(self.sensitive_fields, Unset):
            sensitive_fields = self.sensitive_fields

        slice_candidates: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.slice_candidates, Unset):
            slice_candidates = []
            for slice_candidates_item_data in self.slice_candidates:
                slice_candidates_item = slice_candidates_item_data.to_dict()
                slice_candidates.append(slice_candidates_item)

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "fields": fields,
                "id_field": id_field,
            }
        )
        if label_field is not UNSET:
            field_dict["label_field"] = label_field
        if reference_fields is not UNSET:
            field_dict["reference_fields"] = reference_fields
        if retention_days is not UNSET:
            field_dict["retention_days"] = retention_days
        if sensitive_fields is not UNSET:
            field_dict["sensitive_fields"] = sensitive_fields
        if slice_candidates is not UNSET:
            field_dict["slice_candidates"] = slice_candidates

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.inferred_field import InferredField  # noqa: PLC0415
        from ..models.schema_confirmation_slice_candidates_item import (
            SchemaConfirmationSliceCandidatesItem,  # noqa: PLC0415
        )

        d = dict(src_dict)
        fields = []
        _fields = d.pop("fields")
        for fields_item_data in _fields:
            fields_item = InferredField.from_dict(fields_item_data)

            fields.append(fields_item)

        id_field = d.pop("id_field")

        label_field = d.pop("label_field", UNSET)

        reference_fields = cast(list[str], d.pop("reference_fields", UNSET))

        retention_days = d.pop("retention_days", UNSET)

        sensitive_fields = cast(list[str], d.pop("sensitive_fields", UNSET))

        _slice_candidates = d.pop("slice_candidates", UNSET)
        slice_candidates: list[SchemaConfirmationSliceCandidatesItem] | Unset = UNSET
        if _slice_candidates is not UNSET:
            slice_candidates = []
            for slice_candidates_item_data in _slice_candidates:
                slice_candidates_item = SchemaConfirmationSliceCandidatesItem.from_dict(
                    slice_candidates_item_data
                )

                slice_candidates.append(slice_candidates_item)

        schema_confirmation = cls(
            fields=fields,
            id_field=id_field,
            label_field=label_field,
            reference_fields=reference_fields,
            retention_days=retention_days,
            sensitive_fields=sensitive_fields,
            slice_candidates=slice_candidates,
        )

        return schema_confirmation
