from __future__ import annotations

import base64
import http.client
import json
import socket
from dataclasses import dataclass
from typing import Any


class _UnixConnection(http.client.HTTPConnection):
    def __init__(self, path: str) -> None:
        super().__init__("localhost", timeout=3600)
        self.path = path

    def connect(self) -> None:
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)  # pyright: ignore[reportAttributeAccessIssue]
        self.sock.settimeout(self.timeout)
        self.sock.connect(self.path)


@dataclass
class ServiceResponse:
    status: int
    headers: dict[str, list[str]]
    body: bytes

    def json(self) -> Any:
        return json.loads(self.body)


@dataclass
class AdapterResult:
    output: dict[str, Any]
    raw_output: dict[str, Any]
    usage: dict[str, int]
    cost_usd: float | None
    provider_request_id: str


class ServiceContext:
    """Execution-scoped capabilities; the Runner has no direct network access."""

    def __init__(self, configuration: dict[str, Any]) -> None:
        self.options: dict[str, Any] = configuration.get("options") or {}
        self._socket = configuration["socket"]
        self._token = configuration["token"]

    def _call(self, path: str, payload: dict[str, Any]) -> dict[str, Any]:
        connection = _UnixConnection(self._socket)
        try:
            connection.request(
                "POST",
                path,
                json.dumps(payload),
                {"Authorization": f"Bearer {self._token}", "Content-Type": "application/json"},
            )
            response = connection.getresponse()
            data = response.read(24 * 1024 * 1024 + 1)
            if len(data) > 24 * 1024 * 1024:
                raise ValueError("capability response exceeds limit")
            if response.status != 200:
                raise ValueError(data.decode("utf-8", errors="replace").strip())
            return json.loads(data)
        finally:
            connection.close()

    def secret(self, alias: str) -> str:
        return self._call("/secret", {"alias": alias})["value"]

    def http(
        self,
        method: str,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        body: bytes = b"",
    ) -> ServiceResponse:
        if len(body) > 8 * 1024 * 1024:
            raise ValueError("request body exceeds limit")
        value = self._call(
            "/http",
            {
                "method": method,
                "url": url,
                "headers": headers or {},
                "body_base64": base64.b64encode(body).decode("ascii"),
            },
        )
        return ServiceResponse(
            value["status"], value["headers"], base64.b64decode(value["body_base64"])
        )

    @staticmethod
    def result(
        output: dict[str, Any],
        raw_output: dict[str, Any],
        *,
        usage: dict[str, int] | None = None,
        cost_usd: float | None = None,
        provider_request_id: str = "",
    ) -> AdapterResult:
        return AdapterResult(output, raw_output, usage or {}, cost_usd, provider_request_id)
