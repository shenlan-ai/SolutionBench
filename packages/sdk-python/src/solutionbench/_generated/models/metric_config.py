from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.metric_config_text_normalization import MetricConfigTextNormalization
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluator_spec import EvaluatorSpec
    from ..models.metric_config_asr import MetricConfigAsr
    from ..models.metric_config_ocr import MetricConfigOcr
    from ..models.metric_config_tts import MetricConfigTts


T = TypeVar("T", bound="MetricConfig")


@_attrs_define
class MetricConfig:
    """
    Attributes:
        asr (MetricConfigAsr | Unset):
        confidence_threshold (float | Unset):
        evaluators (list[EvaluatorSpec] | Unset):
        ocr (MetricConfigOcr | Unset):
        text_normalization (MetricConfigTextNormalization | Unset):
        tts (MetricConfigTts | Unset):
        version (str | Unset):
    """

    asr: MetricConfigAsr | Unset = UNSET
    confidence_threshold: float | Unset = UNSET
    evaluators: list[EvaluatorSpec] | Unset = UNSET
    ocr: MetricConfigOcr | Unset = UNSET
    text_normalization: MetricConfigTextNormalization | Unset = UNSET
    tts: MetricConfigTts | Unset = UNSET
    version: str | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        asr: dict[str, Any] | Unset = UNSET
        if not isinstance(self.asr, Unset):
            asr = self.asr.to_dict()

        confidence_threshold = self.confidence_threshold

        evaluators: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.evaluators, Unset):
            evaluators = []
            for evaluators_item_data in self.evaluators:
                evaluators_item = evaluators_item_data.to_dict()
                evaluators.append(evaluators_item)

        ocr: dict[str, Any] | Unset = UNSET
        if not isinstance(self.ocr, Unset):
            ocr = self.ocr.to_dict()

        text_normalization: str | Unset = UNSET
        if not isinstance(self.text_normalization, Unset):
            text_normalization = self.text_normalization.value

        tts: dict[str, Any] | Unset = UNSET
        if not isinstance(self.tts, Unset):
            tts = self.tts.to_dict()

        version = self.version

        field_dict: dict[str, Any] = {}

        field_dict.update({})
        if asr is not UNSET:
            field_dict["asr"] = asr
        if confidence_threshold is not UNSET:
            field_dict["confidence_threshold"] = confidence_threshold
        if evaluators is not UNSET:
            field_dict["evaluators"] = evaluators
        if ocr is not UNSET:
            field_dict["ocr"] = ocr
        if text_normalization is not UNSET:
            field_dict["text_normalization"] = text_normalization
        if tts is not UNSET:
            field_dict["tts"] = tts
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluator_spec import EvaluatorSpec  # noqa: PLC0415
        from ..models.metric_config_asr import MetricConfigAsr  # noqa: PLC0415
        from ..models.metric_config_ocr import MetricConfigOcr  # noqa: PLC0415
        from ..models.metric_config_tts import MetricConfigTts  # noqa: PLC0415

        d = dict(src_dict)
        _asr = d.pop("asr", UNSET)
        asr: MetricConfigAsr | Unset
        if isinstance(_asr, Unset):
            asr = UNSET
        else:
            asr = MetricConfigAsr.from_dict(_asr)

        confidence_threshold = d.pop("confidence_threshold", UNSET)

        _evaluators = d.pop("evaluators", UNSET)
        evaluators: list[EvaluatorSpec] | Unset = UNSET
        if _evaluators is not UNSET:
            evaluators = []
            for evaluators_item_data in _evaluators:
                evaluators_item = EvaluatorSpec.from_dict(evaluators_item_data)

                evaluators.append(evaluators_item)

        _ocr = d.pop("ocr", UNSET)
        ocr: MetricConfigOcr | Unset
        if isinstance(_ocr, Unset):
            ocr = UNSET
        else:
            ocr = MetricConfigOcr.from_dict(_ocr)

        _text_normalization = d.pop("text_normalization", UNSET)
        text_normalization: MetricConfigTextNormalization | Unset
        if isinstance(_text_normalization, Unset):
            text_normalization = UNSET
        else:
            text_normalization = MetricConfigTextNormalization(_text_normalization)

        _tts = d.pop("tts", UNSET)
        tts: MetricConfigTts | Unset
        if isinstance(_tts, Unset):
            tts = UNSET
        else:
            tts = MetricConfigTts.from_dict(_tts)

        version = d.pop("version", UNSET)

        metric_config = cls(
            asr=asr,
            confidence_threshold=confidence_threshold,
            evaluators=evaluators,
            ocr=ocr,
            text_normalization=text_normalization,
            tts=tts,
            version=version,
        )

        return metric_config
