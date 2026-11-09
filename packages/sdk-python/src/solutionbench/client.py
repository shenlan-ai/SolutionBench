from __future__ import annotations

import json
from collections.abc import Callable, Iterator, Mapping
from pathlib import Path
from typing import Any

import httpx


class APIError(RuntimeError):
    def __init__(
        self,
        *,
        status_code: int,
        code: str,
        message: str,
        correlation_id: str = "",
        details: list[dict[str, Any]] | None = None,
    ) -> None:
        super().__init__(f"SolutionBench API {code}: {message} (HTTP {status_code})")
        self.status_code = status_code
        self.code = code
        self.message = message
        self.correlation_id = correlation_id
        self.details = details or []


class Client:
    def __init__(
        self,
        base_url: str = "http://127.0.0.1:8080",
        *,
        client_type: str = "python-sdk",
        correlation_id: str = "",
        timeout_seconds: float = 60.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.client_type = client_type
        self.correlation_id = correlation_id
        self._client = httpx.Client(
            base_url=self.base_url,
            timeout=timeout_seconds,
            transport=transport,
        )

    def close(self) -> None:
        self._client.close()

    def __enter__(self) -> Client:
        return self

    def __exit__(self, *_args: object) -> None:
        self.close()

    def health(self) -> dict[str, Any]:
        return self._request("GET", "/healthz")

    def plan_resource_deletion(self, resource: Mapping[str, Any]) -> dict[str, Any]:
        return self._request(
            "POST", "/api/v1/resource-deletions/plan", json={"resource": dict(resource)}
        )

    def apply_resource_deletion(
        self, resource: Mapping[str, Any], fingerprint: str, *, confirmed: bool
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/api/v1/resource-deletions/apply",
            json={"resource": dict(resource), "fingerprint": fingerprint, "confirmed": confirmed},
        )

    def get_plan_availability(self, plan_id: str) -> dict[str, Any]:
        from urllib.parse import quote

        return self._request("GET", f"/api/v1/plans/{quote(plan_id, safe='')}/availability")

    def create_task(self, payload: Mapping[str, Any]) -> dict[str, Any]:
        return self._request("POST", "/api/v1/tasks", json=dict(payload))

    def create_dataset(self, name: str, description: str = "") -> dict[str, Any]:
        return self._request(
            "POST",
            "/api/v1/datasets",
            json={"name": name, "description": description},
        )

    def update_dataset_metadata(
        self, dataset_id: str, name: str, description: str = ""
    ) -> dict[str, Any]:
        from urllib.parse import quote

        return self._request(
            "PUT",
            f"/api/v1/datasets/{quote(dataset_id, safe='')}",
            json={"name": name, "description": description},
        )

    def import_dataset(
        self,
        dataset_id: str,
        path: str | Path,
        *,
        format_name: str | None = None,
        id_field: str = "",
        label_field: str = "",
        reference_fields: list[str] | None = None,
        sensitive_fields: list[str] | None = None,
        retention_days: int = 0,
    ) -> dict[str, Any]:
        file_path = Path(path)
        selected_format = format_name or file_path.suffix.lstrip(".").lower()
        data = {"format": selected_format}
        if id_field:
            data["id_field"] = id_field
        if label_field:
            data["label_field"] = label_field
        if reference_fields:
            data["reference_fields"] = ",".join(reference_fields)
        if sensitive_fields:
            data["sensitive_fields"] = ",".join(sensitive_fields)
        if retention_days > 0:
            data["retention_days"] = str(retention_days)
        with file_path.open("rb") as file_handle:
            return self._request(
                "POST",
                f"/api/v1/datasets/{dataset_id}/imports",
                data=data,
                files={"file": (file_path.name, file_handle, "application/octet-stream")},
            )

    def confirm_import(self, import_id: str, schema: Mapping[str, Any]) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/import-sessions/{import_id}/confirm",
            json=dict(schema),
        )

    def dataset_version_diff(self, version_id: str, against: str) -> dict[str, Any]:
        return self._request(
            "GET",
            f"/api/v1/dataset-versions/{version_id}/diff",
            params={"against": against},
        )

    def dataset_version_quality(
        self,
        version_id: str,
        training_version_id: str = "",
    ) -> dict[str, Any]:
        params = {"training_version": training_version_id} if training_version_id else None
        return self._request(
            "GET",
            f"/api/v1/dataset-versions/{version_id}/quality",
            params=params,
        )

    def create_solution(self, manifest: Mapping[str, Any]) -> dict[str, Any]:
        return self._request("POST", "/api/v1/solutions", json=dict(manifest))

    def validate_solution(self, solution_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/solutions/{solution_id}/validate",
            json={},
        )

    def list_solution_templates(self, provider: str = "") -> dict[str, Any]:
        params = {"provider": provider} if provider else None
        return self._request("GET", "/api/v1/solution-templates", params=params)

    def create_solution_template(self, template: Mapping[str, Any]) -> dict[str, Any]:
        return self._request("POST", "/api/v1/solution-templates", json=dict(template))

    def get_solution_template(self, template_id: str, version: str = "") -> dict[str, Any]:
        params = {"version": version} if version else None
        return self._request(
            "GET",
            f"/api/v1/solution-templates/{template_id}",
            params=params,
        )

    def instantiate_solution(
        self,
        template_id: str,
        task_id: str,
        parameters: Mapping[str, Any],
        version: str = "",
        task_version: str = "",
    ) -> dict[str, Any]:
        params = {"version": version} if version else None
        return self._request(
            "POST",
            f"/api/v1/solution-templates/{template_id}/instantiate",
            params=params,
            json={
                "task_id": task_id,
                "task_version": task_version,
                "parameters": dict(parameters),
            },
        )

    def list_evaluation_templates(self, method_kind: str = "") -> dict[str, Any]:
        params = {"method_kind": method_kind} if method_kind else None
        return self._request("GET", "/api/v1/evaluation-templates", params=params)

    def create_evaluation_template(self, template: Mapping[str, Any]) -> dict[str, Any]:
        return self._request("POST", "/api/v1/evaluation-templates", json=dict(template))

    def get_evaluation_template(self, template_id: str, version: str = "") -> dict[str, Any]:
        params = {"version": version} if version else None
        return self._request(
            "GET",
            f"/api/v1/evaluation-templates/{template_id}",
            params=params,
        )

    def get_metric_fields(self) -> dict[str, Any]:
        return self._request("GET", "/api/v1/metrics/fields")

    def preview_metric(self, request: Mapping[str, Any]) -> dict[str, Any]:
        return self._request("POST", "/api/v1/metrics/preview", json=dict(request))

    def evaluation_gate(
        self,
        baseline_run_id: str,
        candidate_run_id: str,
        rules: list[Mapping[str, Any]],
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/api/v1/reports/gate",
            json={
                "baseline_run_id": baseline_run_id,
                "candidate_run_id": candidate_run_id,
                "rules": [dict(rule) for rule in rules],
            },
        )

    def create_run(
        self,
        task_id: str,
        dataset_version_id: str,
        solution_id: str,
        *,
        baseline: bool = False,
        tags: Mapping[str, str] | None = None,
        idempotency_key: str = "",
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/api/v1/runs",
            json={
                "task_id": task_id,
                "dataset_version_id": dataset_version_id,
                "solution_id": solution_id,
                "baseline": baseline,
                "tags": dict(tags or {}),
            },
            headers={"Idempotency-Key": idempotency_key} if idempotency_key else None,
        )

    def get_run(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/api/v1/runs/{run_id}")

    def list_run_results(self, run_id: str) -> list[dict[str, Any]]:
        response = self._request("GET", f"/api/v1/runs/{run_id}/results")
        return list(response.get("items", []))

    def list_run_metrics(self, run_id: str) -> list[dict[str, Any]]:
        response = self._request("GET", f"/api/v1/runs/{run_id}/metrics")
        return list(response.get("items", []))

    def get_run_report(self, run_id: str) -> dict[str, Any]:
        return self._request(
            "GET",
            f"/api/v1/runs/{run_id}/report",
            params={"format": "json"},
        )

    def export_run_report(self, run_id: str, format_name: str = "json") -> tuple[bytes, str]:
        response = self._client.get(
            f"/api/v1/runs/{run_id}/report",
            params={"format": format_name},
            headers={
                "Accept": "*/*",
                "X-SolutionBench-Client": self.client_type,
                "X-Correlation-ID": self.correlation_id,
            },
        )
        self._raise_for_status(response)
        return response.content, response.headers.get("content-type", "")

    def list_reviews(self, run_id: str) -> list[dict[str, Any]]:
        response = self._request("GET", f"/api/v1/runs/{run_id}/reviews")
        return list(response.get("items", []))

    def get_review(self, run_id: str, review_id: str) -> dict[str, Any]:
        return self._request("GET", f"/api/v1/runs/{run_id}/reviews/{review_id}")

    def list_review_items(self, run_id: str, review_id: str) -> list[dict[str, Any]]:
        response = self._request(
            "GET",
            f"/api/v1/runs/{run_id}/reviews/{review_id}/items",
        )
        return list(response.get("items", []))

    def update_review_item(
        self,
        run_id: str,
        review_id: str,
        item_id: str,
        *,
        verdict: str,
        score: int | None = None,
        notes: str = "",
        reviewer: str = "",
        review_output: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        return self._request(
            "PATCH",
            f"/api/v1/runs/{run_id}/reviews/{review_id}/items/{item_id}",
            json={
                "verdict": verdict,
                "score": score,
                "notes": notes,
                "reviewer": reviewer,
                "review_output": review_output,
            },
        )

    def complete_review(self, run_id: str, review_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/runs/{run_id}/reviews/{review_id}/complete",
            json={},
        )

    def adjudicate_review_item(
        self,
        run_id: str,
        review_id: str,
        item_id: str,
        *,
        verdict: str,
        adjudicator: str,
        review_output: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/runs/{run_id}/reviews/{review_id}/items/{item_id}/adjudicate",
            json={
                "verdict": verdict,
                "adjudicator": adjudicator,
                "review_output": review_output,
            },
        )

    def publish_review(self, run_id: str, review_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/api/v1/runs/{run_id}/reviews/{review_id}/publish",
            json={},
        )

    def cancel_run(self, run_id: str) -> dict[str, Any]:
        return self._request("POST", f"/api/v1/runs/{run_id}/cancel", json={})

    def iter_events(
        self,
        run_id: str,
        *,
        cursor: int = 0,
        on_event: Callable[[dict[str, Any]], None] | None = None,
    ) -> Iterator[dict[str, Any]]:
        headers = {"Accept": "text/event-stream"}
        if cursor > 0:
            headers["Last-Event-ID"] = str(cursor)
        with self._client.stream(
            "GET",
            f"/api/v1/runs/{run_id}/events",
            headers=headers,
        ) as response:
            self._raise_for_status(response)
            data_lines: list[str] = []
            for line in response.iter_lines():
                if line == "":
                    if not data_lines:
                        continue
                    event = json.loads("\n".join(data_lines))
                    data_lines.clear()
                    if on_event is not None:
                        on_event(event)
                    yield event
                    continue
                if line.startswith("data: "):
                    data_lines.append(line.removeprefix("data: "))

    def _request(
        self,
        method: str,
        path: str,
        *,
        json: Any = None,
        data: Any = None,
        files: Any = None,
        headers: Mapping[str, str] | None = None,
        params: Mapping[str, Any] | None = None,
    ) -> dict[str, Any]:
        request_headers = {
            "Accept": "application/json",
            "X-SolutionBench-Client": self.client_type,
        }
        if self.correlation_id:
            request_headers["X-Correlation-ID"] = self.correlation_id
        if headers:
            request_headers.update(headers)
        response = self._client.request(
            method,
            path,
            json=json,
            data=data,
            files=files,
            headers=request_headers,
            params=params,
        )
        self._raise_for_status(response)
        if not response.content:
            return {}
        payload = response.json()
        if not isinstance(payload, dict):
            raise APIError(
                status_code=response.status_code,
                code="invalid_response",
                message="Platform API response must be a JSON object",
            )
        return payload

    @staticmethod
    def _raise_for_status(response: httpx.Response) -> None:
        if response.is_success:
            return
        try:
            envelope = response.json()
            error = envelope.get("error", {})
        except (json.JSONDecodeError, ValueError):
            error = {}
        raise APIError(
            status_code=response.status_code,
            code=str(error.get("code", "http_error")),
            message=str(error.get("message", response.text)),
            correlation_id=str(error.get("correlation_id", "")),
            details=error.get("details") if isinstance(error.get("details"), list) else [],
        )
