from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define

from ..types import UNSET, Unset

T = TypeVar("T", bound="MetricConfigOcr")


@_attrs_define
class MetricConfigOcr:
    """
    Attributes:
        box_iou_threshold (float | Unset):
    """

    box_iou_threshold: float | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        box_iou_threshold = self.box_iou_threshold

        field_dict: dict[str, Any] = {}

        field_dict.update({})
        if box_iou_threshold is not UNSET:
            field_dict["box_iou_threshold"] = box_iou_threshold

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        box_iou_threshold = d.pop("box_iou_threshold", UNSET)

        metric_config_ocr = cls(
            box_iou_threshold=box_iou_threshold,
        )

        return metric_config_ocr
