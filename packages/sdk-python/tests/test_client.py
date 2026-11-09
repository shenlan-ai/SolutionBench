from __future__ import annotations

import re
from pathlib import Path

import httpx
from solutionbench import APIError, Client


def test_resource_deletion_requires_explicit_confirmation() -> None:
    calls: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request)
        return httpx.Response(200, json={"fingerprint": "impact-1", "executable": False})

    resource = {"kind": "solution-templates", "id": "chat", "version": "2"}
    with Client(transport=httpx.MockTransport(handler)) as client:
        import json

        client.plan_resource_deletion(resource)
        client.apply_resource_deletion(resource, "impact-1", confirmed=False)
        client.apply_resource_deletion(resource, "impact-1", confirmed=True)
        client.get_plan_availability("plan-1")
        assert [request.url.path for request in calls] == [
            "/api/v1/resource-deletions/plan",
            "/api/v1/resource-deletions/apply",
            "/api/v1/resource-deletions/apply",
            "/api/v1/plans/plan-1/availability",
        ]
        assert json.loads(calls[0].content) == {"resource": resource}
        assert json.loads(calls[1].content)["confirmed"] is False
        assert json.loads(calls[2].content) == {
            "resource": resource,
            "fingerprint": "impact-1",
            "confirmed": True,
        }


def test_client_uses_versioned_api_and_layered_headers() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/api/v1/runs/run-1"
        assert request.headers["X-SolutionBench-Client"] == "python-sdk"
        assert request.headers["X-Correlation-ID"] == "corr-1"
        return httpx.Response(200, json={"id": "run-1", "status": "succeeded"})

    client = Client(
        "http://127.0.0.1:8080",
        correlation_id="corr-1",
        transport=httpx.MockTransport(handler),
    )
    result = client.get_run("run-1")
    assert result["id"] == "run-1"
    client.close()


def test_client_decodes_error_envelope() -> None:
    def handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            400,
            json={
                "error": {
                    "code": "invalid_task",
                    "message": "bad task",
                    "correlation_id": "corr-2",
                }
            },
        )

    client = Client(
        "http://127.0.0.1:8080",
        transport=httpx.MockTransport(handler),
    )
    try:
        client.create_task({})
    except APIError as error:
        assert error.code == "invalid_task"
        assert error.correlation_id == "corr-2"
    else:
        raise AssertionError("expected APIError")
    finally:
        client.close()


def test_sdk_paths_exist_in_openapi_contract() -> None:
    package_root = Path(__file__).resolve().parents[1]
    contract = (package_root.parent / "contracts" / "openapi.yaml").read_text(encoding="utf-8")
    source = (package_root / "src" / "solutionbench" / "client.py").read_text(encoding="utf-8")
    paths = re.findall(r'"/api/v1/[^"]*"', source)
    assert paths
    normalized_contract = re.sub(r"\{[^}]+\}", "{}", contract)
    for path in paths:
        assert re.sub(r"\{[^}]+\}", "{}", path.strip('"')) in normalized_contract


def test_generated_openapi_client_is_importable() -> None:
    from solutionbench._generated.api.datasets import list_datasets
    from solutionbench._generated.api.evaluation_templates import (
        list_evaluation_templates,
    )
    from solutionbench._generated.api.runs import create_run
    from solutionbench._generated.api.solution_templates import (
        list_solution_templates,
    )

    assert callable(list_datasets.asyncio)
    assert callable(create_run.asyncio)
    assert callable(list_solution_templates.asyncio)
    assert callable(list_evaluation_templates.asyncio)
