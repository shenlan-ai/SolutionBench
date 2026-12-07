from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define

T = TypeVar("T", bound="DatasetLineage")


@_attrs_define
class DatasetLineage:
    """
    Attributes:
        created_at (datetime.datetime):
        evaluation_template_id (str):
        evaluation_template_version (str):
        mapping_hash (str):
        review_session_id (str):
        source_dataset_version_id (str):
        source_run_id (str):
    """

    created_at: datetime.datetime
    evaluation_template_id: str
    evaluation_template_version: str
    mapping_hash: str
    review_session_id: str
    source_dataset_version_id: str
    source_run_id: str

    def to_dict(self) -> dict[str, Any]:
        created_at = self.created_at.isoformat()

        evaluation_template_id = self.evaluation_template_id

        evaluation_template_version = self.evaluation_template_version

        mapping_hash = self.mapping_hash

        review_session_id = self.review_session_id

        source_dataset_version_id = self.source_dataset_version_id

        source_run_id = self.source_run_id

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "created_at": created_at,
                "evaluation_template_id": evaluation_template_id,
                "evaluation_template_version": evaluation_template_version,
                "mapping_hash": mapping_hash,
                "review_session_id": review_session_id,
                "source_dataset_version_id": source_dataset_version_id,
                "source_run_id": source_run_id,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        evaluation_template_id = d.pop("evaluation_template_id")

        evaluation_template_version = d.pop("evaluation_template_version")

        mapping_hash = d.pop("mapping_hash")

        review_session_id = d.pop("review_session_id")

        source_dataset_version_id = d.pop("source_dataset_version_id")

        source_run_id = d.pop("source_run_id")

        dataset_lineage = cls(
            created_at=created_at,
            evaluation_template_id=evaluation_template_id,
            evaluation_template_version=evaluation_template_version,
            mapping_hash=mapping_hash,
            review_session_id=review_session_id,
            source_dataset_version_id=source_dataset_version_id,
            source_run_id=source_run_id,
        )

        return dataset_lineage
