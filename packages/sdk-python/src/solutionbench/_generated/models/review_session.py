from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.review_session_status import ReviewSessionStatus
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.human_review_config import HumanReviewConfig
    from ..models.review_summary import ReviewSummary


T = TypeVar("T", bound="ReviewSession")


@_attrs_define
class ReviewSession:
    """
    Attributes:
        created_at (datetime.datetime):
        id (str):
        name (str):
        run_id (str):
        status (ReviewSessionStatus):
        summary (ReviewSummary):
        blind (bool | Unset):
        completed_at (datetime.datetime | None | Unset):
        hide_metrics (bool | Unset):
        evaluation_binding_name (str | Unset):
        evaluation_template_id (str | Unset):
        evaluation_template_version (str | Unset):
        review_config (HumanReviewConfig | None | Unset):
    """

    created_at: datetime.datetime
    id: str
    name: str
    run_id: str
    status: ReviewSessionStatus
    summary: ReviewSummary
    blind: bool | Unset = UNSET
    completed_at: datetime.datetime | None | Unset = UNSET
    hide_metrics: bool | Unset = UNSET
    evaluation_binding_name: str | Unset = UNSET
    evaluation_template_id: str | Unset = UNSET
    evaluation_template_version: str | Unset = UNSET
    review_config: HumanReviewConfig | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.human_review_config import HumanReviewConfig  # noqa: PLC0415

        created_at = self.created_at.isoformat()

        id = self.id

        name = self.name

        run_id = self.run_id

        status = self.status.value

        summary = self.summary.to_dict()

        blind = self.blind

        completed_at: None | str | Unset
        if isinstance(self.completed_at, Unset):
            completed_at = UNSET
        elif isinstance(self.completed_at, datetime.datetime):
            completed_at = self.completed_at.isoformat()
        else:
            completed_at = self.completed_at

        hide_metrics = self.hide_metrics

        evaluation_binding_name = self.evaluation_binding_name

        evaluation_template_id = self.evaluation_template_id

        evaluation_template_version = self.evaluation_template_version

        review_config: dict[str, Any] | None | Unset
        if isinstance(self.review_config, Unset):
            review_config = UNSET
        elif isinstance(self.review_config, HumanReviewConfig):
            review_config = self.review_config.to_dict()
        else:
            review_config = self.review_config

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "created_at": created_at,
                "id": id,
                "name": name,
                "run_id": run_id,
                "status": status,
                "summary": summary,
            }
        )
        if blind is not UNSET:
            field_dict["blind"] = blind
        if completed_at is not UNSET:
            field_dict["completed_at"] = completed_at
        if hide_metrics is not UNSET:
            field_dict["hide_metrics"] = hide_metrics
        if evaluation_binding_name is not UNSET:
            field_dict["evaluation_binding_name"] = evaluation_binding_name
        if evaluation_template_id is not UNSET:
            field_dict["evaluation_template_id"] = evaluation_template_id
        if evaluation_template_version is not UNSET:
            field_dict["evaluation_template_version"] = evaluation_template_version
        if review_config is not UNSET:
            field_dict["review_config"] = review_config

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.human_review_config import HumanReviewConfig  # noqa: PLC0415
        from ..models.review_summary import ReviewSummary  # noqa: PLC0415

        d = dict(src_dict)
        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        name = d.pop("name")

        run_id = d.pop("run_id")

        status = ReviewSessionStatus(d.pop("status"))

        summary = ReviewSummary.from_dict(d.pop("summary"))

        blind = d.pop("blind", UNSET)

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

        hide_metrics = d.pop("hide_metrics", UNSET)

        evaluation_binding_name = d.pop("evaluation_binding_name", UNSET)

        evaluation_template_id = d.pop("evaluation_template_id", UNSET)

        evaluation_template_version = d.pop("evaluation_template_version", UNSET)

        def _parse_review_config(data: object) -> HumanReviewConfig | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                review_config_type_1 = HumanReviewConfig.from_dict(data)

                return review_config_type_1
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(HumanReviewConfig | None | Unset, data)

        review_config = _parse_review_config(d.pop("review_config", UNSET))

        review_session = cls(
            created_at=created_at,
            id=id,
            name=name,
            run_id=run_id,
            status=status,
            summary=summary,
            blind=blind,
            completed_at=completed_at,
            hide_metrics=hide_metrics,
            evaluation_binding_name=evaluation_binding_name,
            evaluation_template_id=evaluation_template_id,
            evaluation_template_version=evaluation_template_version,
            review_config=review_config,
        )

        review_session.additional_properties = d
        return review_session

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
