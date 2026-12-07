from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_policy import DecisionPolicy
    from ..models.evaluation_binding import EvaluationBinding
    from ..models.execution_policy import ExecutionPolicy
    from ..models.slice_selector import SliceSelector
    from ..models.solution_revision_ref import SolutionRevisionRef


T = TypeVar("T", bound="BenchmarkPlanCreate")


@_attrs_define
class BenchmarkPlanCreate:
    """
    Attributes:
        name (str):
        task_id (str):
        dataset_version_id (str):
        solution_revisions (list[SolutionRevisionRef]):
        evaluation_bindings (list[EvaluationBinding]):
        id (str | Unset):
        version (str | Unset):
        task_version (str | Unset):
        repetitions (int | Unset):  Default: 1.
        random_seed (int | Unset):
        slices (list[SliceSelector] | Unset):
        execution_policy (ExecutionPolicy | Unset):
        decision_policy (DecisionPolicy | Unset):
    """

    name: str
    task_id: str
    dataset_version_id: str
    solution_revisions: list[SolutionRevisionRef]
    evaluation_bindings: list[EvaluationBinding]
    id: str | Unset = UNSET
    version: str | Unset = UNSET
    task_version: str | Unset = UNSET
    repetitions: int | Unset = 1
    random_seed: int | Unset = UNSET
    slices: list[SliceSelector] | Unset = UNSET
    execution_policy: ExecutionPolicy | Unset = UNSET
    decision_policy: DecisionPolicy | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        task_id = self.task_id

        dataset_version_id = self.dataset_version_id

        solution_revisions = []
        for solution_revisions_item_data in self.solution_revisions:
            solution_revisions_item = solution_revisions_item_data.to_dict()
            solution_revisions.append(solution_revisions_item)

        evaluation_bindings = []
        for evaluation_bindings_item_data in self.evaluation_bindings:
            evaluation_bindings_item = evaluation_bindings_item_data.to_dict()
            evaluation_bindings.append(evaluation_bindings_item)

        id = self.id

        version = self.version

        task_version = self.task_version

        repetitions = self.repetitions

        random_seed = self.random_seed

        slices: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.slices, Unset):
            slices = []
            for slices_item_data in self.slices:
                slices_item = slices_item_data.to_dict()
                slices.append(slices_item)

        execution_policy: dict[str, Any] | Unset = UNSET
        if not isinstance(self.execution_policy, Unset):
            execution_policy = self.execution_policy.to_dict()

        decision_policy: dict[str, Any] | Unset = UNSET
        if not isinstance(self.decision_policy, Unset):
            decision_policy = self.decision_policy.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "name": name,
                "task_id": task_id,
                "dataset_version_id": dataset_version_id,
                "solution_revisions": solution_revisions,
                "evaluation_bindings": evaluation_bindings,
            }
        )
        if id is not UNSET:
            field_dict["id"] = id
        if version is not UNSET:
            field_dict["version"] = version
        if task_version is not UNSET:
            field_dict["task_version"] = task_version
        if repetitions is not UNSET:
            field_dict["repetitions"] = repetitions
        if random_seed is not UNSET:
            field_dict["random_seed"] = random_seed
        if slices is not UNSET:
            field_dict["slices"] = slices
        if execution_policy is not UNSET:
            field_dict["execution_policy"] = execution_policy
        if decision_policy is not UNSET:
            field_dict["decision_policy"] = decision_policy

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_policy import DecisionPolicy  # noqa: PLC0415
        from ..models.evaluation_binding import EvaluationBinding  # noqa: PLC0415
        from ..models.execution_policy import ExecutionPolicy  # noqa: PLC0415
        from ..models.slice_selector import SliceSelector  # noqa: PLC0415
        from ..models.solution_revision_ref import SolutionRevisionRef  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        task_id = d.pop("task_id")

        dataset_version_id = d.pop("dataset_version_id")

        solution_revisions = []
        _solution_revisions = d.pop("solution_revisions")
        for solution_revisions_item_data in _solution_revisions:
            solution_revisions_item = SolutionRevisionRef.from_dict(solution_revisions_item_data)

            solution_revisions.append(solution_revisions_item)

        evaluation_bindings = []
        _evaluation_bindings = d.pop("evaluation_bindings")
        for evaluation_bindings_item_data in _evaluation_bindings:
            evaluation_bindings_item = EvaluationBinding.from_dict(evaluation_bindings_item_data)

            evaluation_bindings.append(evaluation_bindings_item)

        id = d.pop("id", UNSET)

        version = d.pop("version", UNSET)

        task_version = d.pop("task_version", UNSET)

        repetitions = d.pop("repetitions", UNSET)

        random_seed = d.pop("random_seed", UNSET)

        _slices = d.pop("slices", UNSET)
        slices: list[SliceSelector] | Unset = UNSET
        if _slices is not UNSET:
            slices = []
            for slices_item_data in _slices:
                slices_item = SliceSelector.from_dict(slices_item_data)

                slices.append(slices_item)

        _execution_policy = d.pop("execution_policy", UNSET)
        execution_policy: ExecutionPolicy | Unset
        if isinstance(_execution_policy, Unset):
            execution_policy = UNSET
        else:
            execution_policy = ExecutionPolicy.from_dict(_execution_policy)

        _decision_policy = d.pop("decision_policy", UNSET)
        decision_policy: DecisionPolicy | Unset
        if isinstance(_decision_policy, Unset):
            decision_policy = UNSET
        else:
            decision_policy = DecisionPolicy.from_dict(_decision_policy)

        benchmark_plan_create = cls(
            name=name,
            task_id=task_id,
            dataset_version_id=dataset_version_id,
            solution_revisions=solution_revisions,
            evaluation_bindings=evaluation_bindings,
            id=id,
            version=version,
            task_version=task_version,
            repetitions=repetitions,
            random_seed=random_seed,
            slices=slices,
            execution_policy=execution_policy,
            decision_policy=decision_policy,
        )

        return benchmark_plan_create
