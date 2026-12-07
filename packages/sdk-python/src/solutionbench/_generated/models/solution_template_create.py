from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.solution_template_create_source import SolutionTemplateCreateSource
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_template_create_manifest import SolutionTemplateCreateManifest
    from ..models.template_parameter import TemplateParameter


T = TypeVar("T", bound="SolutionTemplateCreate")


@_attrs_define
class SolutionTemplateCreate:
    """
    Attributes:
        version (str):
        name (str):
        manifest (SolutionTemplateCreateManifest):
        id (str | Unset): Optional explicit identity. When omitted or blank, the server generates a lowercase kebab-case
            template ID.
        description (str | Unset):
        parameters (list[TemplateParameter] | Unset):
        source (SolutionTemplateCreateSource | Unset):
    """

    version: str
    name: str
    manifest: SolutionTemplateCreateManifest
    id: str | Unset = UNSET
    description: str | Unset = UNSET
    parameters: list[TemplateParameter] | Unset = UNSET
    source: SolutionTemplateCreateSource | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        version = self.version

        name = self.name

        manifest = self.manifest.to_dict()

        id = self.id

        description = self.description

        parameters: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.parameters, Unset):
            parameters = []
            for parameters_item_data in self.parameters:
                parameters_item = parameters_item_data.to_dict()
                parameters.append(parameters_item)

        source: str | Unset = UNSET
        if not isinstance(self.source, Unset):
            source = self.source.value

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "version": version,
                "name": name,
                "manifest": manifest,
            }
        )
        if id is not UNSET:
            field_dict["id"] = id
        if description is not UNSET:
            field_dict["description"] = description
        if parameters is not UNSET:
            field_dict["parameters"] = parameters
        if source is not UNSET:
            field_dict["source"] = source

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_template_create_manifest import SolutionTemplateCreateManifest  # noqa: PLC0415
        from ..models.template_parameter import TemplateParameter  # noqa: PLC0415

        d = dict(src_dict)
        version = d.pop("version")

        name = d.pop("name")

        manifest = SolutionTemplateCreateManifest.from_dict(d.pop("manifest"))

        id = d.pop("id", UNSET)

        description = d.pop("description", UNSET)

        _parameters = d.pop("parameters", UNSET)
        parameters: list[TemplateParameter] | Unset = UNSET
        if _parameters is not UNSET:
            parameters = []
            for parameters_item_data in _parameters:
                parameters_item = TemplateParameter.from_dict(parameters_item_data)

                parameters.append(parameters_item)

        _source = d.pop("source", UNSET)
        source: SolutionTemplateCreateSource | Unset
        if isinstance(_source, Unset):
            source = UNSET
        else:
            source = SolutionTemplateCreateSource(_source)

        solution_template_create = cls(
            version=version,
            name=name,
            manifest=manifest,
            id=id,
            description=description,
            parameters=parameters,
            source=source,
        )

        return solution_template_create
