from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="PluginReference")


@_attrs_define
class PluginReference:
    """
    Attributes:
        artifact_id (str):
        entrypoint (str):
        runtime_image (str):
        cpus (float | Unset):
        dependencies (list[str] | Unset):
        memory_mb (int | Unset):
        network_allowlist (list[str] | Unset):
        timeout_seconds (int | Unset):
    """

    artifact_id: str
    entrypoint: str
    runtime_image: str
    cpus: float | Unset = UNSET
    dependencies: list[str] | Unset = UNSET
    memory_mb: int | Unset = UNSET
    network_allowlist: list[str] | Unset = UNSET
    timeout_seconds: int | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        artifact_id = self.artifact_id

        entrypoint = self.entrypoint

        runtime_image = self.runtime_image

        cpus = self.cpus

        dependencies: list[str] | Unset = UNSET
        if not isinstance(self.dependencies, Unset):
            dependencies = self.dependencies

        memory_mb = self.memory_mb

        network_allowlist: list[str] | Unset = UNSET
        if not isinstance(self.network_allowlist, Unset):
            network_allowlist = self.network_allowlist

        timeout_seconds = self.timeout_seconds

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "artifact_id": artifact_id,
                "entrypoint": entrypoint,
                "runtime_image": runtime_image,
            }
        )
        if cpus is not UNSET:
            field_dict["cpus"] = cpus
        if dependencies is not UNSET:
            field_dict["dependencies"] = dependencies
        if memory_mb is not UNSET:
            field_dict["memory_mb"] = memory_mb
        if network_allowlist is not UNSET:
            field_dict["network_allowlist"] = network_allowlist
        if timeout_seconds is not UNSET:
            field_dict["timeout_seconds"] = timeout_seconds

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        artifact_id = d.pop("artifact_id")

        entrypoint = d.pop("entrypoint")

        runtime_image = d.pop("runtime_image")

        cpus = d.pop("cpus", UNSET)

        dependencies = cast(list[str], d.pop("dependencies", UNSET))

        memory_mb = d.pop("memory_mb", UNSET)

        network_allowlist = cast(list[str], d.pop("network_allowlist", UNSET))

        timeout_seconds = d.pop("timeout_seconds", UNSET)

        plugin_reference = cls(
            artifact_id=artifact_id,
            entrypoint=entrypoint,
            runtime_image=runtime_image,
            cpus=cpus,
            dependencies=dependencies,
            memory_mb=memory_mb,
            network_allowlist=network_allowlist,
            timeout_seconds=timeout_seconds,
        )

        plugin_reference.additional_properties = d
        return plugin_reference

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
