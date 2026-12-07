from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.human_review_config_review_mode import HumanReviewConfigReviewMode
from ..models.human_review_config_visibility import HumanReviewConfigVisibility
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.human_review_config_output_schema import HumanReviewConfigOutputSchema
    from ..models.human_review_config_publish_mapping import HumanReviewConfigPublishMapping


T = TypeVar("T", bound="HumanReviewConfig")


@_attrs_define
class HumanReviewConfig:
    """
    Attributes:
        output_schema (HumanReviewConfigOutputSchema):
        reviewers_per_case (int):
        review_mode (HumanReviewConfigReviewMode):
        visibility (HumanReviewConfigVisibility):
        publish_mapping (HumanReviewConfigPublishMapping | Unset):
        require_adjudication (bool | Unset):
    """

    output_schema: HumanReviewConfigOutputSchema
    reviewers_per_case: int
    review_mode: HumanReviewConfigReviewMode
    visibility: HumanReviewConfigVisibility
    publish_mapping: HumanReviewConfigPublishMapping | Unset = UNSET
    require_adjudication: bool | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        output_schema = self.output_schema.to_dict()

        reviewers_per_case = self.reviewers_per_case

        review_mode = self.review_mode.value

        visibility = self.visibility.value

        publish_mapping: dict[str, Any] | Unset = UNSET
        if not isinstance(self.publish_mapping, Unset):
            publish_mapping = self.publish_mapping.to_dict()

        require_adjudication = self.require_adjudication

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "output_schema": output_schema,
                "reviewers_per_case": reviewers_per_case,
                "review_mode": review_mode,
                "visibility": visibility,
            }
        )
        if publish_mapping is not UNSET:
            field_dict["publish_mapping"] = publish_mapping
        if require_adjudication is not UNSET:
            field_dict["require_adjudication"] = require_adjudication

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.human_review_config_output_schema import HumanReviewConfigOutputSchema  # noqa: PLC0415
        from ..models.human_review_config_publish_mapping import HumanReviewConfigPublishMapping  # noqa: PLC0415

        d = dict(src_dict)
        output_schema = HumanReviewConfigOutputSchema.from_dict(d.pop("output_schema"))

        reviewers_per_case = d.pop("reviewers_per_case")

        review_mode = HumanReviewConfigReviewMode(d.pop("review_mode"))

        visibility = HumanReviewConfigVisibility(d.pop("visibility"))

        _publish_mapping = d.pop("publish_mapping", UNSET)
        publish_mapping: HumanReviewConfigPublishMapping | Unset
        if isinstance(_publish_mapping, Unset):
            publish_mapping = UNSET
        else:
            publish_mapping = HumanReviewConfigPublishMapping.from_dict(_publish_mapping)

        require_adjudication = d.pop("require_adjudication", UNSET)

        human_review_config = cls(
            output_schema=output_schema,
            reviewers_per_case=reviewers_per_case,
            review_mode=review_mode,
            visibility=visibility,
            publish_mapping=publish_mapping,
            require_adjudication=require_adjudication,
        )

        return human_review_config
