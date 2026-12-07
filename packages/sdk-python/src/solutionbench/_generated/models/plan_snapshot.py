from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.execution_policy import ExecutionPolicy
    from ..models.plan_snapshot_task import PlanSnapshotTask
    from ..models.resolved_evaluation_binding import ResolvedEvaluationBinding
    from ..models.slice_selector import SliceSelector
    from ..models.solution_revision_ref import SolutionRevisionRef


T = TypeVar("T", bound="PlanSnapshot")


@_attrs_define
class PlanSnapshot:
    """
    Attributes:
        configuration_hash (str):
        dataset_version_id (str):
        evaluations (list[ResolvedEvaluationBinding]):
        execution_parameters (ExecutionPolicy):
        repetitions (int):
        solutions (list[SolutionRevisionRef]):
        task (PlanSnapshotTask):
        version (str):
        random_seed (int | Unset):
        slices (list[SliceSelector] | Unset):
    """

    configuration_hash: str
    dataset_version_id: str
    evaluations: list[ResolvedEvaluationBinding]
    execution_parameters: ExecutionPolicy
    repetitions: int
    solutions: list[SolutionRevisionRef]
    task: PlanSnapshotTask
    version: str
    random_seed: int | Unset = UNSET
    slices: list[SliceSelector] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        configuration_hash = self.configuration_hash

        dataset_version_id = self.dataset_version_id

        evaluations = []
        for evaluations_item_data in self.evaluations:
            evaluations_item = evaluations_item_data.to_dict()
            evaluations.append(evaluations_item)

        execution_parameters = self.execution_parameters.to_dict()

        repetitions = self.repetitions

        solutions = []
        for solutions_item_data in self.solutions:
            solutions_item = solutions_item_data.to_dict()
            solutions.append(solutions_item)

        task = self.task.to_dict()

        version = self.version

        random_seed = self.random_seed

        slices: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.slices, Unset):
            slices = []
            for slices_item_data in self.slices:
                slices_item = slices_item_data.to_dict()
                slices.append(slices_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "configuration_hash": configuration_hash,
                "dataset_version_id": dataset_version_id,
                "evaluations": evaluations,
                "execution_parameters": execution_parameters,
                "repetitions": repetitions,
                "solutions": solutions,
                "task": task,
                "version": version,
            }
        )
        if random_seed is not UNSET:
            field_dict["random_seed"] = random_seed
        if slices is not UNSET:
            field_dict["slices"] = slices

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.execution_policy import ExecutionPolicy  # noqa: PLC0415
        from ..models.plan_snapshot_task import PlanSnapshotTask  # noqa: PLC0415
        from ..models.resolved_evaluation_binding import ResolvedEvaluationBinding  # noqa: PLC0415
        from ..models.slice_selector import SliceSelector  # noqa: PLC0415
        from ..models.solution_revision_ref import SolutionRevisionRef  # noqa: PLC0415

        d = dict(src_dict)
        configuration_hash = d.pop("configuration_hash")

        dataset_version_id = d.pop("dataset_version_id")

        evaluations = []
        _evaluations = d.pop("evaluations")
        for evaluations_item_data in _evaluations:
            evaluations_item = ResolvedEvaluationBinding.from_dict(evaluations_item_data)

            evaluations.append(evaluations_item)

        execution_parameters = ExecutionPolicy.from_dict(d.pop("execution_parameters"))

        repetitions = d.pop("repetitions")

        solutions = []
        _solutions = d.pop("solutions")
        for solutions_item_data in _solutions:
            solutions_item = SolutionRevisionRef.from_dict(solutions_item_data)

            solutions.append(solutions_item)

        task = PlanSnapshotTask.from_dict(d.pop("task"))

        version = d.pop("version")

        random_seed = d.pop("random_seed", UNSET)

        _slices = d.pop("slices", UNSET)
        slices: list[SliceSelector] | Unset = UNSET
        if _slices is not UNSET:
            slices = []
            for slices_item_data in _slices:
                slices_item = SliceSelector.from_dict(slices_item_data)

                slices.append(slices_item)

        plan_snapshot = cls(
            configuration_hash=configuration_hash,
            dataset_version_id=dataset_version_id,
            evaluations=evaluations,
            execution_parameters=execution_parameters,
            repetitions=repetitions,
            solutions=solutions,
            task=task,
            version=version,
            random_seed=random_seed,
            slices=slices,
        )

        plan_snapshot.additional_properties = d
        return plan_snapshot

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
