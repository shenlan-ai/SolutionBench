from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_policy import DecisionPolicy
    from ..models.evaluation_binding import EvaluationBinding
    from ..models.execution_policy import ExecutionPolicy
    from ..models.plan_snapshot import PlanSnapshot
    from ..models.slice_selector import SliceSelector
    from ..models.solution_revision_ref import SolutionRevisionRef


T = TypeVar("T", bound="BenchmarkPlan")


@_attrs_define
class BenchmarkPlan:
    """
    Attributes:
        dataset_version_id (str):
        evaluation_bindings (list[EvaluationBinding]):
        execution_policy (ExecutionPolicy):
        name (str):
        plan_snapshot (PlanSnapshot):
        repetitions (int):
        solution_revisions (list[SolutionRevisionRef]):
        task_id (str):
        task_version (str):
        legacy_public_model (bool | Unset):
        configuration_hash (str | Unset):
        created_at (datetime.datetime | Unset):
        decision_policy (DecisionPolicy | Unset):
        id (str | Unset):
        random_seed (int | Unset):
        slices (list[SliceSelector] | Unset):
        version (str | Unset):
    """

    dataset_version_id: str
    evaluation_bindings: list[EvaluationBinding]
    execution_policy: ExecutionPolicy
    name: str
    plan_snapshot: PlanSnapshot
    repetitions: int
    solution_revisions: list[SolutionRevisionRef]
    task_id: str
    task_version: str
    legacy_public_model: bool | Unset = UNSET
    configuration_hash: str | Unset = UNSET
    created_at: datetime.datetime | Unset = UNSET
    decision_policy: DecisionPolicy | Unset = UNSET
    id: str | Unset = UNSET
    random_seed: int | Unset = UNSET
    slices: list[SliceSelector] | Unset = UNSET
    version: str | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        dataset_version_id = self.dataset_version_id

        evaluation_bindings = []
        for evaluation_bindings_item_data in self.evaluation_bindings:
            evaluation_bindings_item = evaluation_bindings_item_data.to_dict()
            evaluation_bindings.append(evaluation_bindings_item)

        execution_policy = self.execution_policy.to_dict()

        name = self.name

        plan_snapshot = self.plan_snapshot.to_dict()

        repetitions = self.repetitions

        solution_revisions = []
        for solution_revisions_item_data in self.solution_revisions:
            solution_revisions_item = solution_revisions_item_data.to_dict()
            solution_revisions.append(solution_revisions_item)

        task_id = self.task_id

        task_version = self.task_version

        legacy_public_model = self.legacy_public_model

        configuration_hash = self.configuration_hash

        created_at: str | Unset = UNSET
        if not isinstance(self.created_at, Unset):
            created_at = self.created_at.isoformat()

        decision_policy: dict[str, Any] | Unset = UNSET
        if not isinstance(self.decision_policy, Unset):
            decision_policy = self.decision_policy.to_dict()

        id = self.id

        random_seed = self.random_seed

        slices: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.slices, Unset):
            slices = []
            for slices_item_data in self.slices:
                slices_item = slices_item_data.to_dict()
                slices.append(slices_item)

        version = self.version

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "dataset_version_id": dataset_version_id,
                "evaluation_bindings": evaluation_bindings,
                "execution_policy": execution_policy,
                "name": name,
                "plan_snapshot": plan_snapshot,
                "repetitions": repetitions,
                "solution_revisions": solution_revisions,
                "task_id": task_id,
                "task_version": task_version,
            }
        )
        if legacy_public_model is not UNSET:
            field_dict["legacy_public_model"] = legacy_public_model
        if configuration_hash is not UNSET:
            field_dict["configuration_hash"] = configuration_hash
        if created_at is not UNSET:
            field_dict["created_at"] = created_at
        if decision_policy is not UNSET:
            field_dict["decision_policy"] = decision_policy
        if id is not UNSET:
            field_dict["id"] = id
        if random_seed is not UNSET:
            field_dict["random_seed"] = random_seed
        if slices is not UNSET:
            field_dict["slices"] = slices
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_policy import DecisionPolicy  # noqa: PLC0415
        from ..models.evaluation_binding import EvaluationBinding  # noqa: PLC0415
        from ..models.execution_policy import ExecutionPolicy  # noqa: PLC0415
        from ..models.plan_snapshot import PlanSnapshot  # noqa: PLC0415
        from ..models.slice_selector import SliceSelector  # noqa: PLC0415
        from ..models.solution_revision_ref import SolutionRevisionRef  # noqa: PLC0415

        d = dict(src_dict)
        dataset_version_id = d.pop("dataset_version_id")

        evaluation_bindings = []
        _evaluation_bindings = d.pop("evaluation_bindings")
        for evaluation_bindings_item_data in _evaluation_bindings:
            evaluation_bindings_item = EvaluationBinding.from_dict(evaluation_bindings_item_data)

            evaluation_bindings.append(evaluation_bindings_item)

        execution_policy = ExecutionPolicy.from_dict(d.pop("execution_policy"))

        name = d.pop("name")

        plan_snapshot = PlanSnapshot.from_dict(d.pop("plan_snapshot"))

        repetitions = d.pop("repetitions")

        solution_revisions = []
        _solution_revisions = d.pop("solution_revisions")
        for solution_revisions_item_data in _solution_revisions:
            solution_revisions_item = SolutionRevisionRef.from_dict(solution_revisions_item_data)

            solution_revisions.append(solution_revisions_item)

        task_id = d.pop("task_id")

        task_version = d.pop("task_version")

        legacy_public_model = d.pop("legacy_public_model", UNSET)

        configuration_hash = d.pop("configuration_hash", UNSET)

        _created_at = d.pop("created_at", UNSET)
        created_at: datetime.datetime | Unset
        if isinstance(_created_at, Unset):
            created_at = UNSET
        else:
            created_at = datetime.datetime.fromisoformat(_created_at)

        _decision_policy = d.pop("decision_policy", UNSET)
        decision_policy: DecisionPolicy | Unset
        if isinstance(_decision_policy, Unset):
            decision_policy = UNSET
        else:
            decision_policy = DecisionPolicy.from_dict(_decision_policy)

        id = d.pop("id", UNSET)

        random_seed = d.pop("random_seed", UNSET)

        _slices = d.pop("slices", UNSET)
        slices: list[SliceSelector] | Unset = UNSET
        if _slices is not UNSET:
            slices = []
            for slices_item_data in _slices:
                slices_item = SliceSelector.from_dict(slices_item_data)

                slices.append(slices_item)

        version = d.pop("version", UNSET)

        benchmark_plan = cls(
            dataset_version_id=dataset_version_id,
            evaluation_bindings=evaluation_bindings,
            execution_policy=execution_policy,
            name=name,
            plan_snapshot=plan_snapshot,
            repetitions=repetitions,
            solution_revisions=solution_revisions,
            task_id=task_id,
            task_version=task_version,
            legacy_public_model=legacy_public_model,
            configuration_hash=configuration_hash,
            created_at=created_at,
            decision_policy=decision_policy,
            id=id,
            random_seed=random_seed,
            slices=slices,
            version=version,
        )

        return benchmark_plan
