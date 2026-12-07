from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.review_item import ReviewItem
    from ..models.review_session import ReviewSession


T = TypeVar("T", bound="ReviewItemUpdateResult")


@_attrs_define
class ReviewItemUpdateResult:
    """
    Attributes:
        item (ReviewItem):
        session (ReviewSession):
    """

    item: ReviewItem
    session: ReviewSession
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        item = self.item.to_dict()

        session = self.session.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "item": item,
                "session": session,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.review_item import ReviewItem  # noqa: PLC0415
        from ..models.review_session import ReviewSession  # noqa: PLC0415

        d = dict(src_dict)
        item = ReviewItem.from_dict(d.pop("item"))

        session = ReviewSession.from_dict(d.pop("session"))

        review_item_update_result = cls(
            item=item,
            session=session,
        )

        review_item_update_result.additional_properties = d
        return review_item_update_result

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
