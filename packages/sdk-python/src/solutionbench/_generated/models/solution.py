from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_manifest import SolutionManifest
    from ..models.solution_resolved_parameters import SolutionResolvedParameters


T = TypeVar("T", bound="Solution")


@_attrs_define
class Solution:
    """
    Attributes:
        configuration_hash (str):
        created_at (datetime.datetime):
        id (str):
        name (str):
        solution_template_id (str):
        solution_template_version (str):
        task_id (str):
        task_version (str):
        updated_at (datetime.datetime):
        version (str):
        provider (str | Unset):
        manifest (SolutionManifest | Unset):
        legacy_public_model (bool | Unset):
        parameter_hash (str | Unset):
        template_content_hash (str | Unset):
        resolved_parameters (SolutionResolvedParameters | Unset):
    """

    configuration_hash: str
    created_at: datetime.datetime
    id: str
    name: str
    solution_template_id: str
    solution_template_version: str
    task_id: str
    task_version: str
    updated_at: datetime.datetime
    version: str
    provider: str | Unset = UNSET
    manifest: SolutionManifest | Unset = UNSET
    legacy_public_model: bool | Unset = UNSET
    parameter_hash: str | Unset = UNSET
    template_content_hash: str | Unset = UNSET
    resolved_parameters: SolutionResolvedParameters | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        configuration_hash = self.configuration_hash

        created_at = self.created_at.isoformat()

        id = self.id

        name = self.name

        solution_template_id = self.solution_template_id

        solution_template_version = self.solution_template_version

        task_id = self.task_id

        task_version = self.task_version

        updated_at = self.updated_at.isoformat()

        version = self.version

        provider = self.provider

        manifest: dict[str, Any] | Unset = UNSET
        if not isinstance(self.manifest, Unset):
            manifest = self.manifest.to_dict()

        legacy_public_model = self.legacy_public_model

        parameter_hash = self.parameter_hash

        template_content_hash = self.template_content_hash

        resolved_parameters: dict[str, Any] | Unset = UNSET
        if not isinstance(self.resolved_parameters, Unset):
            resolved_parameters = self.resolved_parameters.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "configuration_hash": configuration_hash,
                "created_at": created_at,
                "id": id,
                "name": name,
                "solution_template_id": solution_template_id,
                "solution_template_version": solution_template_version,
                "task_id": task_id,
                "task_version": task_version,
                "updated_at": updated_at,
                "version": version,
            }
        )
        if provider is not UNSET:
            field_dict["provider"] = provider
        if manifest is not UNSET:
            field_dict["manifest"] = manifest
        if legacy_public_model is not UNSET:
            field_dict["legacy_public_model"] = legacy_public_model
        if parameter_hash is not UNSET:
            field_dict["parameter_hash"] = parameter_hash
        if template_content_hash is not UNSET:
            field_dict["template_content_hash"] = template_content_hash
        if resolved_parameters is not UNSET:
            field_dict["resolved_parameters"] = resolved_parameters

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_manifest import SolutionManifest  # noqa: PLC0415
        from ..models.solution_resolved_parameters import SolutionResolvedParameters  # noqa: PLC0415

        d = dict(src_dict)
        configuration_hash = d.pop("configuration_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        name = d.pop("name")

        solution_template_id = d.pop("solution_template_id")

        solution_template_version = d.pop("solution_template_version")

        task_id = d.pop("task_id")

        task_version = d.pop("task_version")

        updated_at = datetime.datetime.fromisoformat(d.pop("updated_at"))

        version = d.pop("version")

        provider = d.pop("provider", UNSET)

        _manifest = d.pop("manifest", UNSET)
        manifest: SolutionManifest | Unset
        if isinstance(_manifest, Unset):
            manifest = UNSET
        else:
            manifest = SolutionManifest.from_dict(_manifest)

        legacy_public_model = d.pop("legacy_public_model", UNSET)

        parameter_hash = d.pop("parameter_hash", UNSET)

        template_content_hash = d.pop("template_content_hash", UNSET)

        _resolved_parameters = d.pop("resolved_parameters", UNSET)
        resolved_parameters: SolutionResolvedParameters | Unset
        if isinstance(_resolved_parameters, Unset):
            resolved_parameters = UNSET
        else:
            resolved_parameters = SolutionResolvedParameters.from_dict(_resolved_parameters)

        solution = cls(
            configuration_hash=configuration_hash,
            created_at=created_at,
            id=id,
            name=name,
            solution_template_id=solution_template_id,
            solution_template_version=solution_template_version,
            task_id=task_id,
            task_version=task_version,
            updated_at=updated_at,
            version=version,
            provider=provider,
            manifest=manifest,
            legacy_public_model=legacy_public_model,
            parameter_hash=parameter_hash,
            template_content_hash=template_content_hash,
            resolved_parameters=resolved_parameters,
        )

        solution.additional_properties = d
        return solution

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
