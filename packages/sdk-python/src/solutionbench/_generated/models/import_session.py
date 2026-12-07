from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.import_session_format import ImportSessionFormat
from ..models.import_session_status import ImportSessionStatus
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.dataset_schema import DatasetSchema
    from ..models.import_session_errors_item import ImportSessionErrorsItem
    from ..models.import_session_preview_item import ImportSessionPreviewItem


T = TypeVar("T", bound="ImportSession")


@_attrs_define
class ImportSession:
    """
    Attributes:
        artifact_id (str):
        case_count (int):
        created_at (datetime.datetime):
        dataset_id (str):
        errors (list[ImportSessionErrorsItem]):
        filename (str):
        format_ (ImportSessionFormat):
        id (str):
        preview (list[ImportSessionPreviewItem]):
        schema (DatasetSchema):
        status (ImportSessionStatus):
        confirmed_at (datetime.datetime | None | Unset):
    """

    artifact_id: str
    case_count: int
    created_at: datetime.datetime
    dataset_id: str
    errors: list[ImportSessionErrorsItem]
    filename: str
    format_: ImportSessionFormat
    id: str
    preview: list[ImportSessionPreviewItem]
    schema: DatasetSchema
    status: ImportSessionStatus
    confirmed_at: datetime.datetime | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        artifact_id = self.artifact_id

        case_count = self.case_count

        created_at = self.created_at.isoformat()

        dataset_id = self.dataset_id

        errors = []
        for errors_item_data in self.errors:
            errors_item = errors_item_data.to_dict()
            errors.append(errors_item)

        filename = self.filename

        format_ = self.format_.value

        id = self.id

        preview = []
        for preview_item_data in self.preview:
            preview_item = preview_item_data.to_dict()
            preview.append(preview_item)

        schema = self.schema.to_dict()

        status = self.status.value

        confirmed_at: None | str | Unset
        if isinstance(self.confirmed_at, Unset):
            confirmed_at = UNSET
        elif isinstance(self.confirmed_at, datetime.datetime):
            confirmed_at = self.confirmed_at.isoformat()
        else:
            confirmed_at = self.confirmed_at

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "artifact_id": artifact_id,
                "case_count": case_count,
                "created_at": created_at,
                "dataset_id": dataset_id,
                "errors": errors,
                "filename": filename,
                "format": format_,
                "id": id,
                "preview": preview,
                "schema": schema,
                "status": status,
            }
        )
        if confirmed_at is not UNSET:
            field_dict["confirmed_at"] = confirmed_at

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.dataset_schema import DatasetSchema  # noqa: PLC0415
        from ..models.import_session_errors_item import ImportSessionErrorsItem  # noqa: PLC0415
        from ..models.import_session_preview_item import ImportSessionPreviewItem  # noqa: PLC0415

        d = dict(src_dict)
        artifact_id = d.pop("artifact_id")

        case_count = d.pop("case_count")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        dataset_id = d.pop("dataset_id")

        errors = []
        _errors = d.pop("errors")
        for errors_item_data in _errors:
            errors_item = ImportSessionErrorsItem.from_dict(errors_item_data)

            errors.append(errors_item)

        filename = d.pop("filename")

        format_ = ImportSessionFormat(d.pop("format"))

        id = d.pop("id")

        preview = []
        _preview = d.pop("preview")
        for preview_item_data in _preview:
            preview_item = ImportSessionPreviewItem.from_dict(preview_item_data)

            preview.append(preview_item)

        schema = DatasetSchema.from_dict(d.pop("schema"))

        status = ImportSessionStatus(d.pop("status"))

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

        import_session = cls(
            artifact_id=artifact_id,
            case_count=case_count,
            created_at=created_at,
            dataset_id=dataset_id,
            errors=errors,
            filename=filename,
            format_=format_,
            id=id,
            preview=preview,
            schema=schema,
            status=status,
            confirmed_at=confirmed_at,
        )

        import_session.additional_properties = d
        return import_session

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
