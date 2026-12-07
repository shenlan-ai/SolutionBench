from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.run_priority import RunPriority
from ..models.run_status import RunStatus
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.run_budget import RunBudget
    from ..models.run_execution_policy import RunExecutionPolicy
    from ..models.run_judge_policy_type_0 import RunJudgePolicyType0
    from ..models.run_slice import RunSlice
    from ..models.run_summary import RunSummary
    from ..models.run_tags import RunTags


T = TypeVar("T", bound="Run")


@_attrs_define
class Run:
    """
    Attributes:
        completed_cases (int):
        created_at (datetime.datetime):
        dataset_version_id (str):
        failed_cases (int):
        id (str):
        solution_id (str):
        status (RunStatus):
        summary (RunSummary):
        task_id (str):
        total_cases (int):
        baseline (bool | Unset):
        budget (RunBudget | Unset):
        candidate_snapshot_id (str | Unset):
        case_limit (int | Unset):
        cold_start (bool | Unset):
        completed_at (datetime.datetime | None | Unset):
        configuration_hash (str | Unset):
        environment_hash (str | Unset):
        execution_policy (RunExecutionPolicy | Unset):
        graceful_failure (bool | Unset):
        judge_policy (None | RunJudgePolicyType0 | Unset):
        matrix_item_id (str | Unset):
        max_concurrency (int | Unset):
        max_cost_usd (float | Unset):
        max_duration_seconds (int | Unset):
        max_tokens (int | Unset):
        plan_execution_id (str | Unset):
        plan_id (str | Unset):
        priority (RunPriority | Unset):
        queue_name (str | Unset):
        random_seed (int | Unset):
        repetition (int | Unset):
        retry_limit (int | Unset):
        slice_ (RunSlice | Unset):
        started_at (datetime.datetime | None | Unset):
        tags (RunTags | Unset):
        waiting_reason (str | Unset):
        warmup_count (int | Unset):
    """

    completed_cases: int
    created_at: datetime.datetime
    dataset_version_id: str
    failed_cases: int
    id: str
    solution_id: str
    status: RunStatus
    summary: RunSummary
    task_id: str
    total_cases: int
    baseline: bool | Unset = UNSET
    budget: RunBudget | Unset = UNSET
    candidate_snapshot_id: str | Unset = UNSET
    case_limit: int | Unset = UNSET
    cold_start: bool | Unset = UNSET
    completed_at: datetime.datetime | None | Unset = UNSET
    configuration_hash: str | Unset = UNSET
    environment_hash: str | Unset = UNSET
    execution_policy: RunExecutionPolicy | Unset = UNSET
    graceful_failure: bool | Unset = UNSET
    judge_policy: None | RunJudgePolicyType0 | Unset = UNSET
    matrix_item_id: str | Unset = UNSET
    max_concurrency: int | Unset = UNSET
    max_cost_usd: float | Unset = UNSET
    max_duration_seconds: int | Unset = UNSET
    max_tokens: int | Unset = UNSET
    plan_execution_id: str | Unset = UNSET
    plan_id: str | Unset = UNSET
    priority: RunPriority | Unset = UNSET
    queue_name: str | Unset = UNSET
    random_seed: int | Unset = UNSET
    repetition: int | Unset = UNSET
    retry_limit: int | Unset = UNSET
    slice_: RunSlice | Unset = UNSET
    started_at: datetime.datetime | None | Unset = UNSET
    tags: RunTags | Unset = UNSET
    waiting_reason: str | Unset = UNSET
    warmup_count: int | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.run_judge_policy_type_0 import RunJudgePolicyType0  # noqa: PLC0415

        completed_cases = self.completed_cases

        created_at = self.created_at.isoformat()

        dataset_version_id = self.dataset_version_id

        failed_cases = self.failed_cases

        id = self.id

        solution_id = self.solution_id

        status = self.status.value

        summary = self.summary.to_dict()

        task_id = self.task_id

        total_cases = self.total_cases

        baseline = self.baseline

        budget: dict[str, Any] | Unset = UNSET
        if not isinstance(self.budget, Unset):
            budget = self.budget.to_dict()

        candidate_snapshot_id = self.candidate_snapshot_id

        case_limit = self.case_limit

        cold_start = self.cold_start

        completed_at: None | str | Unset
        if isinstance(self.completed_at, Unset):
            completed_at = UNSET
        elif isinstance(self.completed_at, datetime.datetime):
            completed_at = self.completed_at.isoformat()
        else:
            completed_at = self.completed_at

        configuration_hash = self.configuration_hash

        environment_hash = self.environment_hash

        execution_policy: dict[str, Any] | Unset = UNSET
        if not isinstance(self.execution_policy, Unset):
            execution_policy = self.execution_policy.to_dict()

        graceful_failure = self.graceful_failure

        judge_policy: dict[str, Any] | None | Unset
        if isinstance(self.judge_policy, Unset):
            judge_policy = UNSET
        elif isinstance(self.judge_policy, RunJudgePolicyType0):
            judge_policy = self.judge_policy.to_dict()
        else:
            judge_policy = self.judge_policy

        matrix_item_id = self.matrix_item_id

        max_concurrency = self.max_concurrency

        max_cost_usd = self.max_cost_usd

        max_duration_seconds = self.max_duration_seconds

        max_tokens = self.max_tokens

        plan_execution_id = self.plan_execution_id

        plan_id = self.plan_id

        priority: str | Unset = UNSET
        if not isinstance(self.priority, Unset):
            priority = self.priority.value

        queue_name = self.queue_name

        random_seed = self.random_seed

        repetition = self.repetition

        retry_limit = self.retry_limit

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        started_at: None | str | Unset
        if isinstance(self.started_at, Unset):
            started_at = UNSET
        elif isinstance(self.started_at, datetime.datetime):
            started_at = self.started_at.isoformat()
        else:
            started_at = self.started_at

        tags: dict[str, Any] | Unset = UNSET
        if not isinstance(self.tags, Unset):
            tags = self.tags.to_dict()

        waiting_reason = self.waiting_reason

        warmup_count = self.warmup_count

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "completed_cases": completed_cases,
                "created_at": created_at,
                "dataset_version_id": dataset_version_id,
                "failed_cases": failed_cases,
                "id": id,
                "solution_id": solution_id,
                "status": status,
                "summary": summary,
                "task_id": task_id,
                "total_cases": total_cases,
            }
        )
        if baseline is not UNSET:
            field_dict["baseline"] = baseline
        if budget is not UNSET:
            field_dict["budget"] = budget
        if candidate_snapshot_id is not UNSET:
            field_dict["candidate_snapshot_id"] = candidate_snapshot_id
        if case_limit is not UNSET:
            field_dict["case_limit"] = case_limit
        if cold_start is not UNSET:
            field_dict["cold_start"] = cold_start
        if completed_at is not UNSET:
            field_dict["completed_at"] = completed_at
        if configuration_hash is not UNSET:
            field_dict["configuration_hash"] = configuration_hash
        if environment_hash is not UNSET:
            field_dict["environment_hash"] = environment_hash
        if execution_policy is not UNSET:
            field_dict["execution_policy"] = execution_policy
        if graceful_failure is not UNSET:
            field_dict["graceful_failure"] = graceful_failure
        if judge_policy is not UNSET:
            field_dict["judge_policy"] = judge_policy
        if matrix_item_id is not UNSET:
            field_dict["matrix_item_id"] = matrix_item_id
        if max_concurrency is not UNSET:
            field_dict["max_concurrency"] = max_concurrency
        if max_cost_usd is not UNSET:
            field_dict["max_cost_usd"] = max_cost_usd
        if max_duration_seconds is not UNSET:
            field_dict["max_duration_seconds"] = max_duration_seconds
        if max_tokens is not UNSET:
            field_dict["max_tokens"] = max_tokens
        if plan_execution_id is not UNSET:
            field_dict["plan_execution_id"] = plan_execution_id
        if plan_id is not UNSET:
            field_dict["plan_id"] = plan_id
        if priority is not UNSET:
            field_dict["priority"] = priority
        if queue_name is not UNSET:
            field_dict["queue_name"] = queue_name
        if random_seed is not UNSET:
            field_dict["random_seed"] = random_seed
        if repetition is not UNSET:
            field_dict["repetition"] = repetition
        if retry_limit is not UNSET:
            field_dict["retry_limit"] = retry_limit
        if slice_ is not UNSET:
            field_dict["slice"] = slice_
        if started_at is not UNSET:
            field_dict["started_at"] = started_at
        if tags is not UNSET:
            field_dict["tags"] = tags
        if waiting_reason is not UNSET:
            field_dict["waiting_reason"] = waiting_reason
        if warmup_count is not UNSET:
            field_dict["warmup_count"] = warmup_count

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.run_budget import RunBudget  # noqa: PLC0415
        from ..models.run_execution_policy import RunExecutionPolicy  # noqa: PLC0415
        from ..models.run_judge_policy_type_0 import RunJudgePolicyType0  # noqa: PLC0415
        from ..models.run_slice import RunSlice  # noqa: PLC0415
        from ..models.run_summary import RunSummary  # noqa: PLC0415
        from ..models.run_tags import RunTags  # noqa: PLC0415

        d = dict(src_dict)
        completed_cases = d.pop("completed_cases")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        dataset_version_id = d.pop("dataset_version_id")

        failed_cases = d.pop("failed_cases")

        id = d.pop("id")

        solution_id = d.pop("solution_id")

        status = RunStatus(d.pop("status"))

        summary = RunSummary.from_dict(d.pop("summary"))

        task_id = d.pop("task_id")

        total_cases = d.pop("total_cases")

        baseline = d.pop("baseline", UNSET)

        _budget = d.pop("budget", UNSET)
        budget: RunBudget | Unset
        if isinstance(_budget, Unset):
            budget = UNSET
        else:
            budget = RunBudget.from_dict(_budget)

        candidate_snapshot_id = d.pop("candidate_snapshot_id", UNSET)

        case_limit = d.pop("case_limit", UNSET)

        cold_start = d.pop("cold_start", UNSET)

        def _parse_completed_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                completed_at_type_0 = datetime.datetime.fromisoformat(data)

                return completed_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        completed_at = _parse_completed_at(d.pop("completed_at", UNSET))

        configuration_hash = d.pop("configuration_hash", UNSET)

        environment_hash = d.pop("environment_hash", UNSET)

        _execution_policy = d.pop("execution_policy", UNSET)
        execution_policy: RunExecutionPolicy | Unset
        if isinstance(_execution_policy, Unset):
            execution_policy = UNSET
        else:
            execution_policy = RunExecutionPolicy.from_dict(_execution_policy)

        graceful_failure = d.pop("graceful_failure", UNSET)

        def _parse_judge_policy(data: object) -> None | RunJudgePolicyType0 | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                judge_policy_type_0 = RunJudgePolicyType0.from_dict(data)

                return judge_policy_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(None | RunJudgePolicyType0 | Unset, data)

        judge_policy = _parse_judge_policy(d.pop("judge_policy", UNSET))

        matrix_item_id = d.pop("matrix_item_id", UNSET)

        max_concurrency = d.pop("max_concurrency", UNSET)

        max_cost_usd = d.pop("max_cost_usd", UNSET)

        max_duration_seconds = d.pop("max_duration_seconds", UNSET)

        max_tokens = d.pop("max_tokens", UNSET)

        plan_execution_id = d.pop("plan_execution_id", UNSET)

        plan_id = d.pop("plan_id", UNSET)

        _priority = d.pop("priority", UNSET)
        priority: RunPriority | Unset
        if isinstance(_priority, Unset):
            priority = UNSET
        else:
            priority = RunPriority(_priority)

        queue_name = d.pop("queue_name", UNSET)

        random_seed = d.pop("random_seed", UNSET)

        repetition = d.pop("repetition", UNSET)

        retry_limit = d.pop("retry_limit", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: RunSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = RunSlice.from_dict(_slice_)

        def _parse_started_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                started_at_type_0 = datetime.datetime.fromisoformat(data)

                return started_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        started_at = _parse_started_at(d.pop("started_at", UNSET))

        _tags = d.pop("tags", UNSET)
        tags: RunTags | Unset
        if isinstance(_tags, Unset):
            tags = UNSET
        else:
            tags = RunTags.from_dict(_tags)

        waiting_reason = d.pop("waiting_reason", UNSET)

        warmup_count = d.pop("warmup_count", UNSET)

        run = cls(
            completed_cases=completed_cases,
            created_at=created_at,
            dataset_version_id=dataset_version_id,
            failed_cases=failed_cases,
            id=id,
            solution_id=solution_id,
            status=status,
            summary=summary,
            task_id=task_id,
            total_cases=total_cases,
            baseline=baseline,
            budget=budget,
            candidate_snapshot_id=candidate_snapshot_id,
            case_limit=case_limit,
            cold_start=cold_start,
            completed_at=completed_at,
            configuration_hash=configuration_hash,
            environment_hash=environment_hash,
            execution_policy=execution_policy,
            graceful_failure=graceful_failure,
            judge_policy=judge_policy,
            matrix_item_id=matrix_item_id,
            max_concurrency=max_concurrency,
            max_cost_usd=max_cost_usd,
            max_duration_seconds=max_duration_seconds,
            max_tokens=max_tokens,
            plan_execution_id=plan_execution_id,
            plan_id=plan_id,
            priority=priority,
            queue_name=queue_name,
            random_seed=random_seed,
            repetition=repetition,
            retry_limit=retry_limit,
            slice_=slice_,
            started_at=started_at,
            tags=tags,
            waiting_reason=waiting_reason,
            warmup_count=warmup_count,
        )

        run.additional_properties = d
        return run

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
