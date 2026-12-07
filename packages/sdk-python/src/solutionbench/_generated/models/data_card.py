from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.data_card_slice_definitions import DataCardSliceDefinitions


T = TypeVar("T", bound="DataCard")


@_attrs_define
class DataCard:
    """
    Attributes:
        challenge_fields (list[str] | Unset):
        exclusions (list[str] | Unset):
        holdout_fields (list[str] | Unset):
        intended_use (str | Unset):
        label_guidance (str | Unset):
        lineage (list[str] | Unset):
        retention_days (int | Unset):
        sensitive_fields (list[str] | Unset):
        slice_definitions (DataCardSliceDefinitions | Unset):
        source_notes (str | Unset):
    """

    challenge_fields: list[str] | Unset = UNSET
    exclusions: list[str] | Unset = UNSET
    holdout_fields: list[str] | Unset = UNSET
    intended_use: str | Unset = UNSET
    label_guidance: str | Unset = UNSET
    lineage: list[str] | Unset = UNSET
    retention_days: int | Unset = UNSET
    sensitive_fields: list[str] | Unset = UNSET
    slice_definitions: DataCardSliceDefinitions | Unset = UNSET
    source_notes: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        challenge_fields: list[str] | Unset = UNSET
        if not isinstance(self.challenge_fields, Unset):
            challenge_fields = self.challenge_fields

        exclusions: list[str] | Unset = UNSET
        if not isinstance(self.exclusions, Unset):
            exclusions = self.exclusions

        holdout_fields: list[str] | Unset = UNSET
        if not isinstance(self.holdout_fields, Unset):
            holdout_fields = self.holdout_fields

        intended_use = self.intended_use

        label_guidance = self.label_guidance

        lineage: list[str] | Unset = UNSET
        if not isinstance(self.lineage, Unset):
            lineage = self.lineage

        retention_days = self.retention_days

        sensitive_fields: list[str] | Unset = UNSET
        if not isinstance(self.sensitive_fields, Unset):
            sensitive_fields = self.sensitive_fields

        slice_definitions: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_definitions, Unset):
            slice_definitions = self.slice_definitions.to_dict()

        source_notes = self.source_notes

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if challenge_fields is not UNSET:
            field_dict["challenge_fields"] = challenge_fields
        if exclusions is not UNSET:
            field_dict["exclusions"] = exclusions
        if holdout_fields is not UNSET:
            field_dict["holdout_fields"] = holdout_fields
        if intended_use is not UNSET:
            field_dict["intended_use"] = intended_use
        if label_guidance is not UNSET:
            field_dict["label_guidance"] = label_guidance
        if lineage is not UNSET:
            field_dict["lineage"] = lineage
        if retention_days is not UNSET:
            field_dict["retention_days"] = retention_days
        if sensitive_fields is not UNSET:
            field_dict["sensitive_fields"] = sensitive_fields
        if slice_definitions is not UNSET:
            field_dict["slice_definitions"] = slice_definitions
        if source_notes is not UNSET:
            field_dict["source_notes"] = source_notes

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.data_card_slice_definitions import DataCardSliceDefinitions  # noqa: PLC0415

        d = dict(src_dict)
        challenge_fields = cast(list[str], d.pop("challenge_fields", UNSET))

        exclusions = cast(list[str], d.pop("exclusions", UNSET))

        holdout_fields = cast(list[str], d.pop("holdout_fields", UNSET))

        intended_use = d.pop("intended_use", UNSET)

        label_guidance = d.pop("label_guidance", UNSET)

        lineage = cast(list[str], d.pop("lineage", UNSET))

        retention_days = d.pop("retention_days", UNSET)

        sensitive_fields = cast(list[str], d.pop("sensitive_fields", UNSET))

        _slice_definitions = d.pop("slice_definitions", UNSET)
        slice_definitions: DataCardSliceDefinitions | Unset
        if isinstance(_slice_definitions, Unset):
            slice_definitions = UNSET
        else:
            slice_definitions = DataCardSliceDefinitions.from_dict(_slice_definitions)

        source_notes = d.pop("source_notes", UNSET)

        data_card = cls(
            challenge_fields=challenge_fields,
            exclusions=exclusions,
            holdout_fields=holdout_fields,
            intended_use=intended_use,
            label_guidance=label_guidance,
            lineage=lineage,
            retention_days=retention_days,
            sensitive_fields=sensitive_fields,
            slice_definitions=slice_definitions,
            source_notes=source_notes,
        )

        data_card.additional_properties = d
        return data_card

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
