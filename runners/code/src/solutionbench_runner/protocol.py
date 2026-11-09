from __future__ import annotations

import inspect
import json
import os
import platform
import sys
import time
import traceback
from collections.abc import Mapping
from typing import Any

try:
    import resource
except ImportError:  # pragma: no cover - Windows does not expose resource.
    resource = None  # type: ignore[assignment]

PROTOCOL_VERSION = "runner.v1"


class ResourceLimitsUnavailable(RuntimeError):
    """Raised when the host cannot enforce requested per-execution limits."""


def run_request(request: Mapping[str, Any]) -> dict[str, Any]:
    started = time.perf_counter()
    if request.get("protocol_version") != PROTOCOL_VERSION:
        return _failure(
            code="protocol_version_mismatch",
            message=f"expected {PROTOCOL_VERSION}",
            started=started,
        )

    code = request.get("code")
    case_input = request.get("input", {})
    runtime = request.get("runtime", {})
    if not isinstance(code, str) or not code.strip():
        return _failure(code="missing_code", message="solution code is required", started=started)
    if not isinstance(case_input, dict):
        return _failure(
            code="invalid_input",
            message="case input must be an object",
            started=started,
        )

    try:
        _apply_resource_limits(runtime)
        namespace: dict[str, Any] = {"__name__": "__solutionbench_user_code__"}
        exec(compile(code, "<solution>", "exec"), namespace)  # noqa: S102
        entrypoint = namespace.get("run")
        if not callable(entrypoint):
            return _failure(
                code="missing_entrypoint",
                message="solution code must define run(input) -> dict",
                started=started,
            )
        adapter = request.get("adapter")
        if adapter:
            from solutionbench_runner.adapter import AdapterResult, ServiceContext

            context = ServiceContext(adapter)
            signature = inspect.signature(entrypoint)
            try:
                signature.bind(case_input, context)
            except TypeError:
                signature.bind(case_input)
                returned = entrypoint(case_input)
            else:
                returned = entrypoint(case_input, context)
            if isinstance(returned, dict):
                adapted = AdapterResult(returned, dict(returned), {}, None, "")
            elif isinstance(returned, AdapterResult):
                adapted = returned
            else:
                raise ValueError(
                    "Python code must return a JSON object or context.result(output, raw_output)"
                )
            output = adapted.output
            if not isinstance(adapted.raw_output, dict):
                raise ValueError("raw_output must be a JSON object")
            raw_output = dict(adapted.raw_output)
            raw_output["_service_adapter"] = {
                "usage_reported": bool(adapted.usage),
                "cost_reported": adapted.cost_usd is not None,
                "provider_request_id": adapted.provider_request_id,
            }
        else:
            adapted = None
            output = entrypoint(case_input)
            raw_output = output
        if not isinstance(output, dict):
            return _failure(
                code="invalid_output",
                message="solution run(input) must return a JSON object",
                started=started,
            )
        return {
            "status": "succeeded",
            "raw_output": raw_output,
            "normalized_output": output,
            "environment_hash": environment_hash(runtime),
            "latency_ms": int((time.perf_counter() - started) * 1000),
            "usage": adapted.usage if adapted else {},
            "cost_usd": adapted.cost_usd if adapted else None,
        }
    except ResourceLimitsUnavailable as error:
        return {
            "status": "failed",
            "error": {
                "class": "configuration",
                "code": "resource_limits_unsupported",
                "message": str(error),
                "retryable": False,
            },
            "environment_hash": environment_hash(runtime),
            "latency_ms": int((time.perf_counter() - started) * 1000),
        }
    except BaseException as error:  # noqa: BLE001
        return {
            "status": "failed",
            "error": {
                "class": "business" if isinstance(error, ValueError) else "internal",
                "code": "python_execution_error",
                "message": str(error),
                "retryable": False,
                "provider_raw": traceback.format_exc(limit=20),
            },
            "environment_hash": environment_hash(runtime),
            "latency_ms": int((time.perf_counter() - started) * 1000),
        }


def _failure(*, code: str, message: str, started: float) -> dict[str, Any]:
    return {
        "status": "failed",
        "error": {
            "class": "configuration",
            "code": code,
            "message": message,
            "retryable": False,
        },
        "environment_hash": environment_hash({}),
        "latency_ms": int((time.perf_counter() - started) * 1000),
    }


def environment_hash(runtime: Mapping[str, Any]) -> str:
    import hashlib

    identity = {
        "python": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        "implementation": platform.python_implementation(),
        "system": platform.system(),
        "machine": platform.machine(),
        "runtime": dict(runtime),
    }
    encoded = json.dumps(identity, sort_keys=True, separators=(",", ":"), default=str).encode()
    return "sha256:" + hashlib.sha256(encoded).hexdigest()


def _apply_resource_limits(runtime: Mapping[str, Any]) -> None:
    if os.name != "posix" or resource is None:
        if any(int(runtime.get(key, 0) or 0) > 0 for key in ("memory_mb", "cpu_seconds")):
            raise ResourceLimitsUnavailable(
                "memory and CPU-time limits require a POSIX runner; "
                "use the isolated container runner"
            )
        return
    memory_mb = int(runtime.get("memory_mb", 0) or 0)
    cpu_seconds = int(runtime.get("cpu_seconds", 0) or 0)
    if memory_mb > 0:
        limit = memory_mb * 1024 * 1024
        resource.setrlimit(resource.RLIMIT_AS, (limit, limit))
    if cpu_seconds > 0:
        resource.setrlimit(resource.RLIMIT_CPU, (cpu_seconds, cpu_seconds))
