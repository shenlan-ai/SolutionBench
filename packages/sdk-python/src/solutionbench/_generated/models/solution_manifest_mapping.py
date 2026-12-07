from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, Literal, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.solution_manifest_mapping_input import SolutionManifestMappingInput
    from ..models.solution_manifest_mapping_output import SolutionManifestMappingOutput


T = TypeVar("T", bound="SolutionManifestMapping")


@_attrs_define
class SolutionManifestMapping:
    """
    Attributes:
        input_ (SolutionManifestMappingInput):
        output (SolutionManifestMappingOutput):
        version (Literal['solutionbench/mapping/v1']):
    """

    input_: SolutionManifestMappingInput
    output: SolutionManifestMappingOutput
    version: Literal["solutionbench/mapping/v1"]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        input_ = self.input_.to_dict()

        output = self.output.to_dict()

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "input": input_,
                "output": output,
                "version": version,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_manifest_mapping_input import SolutionManifestMappingInput  # noqa: PLC0415
        from ..models.solution_manifest_mapping_output import SolutionManifestMappingOutput  # noqa: PLC0415

        d = dict(src_dict)
        input_ = SolutionManifestMappingInput.from_dict(d.pop("input"))

        output = SolutionManifestMappingOutput.from_dict(d.pop("output"))

        version = cast(Literal["solutionbench/mapping/v1"], d.pop("version"))
        if version != "solutionbench/mapping/v1":
            raise ValueError(
                f"version must match const 'solutionbench/mapping/v1', got '{version}'"
            )

        solution_manifest_mapping = cls(
            input_=input_,
            output=output,
            version=version,
        )

        solution_manifest_mapping.additional_properties = d
        return solution_manifest_mapping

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
