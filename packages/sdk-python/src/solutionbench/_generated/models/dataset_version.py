from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.dataset_version_status import DatasetVersionStatus
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.data_card import DataCard
    from ..models.dataset_lineage import DatasetLineage
    from ..models.dataset_schema import DatasetSchema
    from ..models.dataset_version_source_manifest import DatasetVersionSourceManifest


T = TypeVar("T", bound="DatasetVersion")


@_attrs_define
class DatasetVersion:
    """
    Attributes:
        case_count (int):
        content_hash (str):
        created_at (datetime.datetime):
        dataset_id (str):
        id (str):
        import_session_id (str):
        schema (DatasetSchema):
        source_manifest (DatasetVersionSourceManifest):
        status (DatasetVersionStatus):
        version (int):
        confirmed_at (datetime.datetime | None | Unset):
        data_card (DataCard | Unset):
        lineage (DatasetLineage | None | Unset):
    """

    case_count: int
    content_hash: str
    created_at: datetime.datetime
    dataset_id: str
    id: str
    import_session_id: str
    schema: DatasetSchema
    source_manifest: DatasetVersionSourceManifest
    status: DatasetVersionStatus
    version: int
    confirmed_at: datetime.datetime | None | Unset = UNSET
    data_card: DataCard | Unset = UNSET
    lineage: DatasetLineage | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.dataset_lineage import DatasetLineage  # noqa: PLC0415

        case_count = self.case_count

        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        dataset_id = self.dataset_id

        id = self.id

        import_session_id = self.import_session_id

        schema = self.schema.to_dict()

        source_manifest = self.source_manifest.to_dict()

        status = self.status.value

        version = self.version

        confirmed_at: None | str | Unset
        if isinstance(self.confirmed_at, Unset):
            confirmed_at = UNSET
        elif isinstance(self.confirmed_at, datetime.datetime):
            confirmed_at = self.confirmed_at.isoformat()
        else:
            confirmed_at = self.confirmed_at

        data_card: dict[str, Any] | Unset = UNSET
        if not isinstance(self.data_card, Unset):
            data_card = self.data_card.to_dict()

        lineage: dict[str, Any] | None | Unset
        if isinstance(self.lineage, Unset):
            lineage = UNSET
        elif isinstance(self.lineage, DatasetLineage):
            lineage = self.lineage.to_dict()
        else:
            lineage = self.lineage

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "case_count": case_count,
                "content_hash": content_hash,
                "created_at": created_at,
                "dataset_id": dataset_id,
                "id": id,
                "import_session_id": import_session_id,
                "schema": schema,
                "source_manifest": source_manifest,
                "status": status,
                "version": version,
            }
        )
        if confirmed_at is not UNSET:
            field_dict["confirmed_at"] = confirmed_at
        if data_card is not UNSET:
            field_dict["data_card"] = data_card
        if lineage is not UNSET:
            field_dict["lineage"] = lineage

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.data_card import DataCard  # noqa: PLC0415
        from ..models.dataset_lineage import DatasetLineage  # noqa: PLC0415
        from ..models.dataset_schema import DatasetSchema  # noqa: PLC0415
        from ..models.dataset_version_source_manifest import DatasetVersionSourceManifest  # noqa: PLC0415

        d = dict(src_dict)
        case_count = d.pop("case_count")

        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        dataset_id = d.pop("dataset_id")

        id = d.pop("id")

        import_session_id = d.pop("import_session_id")

        schema = DatasetSchema.from_dict(d.pop("schema"))

        source_manifest = DatasetVersionSourceManifest.from_dict(d.pop("source_manifest"))

        status = DatasetVersionStatus(d.pop("status"))

        version = d.pop("version")

        def _parse_confirmed_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                confirmed_at_type_0 = datetime.datetime.fromisoformat(data)

                return confirmed_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        confirmed_at = _parse_confirmed_at(d.pop("confirmed_at", UNSET))

        _data_card = d.pop("data_card", UNSET)
        data_card: DataCard | Unset
        if isinstance(_data_card, Unset):
            data_card = UNSET
        else:
            data_card = DataCard.from_dict(_data_card)

        def _parse_lineage(data: object) -> DatasetLineage | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                lineage_type_1 = DatasetLineage.from_dict(data)

                return lineage_type_1
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(DatasetLineage | None | Unset, data)

        lineage = _parse_lineage(d.pop("lineage", UNSET))

        dataset_version = cls(
            case_count=case_count,
            content_hash=content_hash,
            created_at=created_at,
            dataset_id=dataset_id,
            id=id,
            import_session_id=import_session_id,
            schema=schema,
            source_manifest=source_manifest,
            status=status,
            version=version,
            confirmed_at=confirmed_at,
            data_card=data_card,
            lineage=lineage,
        )

        dataset_version.additional_properties = d
        return dataset_version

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
