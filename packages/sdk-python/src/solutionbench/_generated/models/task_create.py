from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define

from ..models.task_create_task_kind import TaskCreateTaskKind
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.task_create_asset_schema import TaskCreateAssetSchema
    from ..models.task_create_input_schema import TaskCreateInputSchema
    from ..models.task_create_output_schema import TaskCreateOutputSchema
    from ..models.task_create_reference_schema import TaskCreateReferenceSchema


T = TypeVar("T", bound="TaskCreate")


@_attrs_define
class TaskCreate:
    """
    Attributes:
        input_schema (TaskCreateInputSchema):
        name (str):
        output_schema (TaskCreateOutputSchema):
        task_kind (TaskCreateTaskKind):
        version (str):
        asset_schema (TaskCreateAssetSchema | Unset):
        id (str | Unset):
        labels (list[str] | Unset):
        reference_schema (TaskCreateReferenceSchema | Unset):
    """

    input_schema: TaskCreateInputSchema
    name: str
    output_schema: TaskCreateOutputSchema
    task_kind: TaskCreateTaskKind
    version: str
    asset_schema: TaskCreateAssetSchema | Unset = UNSET
    id: str | Unset = UNSET
    labels: list[str] | Unset = UNSET
    reference_schema: TaskCreateReferenceSchema | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        input_schema = self.input_schema.to_dict()

        name = self.name

        output_schema = self.output_schema.to_dict()

        task_kind = self.task_kind.value

        version = self.version

        asset_schema: dict[str, Any] | Unset = UNSET
        if not isinstance(self.asset_schema, Unset):
            asset_schema = self.asset_schema.to_dict()

        id = self.id

        labels: list[str] | Unset = UNSET
        if not isinstance(self.labels, Unset):
            labels = self.labels

        reference_schema: dict[str, Any] | Unset = UNSET
        if not isinstance(self.reference_schema, Unset):
            reference_schema = self.reference_schema.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "input_schema": input_schema,
                "name": name,
                "output_schema": output_schema,
                "task_kind": task_kind,
                "version": version,
            }
        )
        if asset_schema is not UNSET:
            field_dict["asset_schema"] = asset_schema
        if id is not UNSET:
            field_dict["id"] = id
        if labels is not UNSET:
            field_dict["labels"] = labels
        if reference_schema is not UNSET:
            field_dict["reference_schema"] = reference_schema

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.task_create_asset_schema import TaskCreateAssetSchema  # noqa: PLC0415
        from ..models.task_create_input_schema import TaskCreateInputSchema  # noqa: PLC0415
        from ..models.task_create_output_schema import TaskCreateOutputSchema  # noqa: PLC0415
        from ..models.task_create_reference_schema import TaskCreateReferenceSchema  # noqa: PLC0415

        d = dict(src_dict)
        input_schema = TaskCreateInputSchema.from_dict(d.pop("input_schema"))

        name = d.pop("name")

        output_schema = TaskCreateOutputSchema.from_dict(d.pop("output_schema"))

        task_kind = TaskCreateTaskKind(d.pop("task_kind"))

        version = d.pop("version")

        _asset_schema = d.pop("asset_schema", UNSET)
        asset_schema: TaskCreateAssetSchema | Unset
        if isinstance(_asset_schema, Unset):
            asset_schema = UNSET
        else:
            asset_schema = TaskCreateAssetSchema.from_dict(_asset_schema)

        id = d.pop("id", UNSET)

        labels = cast(list[str], d.pop("labels", UNSET))

        _reference_schema = d.pop("reference_schema", UNSET)
        reference_schema: TaskCreateReferenceSchema | Unset
        if isinstance(_reference_schema, Unset):
            reference_schema = UNSET
        else:
            reference_schema = TaskCreateReferenceSchema.from_dict(_reference_schema)

        task_create = cls(
            input_schema=input_schema,
            name=name,
            output_schema=output_schema,
            task_kind=task_kind,
            version=version,
            asset_schema=asset_schema,
            id=id,
            labels=labels,
            reference_schema=reference_schema,
        )

        return task_create
