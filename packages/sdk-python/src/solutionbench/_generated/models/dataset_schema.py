from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.data_card import DataCard
    from ..models.dataset_schema_slice_candidates_item import DatasetSchemaSliceCandidatesItem
    from ..models.inferred_field import InferredField


T = TypeVar("T", bound="DatasetSchema")


@_attrs_define
class DatasetSchema:
    """
    Attributes:
        confirmed (bool):
        fields (list[InferredField]):
        id_field (str):
        slice_candidates (list[DatasetSchemaSliceCandidatesItem]):
        data_card (DataCard | Unset):
        label_field (str | Unset):
        reference_fields (list[str] | Unset):
        retention_days (int | Unset):
        sensitive_fields (list[str] | Unset):
    """

    confirmed: bool
    fields: list[InferredField]
    id_field: str
    slice_candidates: list[DatasetSchemaSliceCandidatesItem]
    data_card: DataCard | Unset = UNSET
    label_field: str | Unset = UNSET
    reference_fields: list[str] | Unset = UNSET
    retention_days: int | Unset = UNSET
    sensitive_fields: list[str] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        confirmed = self.confirmed

        fields = []
        for fields_item_data in self.fields:
            fields_item = fields_item_data.to_dict()
            fields.append(fields_item)

        id_field = self.id_field

        slice_candidates = []
        for slice_candidates_item_data in self.slice_candidates:
            slice_candidates_item = slice_candidates_item_data.to_dict()
            slice_candidates.append(slice_candidates_item)

        data_card: dict[str, Any] | Unset = UNSET
        if not isinstance(self.data_card, Unset):
            data_card = self.data_card.to_dict()

        label_field = self.label_field

        reference_fields: list[str] | Unset = UNSET
        if not isinstance(self.reference_fields, Unset):
            reference_fields = self.reference_fields

        retention_days = self.retention_days

        sensitive_fields: list[str] | Unset = UNSET
        if not isinstance(self.sensitive_fields, Unset):
            sensitive_fields = self.sensitive_fields

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "confirmed": confirmed,
                "fields": fields,
                "id_field": id_field,
                "slice_candidates": slice_candidates,
            }
        )
        if data_card is not UNSET:
            field_dict["data_card"] = data_card
        if label_field is not UNSET:
            field_dict["label_field"] = label_field
        if reference_fields is not UNSET:
            field_dict["reference_fields"] = reference_fields
        if retention_days is not UNSET:
            field_dict["retention_days"] = retention_days
        if sensitive_fields is not UNSET:
            field_dict["sensitive_fields"] = sensitive_fields

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.data_card import DataCard  # noqa: PLC0415
        from ..models.dataset_schema_slice_candidates_item import DatasetSchemaSliceCandidatesItem  # noqa: PLC0415
        from ..models.inferred_field import InferredField  # noqa: PLC0415

        d = dict(src_dict)
        confirmed = d.pop("confirmed")

        fields = []
        _fields = d.pop("fields")
        for fields_item_data in _fields:
            fields_item = InferredField.from_dict(fields_item_data)

            fields.append(fields_item)

        id_field = d.pop("id_field")

        slice_candidates = []
        _slice_candidates = d.pop("slice_candidates")
        for slice_candidates_item_data in _slice_candidates:
            slice_candidates_item = DatasetSchemaSliceCandidatesItem.from_dict(
                slice_candidates_item_data
            )

            slice_candidates.append(slice_candidates_item)

        _data_card = d.pop("data_card", UNSET)
        data_card: DataCard | Unset
        if isinstance(_data_card, Unset):
            data_card = UNSET
        else:
            data_card = DataCard.from_dict(_data_card)

        label_field = d.pop("label_field", UNSET)

        reference_fields = cast(list[str], d.pop("reference_fields", UNSET))

        retention_days = d.pop("retention_days", UNSET)

        sensitive_fields = cast(list[str], d.pop("sensitive_fields", UNSET))

        dataset_schema = cls(
            confirmed=confirmed,
            fields=fields,
            id_field=id_field,
            slice_candidates=slice_candidates,
            data_card=data_card,
            label_field=label_field,
            reference_fields=reference_fields,
            retention_days=retention_days,
            sensitive_fields=sensitive_fields,
        )

        dataset_schema.additional_properties = d
        return dataset_schema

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
