from __future__ import annotations

import os

from solutionbench_runner.protocol import run_request


def test_run_request_executes_user_code() -> None:
    response = run_request(
        {
            "protocol_version": "runner.v1",
            "code": "def run(case):\n    return {'label': case['text'].upper()}\n",
            "input": {"text": "hello"},
            "runtime": {"memory_mb": 128, "cpu_seconds": 2} if os.name == "posix" else {},
        }
    )
    assert response["status"] == "succeeded"
    assert response["normalized_output"] == {"label": "HELLO"}
    assert response["environment_hash"].startswith("sha256:")


def test_run_request_rejects_unavailable_resource_limits() -> None:
    if os.name == "posix":
        return
    response = run_request(
        {
            "protocol_version": "runner.v1",
            "code": "def run(case):\n    return {}\n",
            "input": {},
            "runtime": {"memory_mb": 128},
        }
    )
    assert response["status"] == "failed"
    assert response["error"]["class"] == "configuration"
    assert response["error"]["code"] == "resource_limits_unsupported"


def test_run_request_rejects_missing_entrypoint() -> None:
    response = run_request(
        {
            "protocol_version": "runner.v1",
            "code": "value = 1\n",
            "input": {},
            "runtime": {},
        }
    )
    assert response["status"] == "failed"
    assert response["error"]["code"] == "missing_entrypoint"
