from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.task_asset_schema import TaskAssetSchema
    from ..models.task_input_schema import TaskInputSchema
    from ..models.task_metric_config import TaskMetricConfig
    from ..models.task_output_schema import TaskOutputSchema
    from ..models.task_reference_schema import TaskReferenceSchema


T = TypeVar("T", bound="Task")


@_attrs_define
class Task:
    """
    Attributes:
        id (str):
        name (str):
        version (str):
        kind (str):
        labels (list[str]):
        input_schema (TaskInputSchema):
        output_schema (TaskOutputSchema):
        created_at (datetime.datetime):
        schema_version (int):
        reference_schema (TaskReferenceSchema | Unset):
        asset_schema (TaskAssetSchema | Unset):
        metric_config (TaskMetricConfig | Unset):
        legacy_metric_config (bool | Unset):
    """

    id: str
    name: str
    version: str
    kind: str
    labels: list[str]
    input_schema: TaskInputSchema
    output_schema: TaskOutputSchema
    created_at: datetime.datetime
    schema_version: int
    reference_schema: TaskReferenceSchema | Unset = UNSET
    asset_schema: TaskAssetSchema | Unset = UNSET
    metric_config: TaskMetricConfig | Unset = UNSET
    legacy_metric_config: bool | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        id = self.id

        name = self.name

        version = self.version

        kind = self.kind

        labels = self.labels

        input_schema = self.input_schema.to_dict()

        output_schema = self.output_schema.to_dict()

        created_at = self.created_at.isoformat()

        schema_version = self.schema_version

        reference_schema: dict[str, Any] | Unset = UNSET
        if not isinstance(self.reference_schema, Unset):
            reference_schema = self.reference_schema.to_dict()

        asset_schema: dict[str, Any] | Unset = UNSET
        if not isinstance(self.asset_schema, Unset):
            asset_schema = self.asset_schema.to_dict()

        metric_config: dict[str, Any] | Unset = UNSET
        if not isinstance(self.metric_config, Unset):
            metric_config = self.metric_config.to_dict()

        legacy_metric_config = self.legacy_metric_config

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "name": name,
                "version": version,
                "kind": kind,
                "labels": labels,
                "input_schema": input_schema,
                "output_schema": output_schema,
                "created_at": created_at,
                "schema_version": schema_version,
            }
        )
        if reference_schema is not UNSET:
            field_dict["reference_schema"] = reference_schema
        if asset_schema is not UNSET:
            field_dict["asset_schema"] = asset_schema
        if metric_config is not UNSET:
            field_dict["metric_config"] = metric_config
        if legacy_metric_config is not UNSET:
            field_dict["legacy_metric_config"] = legacy_metric_config

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.task_asset_schema import TaskAssetSchema  # noqa: PLC0415
        from ..models.task_input_schema import TaskInputSchema  # noqa: PLC0415
        from ..models.task_metric_config import TaskMetricConfig  # noqa: PLC0415
        from ..models.task_output_schema import TaskOutputSchema  # noqa: PLC0415
        from ..models.task_reference_schema import TaskReferenceSchema  # noqa: PLC0415

        d = dict(src_dict)
        id = d.pop("id")

        name = d.pop("name")

        version = d.pop("version")

        kind = d.pop("kind")

        labels = cast(list[str], d.pop("labels"))

        input_schema = TaskInputSchema.from_dict(d.pop("input_schema"))

        output_schema = TaskOutputSchema.from_dict(d.pop("output_schema"))

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        schema_version = d.pop("schema_version")

        _reference_schema = d.pop("reference_schema", UNSET)
        reference_schema: TaskReferenceSchema | Unset
        if isinstance(_reference_schema, Unset):
            reference_schema = UNSET
        else:
            reference_schema = TaskReferenceSchema.from_dict(_reference_schema)

        _asset_schema = d.pop("asset_schema", UNSET)
        asset_schema: TaskAssetSchema | Unset
        if isinstance(_asset_schema, Unset):
            asset_schema = UNSET
        else:
            asset_schema = TaskAssetSchema.from_dict(_asset_schema)

        _metric_config = d.pop("metric_config", UNSET)
        metric_config: TaskMetricConfig | Unset
        if isinstance(_metric_config, Unset):
            metric_config = UNSET
        else:
            metric_config = TaskMetricConfig.from_dict(_metric_config)

        legacy_metric_config = d.pop("legacy_metric_config", UNSET)

        task = cls(
            id=id,
            name=name,
            version=version,
            kind=kind,
            labels=labels,
            input_schema=input_schema,
            output_schema=output_schema,
            created_at=created_at,
            schema_version=schema_version,
            reference_schema=reference_schema,
            asset_schema=asset_schema,
            metric_config=metric_config,
            legacy_metric_config=legacy_metric_config,
        )

        task.additional_properties = d
        return task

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
