from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.candidate_snapshot_cost_model import CandidateSnapshotCostModel
    from ..models.solution_manifest import SolutionManifest


T = TypeVar("T", bound="CandidateSnapshot")


@_attrs_define
class CandidateSnapshot:
    """
    Attributes:
        content_hash (str):
        created_at (datetime.datetime):
        deployment_hash (str):
        environment_hash (str):
        id (str):
        manifest (SolutionManifest):
        manifest_hash (str):
        name (str):
        postprocess_hash (str):
        prompt_hash (str):
        provider (str):
        solution_id (str):
        task_id (str):
        version (str):
        cost_model (CandidateSnapshotCostModel | Unset):
        dependencies (list[str] | Unset):
        endpoint (str | Unset):
        endpoint_version (str | Unset):
        model (str | Unset):
        region (str | Unset):
    """

    content_hash: str
    created_at: datetime.datetime
    deployment_hash: str
    environment_hash: str
    id: str
    manifest: SolutionManifest
    manifest_hash: str
    name: str
    postprocess_hash: str
    prompt_hash: str
    provider: str
    solution_id: str
    task_id: str
    version: str
    cost_model: CandidateSnapshotCostModel | Unset = UNSET
    dependencies: list[str] | Unset = UNSET
    endpoint: str | Unset = UNSET
    endpoint_version: str | Unset = UNSET
    model: str | Unset = UNSET
    region: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        deployment_hash = self.deployment_hash

        environment_hash = self.environment_hash

        id = self.id

        manifest = self.manifest.to_dict()

        manifest_hash = self.manifest_hash

        name = self.name

        postprocess_hash = self.postprocess_hash

        prompt_hash = self.prompt_hash

        provider = self.provider

        solution_id = self.solution_id

        task_id = self.task_id

        version = self.version

        cost_model: dict[str, Any] | Unset = UNSET
        if not isinstance(self.cost_model, Unset):
            cost_model = self.cost_model.to_dict()

        dependencies: list[str] | Unset = UNSET
        if not isinstance(self.dependencies, Unset):
            dependencies = self.dependencies

        endpoint = self.endpoint

        endpoint_version = self.endpoint_version

        model = self.model

        region = self.region

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "content_hash": content_hash,
                "created_at": created_at,
                "deployment_hash": deployment_hash,
                "environment_hash": environment_hash,
                "id": id,
                "manifest": manifest,
                "manifest_hash": manifest_hash,
                "name": name,
                "postprocess_hash": postprocess_hash,
                "prompt_hash": prompt_hash,
                "provider": provider,
                "solution_id": solution_id,
                "task_id": task_id,
                "version": version,
            }
        )
        if cost_model is not UNSET:
            field_dict["cost_model"] = cost_model
        if dependencies is not UNSET:
            field_dict["dependencies"] = dependencies
        if endpoint is not UNSET:
            field_dict["endpoint"] = endpoint
        if endpoint_version is not UNSET:
            field_dict["endpoint_version"] = endpoint_version
        if model is not UNSET:
            field_dict["model"] = model
        if region is not UNSET:
            field_dict["region"] = region

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.candidate_snapshot_cost_model import CandidateSnapshotCostModel  # noqa: PLC0415
        from ..models.solution_manifest import SolutionManifest  # noqa: PLC0415

        d = dict(src_dict)
        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        deployment_hash = d.pop("deployment_hash")

        environment_hash = d.pop("environment_hash")

        id = d.pop("id")

        manifest = SolutionManifest.from_dict(d.pop("manifest"))

        manifest_hash = d.pop("manifest_hash")

        name = d.pop("name")

        postprocess_hash = d.pop("postprocess_hash")

        prompt_hash = d.pop("prompt_hash")

        provider = d.pop("provider")

        solution_id = d.pop("solution_id")

        task_id = d.pop("task_id")

        version = d.pop("version")

        _cost_model = d.pop("cost_model", UNSET)
        cost_model: CandidateSnapshotCostModel | Unset
        if isinstance(_cost_model, Unset):
            cost_model = UNSET
        else:
            cost_model = CandidateSnapshotCostModel.from_dict(_cost_model)

        dependencies = cast(list[str], d.pop("dependencies", UNSET))

        endpoint = d.pop("endpoint", UNSET)

        endpoint_version = d.pop("endpoint_version", UNSET)

        model = d.pop("model", UNSET)

        region = d.pop("region", UNSET)

        candidate_snapshot = cls(
            content_hash=content_hash,
            created_at=created_at,
            deployment_hash=deployment_hash,
            environment_hash=environment_hash,
            id=id,
            manifest=manifest,
            manifest_hash=manifest_hash,
            name=name,
            postprocess_hash=postprocess_hash,
            prompt_hash=prompt_hash,
            provider=provider,
            solution_id=solution_id,
            task_id=task_id,
            version=version,
            cost_model=cost_model,
            dependencies=dependencies,
            endpoint=endpoint,
            endpoint_version=endpoint_version,
            model=model,
            region=region,
        )

        candidate_snapshot.additional_properties = d
        return candidate_snapshot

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
