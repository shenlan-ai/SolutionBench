from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define

from ..types import UNSET, Unset

T = TypeVar("T", bound="MetricConfigTts")


@_attrs_define
class MetricConfigTts:
    """
    Attributes:
        clipping_amplitude (float | Unset):
        silence_dbfs (float | Unset):
        target_lufs (float | Unset):
    """

    clipping_amplitude: float | Unset = UNSET
    silence_dbfs: float | Unset = UNSET
    target_lufs: float | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        clipping_amplitude = self.clipping_amplitude

        silence_dbfs = self.silence_dbfs

        target_lufs = self.target_lufs

        field_dict: dict[str, Any] = {}

        field_dict.update({})
        if clipping_amplitude is not UNSET:
            field_dict["clipping_amplitude"] = clipping_amplitude
        if silence_dbfs is not UNSET:
            field_dict["silence_dbfs"] = silence_dbfs
        if target_lufs is not UNSET:
            field_dict["target_lufs"] = target_lufs

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        clipping_amplitude = d.pop("clipping_amplitude", UNSET)

        silence_dbfs = d.pop("silence_dbfs", UNSET)

        target_lufs = d.pop("target_lufs", UNSET)

        metric_config_tts = cls(
            clipping_amplitude=clipping_amplitude,
            silence_dbfs=silence_dbfs,
            target_lufs=target_lufs,
        )

        return metric_config_tts
