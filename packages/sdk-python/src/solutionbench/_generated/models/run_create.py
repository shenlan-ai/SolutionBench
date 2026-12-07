from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.run_create_priority import RunCreatePriority
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.run_create_tags import RunCreateTags


T = TypeVar("T", bound="RunCreate")


@_attrs_define
class RunCreate:
    """
    Attributes:
        dataset_version_id (str):
        solution_id (str):
        task_id (str):
        baseline (bool | Unset):  Default: False.
        candidate_snapshot_id (str | Unset):
        max_cost_usd (float | Unset):
        max_duration_seconds (int | Unset):
        max_tokens (int | Unset):
        priority (RunCreatePriority | Unset):  Default: RunCreatePriority.BATCH.
        tags (RunCreateTags | Unset):
    """

    dataset_version_id: str
    solution_id: str
    task_id: str
    baseline: bool | Unset = False
    candidate_snapshot_id: str | Unset = UNSET
    max_cost_usd: float | Unset = UNSET
    max_duration_seconds: int | Unset = UNSET
    max_tokens: int | Unset = UNSET
    priority: RunCreatePriority | Unset = RunCreatePriority.BATCH
    tags: RunCreateTags | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        dataset_version_id = self.dataset_version_id

        solution_id = self.solution_id

        task_id = self.task_id

        baseline = self.baseline

        candidate_snapshot_id = self.candidate_snapshot_id

        max_cost_usd = self.max_cost_usd

        max_duration_seconds = self.max_duration_seconds

        max_tokens = self.max_tokens

        priority: str | Unset = UNSET
        if not isinstance(self.priority, Unset):
            priority = self.priority.value

        tags: dict[str, Any] | Unset = UNSET
        if not isinstance(self.tags, Unset):
            tags = self.tags.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "dataset_version_id": dataset_version_id,
                "solution_id": solution_id,
                "task_id": task_id,
            }
        )
        if baseline is not UNSET:
            field_dict["baseline"] = baseline
        if candidate_snapshot_id is not UNSET:
            field_dict["candidate_snapshot_id"] = candidate_snapshot_id
        if max_cost_usd is not UNSET:
            field_dict["max_cost_usd"] = max_cost_usd
        if max_duration_seconds is not UNSET:
            field_dict["max_duration_seconds"] = max_duration_seconds
        if max_tokens is not UNSET:
            field_dict["max_tokens"] = max_tokens
        if priority is not UNSET:
            field_dict["priority"] = priority
        if tags is not UNSET:
            field_dict["tags"] = tags

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.run_create_tags import RunCreateTags  # noqa: PLC0415

        d = dict(src_dict)
        dataset_version_id = d.pop("dataset_version_id")

        solution_id = d.pop("solution_id")

        task_id = d.pop("task_id")

        baseline = d.pop("baseline", UNSET)

        candidate_snapshot_id = d.pop("candidate_snapshot_id", UNSET)

        max_cost_usd = d.pop("max_cost_usd", UNSET)

        max_duration_seconds = d.pop("max_duration_seconds", UNSET)

        max_tokens = d.pop("max_tokens", UNSET)

        _priority = d.pop("priority", UNSET)
        priority: RunCreatePriority | Unset
        if isinstance(_priority, Unset):
            priority = UNSET
        else:
            priority = RunCreatePriority(_priority)

        _tags = d.pop("tags", UNSET)
        tags: RunCreateTags | Unset
        if isinstance(_tags, Unset):
            tags = UNSET
        else:
            tags = RunCreateTags.from_dict(_tags)

        run_create = cls(
            dataset_version_id=dataset_version_id,
            solution_id=solution_id,
            task_id=task_id,
            baseline=baseline,
            candidate_snapshot_id=candidate_snapshot_id,
            max_cost_usd=max_cost_usd,
            max_duration_seconds=max_duration_seconds,
            max_tokens=max_tokens,
            priority=priority,
            tags=tags,
        )

        return run_create
