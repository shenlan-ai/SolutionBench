from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.system_diagnostics_status import SystemDiagnosticsStatus
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.system_diagnostics_checks import SystemDiagnosticsChecks


T = TypeVar("T", bound="SystemDiagnostics")


@_attrs_define
class SystemDiagnostics:
    """
    Attributes:
        api_token_enabled (bool):
        checks (SystemDiagnosticsChecks):
        deployment_profile (str):
        remediation_codes (list[str]):
        status (SystemDiagnosticsStatus):
        migration_version (str | Unset):
    """

    api_token_enabled: bool
    checks: SystemDiagnosticsChecks
    deployment_profile: str
    remediation_codes: list[str]
    status: SystemDiagnosticsStatus
    migration_version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        api_token_enabled = self.api_token_enabled

        checks = self.checks.to_dict()

        deployment_profile = self.deployment_profile

        remediation_codes = self.remediation_codes

        status = self.status.value

        migration_version = self.migration_version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "api_token_enabled": api_token_enabled,
                "checks": checks,
                "deployment_profile": deployment_profile,
                "remediation_codes": remediation_codes,
                "status": status,
            }
        )
        if migration_version is not UNSET:
            field_dict["migration_version"] = migration_version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.system_diagnostics_checks import SystemDiagnosticsChecks  # noqa: PLC0415

        d = dict(src_dict)
        api_token_enabled = d.pop("api_token_enabled")

        checks = SystemDiagnosticsChecks.from_dict(d.pop("checks"))

        deployment_profile = d.pop("deployment_profile")

        remediation_codes = cast(list[str], d.pop("remediation_codes"))

        status = SystemDiagnosticsStatus(d.pop("status"))

        migration_version = d.pop("migration_version", UNSET)

        system_diagnostics = cls(
            api_token_enabled=api_token_enabled,
            checks=checks,
            deployment_profile=deployment_profile,
            remediation_codes=remediation_codes,
            status=status,
            migration_version=migration_version,
        )

        system_diagnostics.additional_properties = d
        return system_diagnostics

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
