from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, Literal, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.solution_manifest_provider import SolutionManifestProvider
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_manifest_config import SolutionManifestConfig
    from ..models.solution_manifest_input_mapping import SolutionManifestInputMapping
    from ..models.solution_manifest_mapping import SolutionManifestMapping
    from ..models.solution_manifest_output import SolutionManifestOutput
    from ..models.solution_manifest_runtime import SolutionManifestRuntime
    from ..models.solution_manifest_task import SolutionManifestTask


T = TypeVar("T", bound="SolutionManifest")


@_attrs_define
class SolutionManifest:
    """
    Attributes:
        api_version (Literal['solutionbench/v1']):
        kind (Literal['Solution']):
        mapping (SolutionManifestMapping):
        name (str):
        provider (SolutionManifestProvider):
        task (SolutionManifestTask):
        version (str):
        code (str | Unset):
        config (SolutionManifestConfig | Unset):
        dependencies (list[str] | Unset):
        input_mapping (SolutionManifestInputMapping | Unset):
        output (SolutionManifestOutput | Unset):
        runtime (SolutionManifestRuntime | Unset):
    """

    api_version: Literal["solutionbench/v1"]
    kind: Literal["Solution"]
    mapping: SolutionManifestMapping
    name: str
    provider: SolutionManifestProvider
    task: SolutionManifestTask
    version: str
    code: str | Unset = UNSET
    config: SolutionManifestConfig | Unset = UNSET
    dependencies: list[str] | Unset = UNSET
    input_mapping: SolutionManifestInputMapping | Unset = UNSET
    output: SolutionManifestOutput | Unset = UNSET
    runtime: SolutionManifestRuntime | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        api_version = self.api_version

        kind = self.kind

        mapping = self.mapping.to_dict()

        name = self.name

        provider = self.provider.value

        task = self.task.to_dict()

        version = self.version

        code = self.code

        config: dict[str, Any] | Unset = UNSET
        if not isinstance(self.config, Unset):
            config = self.config.to_dict()

        dependencies: list[str] | Unset = UNSET
        if not isinstance(self.dependencies, Unset):
            dependencies = self.dependencies

        input_mapping: dict[str, Any] | Unset = UNSET
        if not isinstance(self.input_mapping, Unset):
            input_mapping = self.input_mapping.to_dict()

        output: dict[str, Any] | Unset = UNSET
        if not isinstance(self.output, Unset):
            output = self.output.to_dict()

        runtime: dict[str, Any] | Unset = UNSET
        if not isinstance(self.runtime, Unset):
            runtime = self.runtime.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "api_version": api_version,
                "kind": kind,
                "mapping": mapping,
                "name": name,
                "provider": provider,
                "task": task,
                "version": version,
            }
        )
        if code is not UNSET:
            field_dict["code"] = code
        if config is not UNSET:
            field_dict["config"] = config
        if dependencies is not UNSET:
            field_dict["dependencies"] = dependencies
        if input_mapping is not UNSET:
            field_dict["input_mapping"] = input_mapping
        if output is not UNSET:
            field_dict["output"] = output
        if runtime is not UNSET:
            field_dict["runtime"] = runtime

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_manifest_config import SolutionManifestConfig  # noqa: PLC0415
        from ..models.solution_manifest_input_mapping import SolutionManifestInputMapping  # noqa: PLC0415
        from ..models.solution_manifest_mapping import SolutionManifestMapping  # noqa: PLC0415
        from ..models.solution_manifest_output import SolutionManifestOutput  # noqa: PLC0415
        from ..models.solution_manifest_runtime import SolutionManifestRuntime  # noqa: PLC0415
        from ..models.solution_manifest_task import SolutionManifestTask  # noqa: PLC0415

        d = dict(src_dict)
        api_version = cast(Literal["solutionbench/v1"], d.pop("api_version"))
        if api_version != "solutionbench/v1":
            raise ValueError(
                f"api_version must match const 'solutionbench/v1', got '{api_version}'"
            )

        kind = cast(Literal["Solution"], d.pop("kind"))
        if kind != "Solution":
            raise ValueError(f"kind must match const 'Solution', got '{kind}'")

        mapping = SolutionManifestMapping.from_dict(d.pop("mapping"))

        name = d.pop("name")

        provider = SolutionManifestProvider(d.pop("provider"))

        task = SolutionManifestTask.from_dict(d.pop("task"))

        version = d.pop("version")

        code = d.pop("code", UNSET)

        _config = d.pop("config", UNSET)
        config: SolutionManifestConfig | Unset
        if isinstance(_config, Unset):
            config = UNSET
        else:
            config = SolutionManifestConfig.from_dict(_config)

        dependencies = cast(list[str], d.pop("dependencies", UNSET))

        _input_mapping = d.pop("input_mapping", UNSET)
        input_mapping: SolutionManifestInputMapping | Unset
        if isinstance(_input_mapping, Unset):
            input_mapping = UNSET
        else:
            input_mapping = SolutionManifestInputMapping.from_dict(_input_mapping)

        _output = d.pop("output", UNSET)
        output: SolutionManifestOutput | Unset
        if isinstance(_output, Unset):
            output = UNSET
        else:
            output = SolutionManifestOutput.from_dict(_output)

        _runtime = d.pop("runtime", UNSET)
        runtime: SolutionManifestRuntime | Unset
        if isinstance(_runtime, Unset):
            runtime = UNSET
        else:
            runtime = SolutionManifestRuntime.from_dict(_runtime)

        solution_manifest = cls(
            api_version=api_version,
            kind=kind,
            mapping=mapping,
            name=name,
            provider=provider,
            task=task,
            version=version,
            code=code,
            config=config,
            dependencies=dependencies,
            input_mapping=input_mapping,
            output=output,
            runtime=runtime,
        )

        solution_manifest.additional_properties = d
        return solution_manifest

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
