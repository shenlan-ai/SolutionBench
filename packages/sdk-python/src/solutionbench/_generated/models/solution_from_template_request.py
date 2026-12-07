from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_template_instantiate_request_parameters import (
        SolutionTemplateInstantiateRequestParameters,
    )


T = TypeVar("T", bound="SolutionFromTemplateRequest")


@_attrs_define
class SolutionFromTemplateRequest:
    """
    Attributes:
        parameters (SolutionTemplateInstantiateRequestParameters): 所有模板（包括历史版本）均要求显式提供非空白 name；旧模板的默认名称不会代替输入。
        task_id (str):
        template_id (str):
        task_version (str | Unset):
        template_version (str | Unset):
    """

    parameters: SolutionTemplateInstantiateRequestParameters
    task_id: str
    template_id: str
    task_version: str | Unset = UNSET
    template_version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        parameters = self.parameters.to_dict()

        task_id = self.task_id

        template_id = self.template_id

        task_version = self.task_version

        template_version = self.template_version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "parameters": parameters,
                "task_id": task_id,
                "template_id": template_id,
            }
        )
        if task_version is not UNSET:
            field_dict["task_version"] = task_version
        if template_version is not UNSET:
            field_dict["template_version"] = template_version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_template_instantiate_request_parameters import (
            SolutionTemplateInstantiateRequestParameters,  # noqa: PLC0415
        )

        d = dict(src_dict)
        parameters = SolutionTemplateInstantiateRequestParameters.from_dict(d.pop("parameters"))

        task_id = d.pop("task_id")

        template_id = d.pop("template_id")

        task_version = d.pop("task_version", UNSET)

        template_version = d.pop("template_version", UNSET)

        solution_from_template_request = cls(
            parameters=parameters,
            task_id=task_id,
            template_id=template_id,
            task_version=task_version,
            template_version=template_version,
        )

        solution_from_template_request.additional_properties = d
        return solution_from_template_request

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
