from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import suppress
from typing import Any

import grpc

from solutionbench_runner.generated.runner.v1 import runner_pb2, runner_pb2_grpc
from solutionbench_runner.protocol import PROTOCOL_VERSION, environment_hash

# pyright: reportAttributeAccessIssue=false


class CodeRunnerService(runner_pb2_grpc.RunnerServiceServicer):
    def __init__(self, runner_id: str) -> None:
        self.runner_id = runner_id
        self._lock = threading.Lock()
        self._jobs: dict[str, tuple[subprocess.Popen[bytes], threading.Event]] = {}

    def Handshake(
        self,
        request: runner_pb2.HandshakeRequest,
        context: grpc.ServicerContext,
    ) -> runner_pb2.HandshakeResponse:
        _ = context
        accepted = request.protocol_version == PROTOCOL_VERSION
        return runner_pb2.HandshakeResponse(
            accepted=accepted,
            protocol_version=PROTOCOL_VERSION,
            runner_id=self.runner_id,
            message="accepted" if accepted else "unsupported protocol version",
        )

    def Execute(
        self,
        request: runner_pb2.ExecuteRequest,
        context: grpc.ServicerContext,
    ):
        yield runner_pb2.ExecuteResponse(
            started=runner_pb2.ExecuteStarted(
                job_id=request.job_id,
                started_at_unix_millis=int(time.time() * 1000),
            )
        )
        started = time.perf_counter()
        if not request.job_id:
            yield self._failed(request.job_id, "missing_job_id", "job_id is required")
            return

        runtime = _runtime_from_request(request)
        try:
            input_value = json.loads(request.input_json or b"{}")
        except json.JSONDecodeError as error:
            yield self._failed(request.job_id, "invalid_input_json", str(error))
            return

        configuration = _configuration_from_request(request)
        runner_request = {
            "protocol_version": PROTOCOL_VERSION,
            "code": configuration.get("code", ""),
            "input": input_value,
            "dependencies": request.configuration_json and configuration.get("dependencies", []),
            "runtime": runtime,
            "adapter": configuration.get("adapter"),
        }
        process = subprocess.Popen(
            [sys.executable, "-s", "-m", "solutionbench_runner"],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=_runner_environment(),
            preexec_fn=_process_setup(runtime) if os.name == "posix" else None,
        )
        cancellation = threading.Event()
        with self._lock:
            self._jobs[request.job_id] = (process, cancellation)
        context.add_callback(lambda: _cancel_process(process, cancellation))
        try:
            stdout, stderr = process.communicate(
                json.dumps(runner_request, separators=(",", ":")).encode(),
                timeout=max(1, request.timeout_seconds or 30),
            )
        except subprocess.TimeoutExpired:
            _terminate_process_tree(process, force=True)
            stdout, stderr = process.communicate()
            yield self._failed(
                request.job_id,
                "runner_timeout",
                f"code runner exceeded {request.timeout_seconds or 30} seconds",
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            return
        except BaseException as error:  # noqa: BLE001
            _terminate_process_tree(process, force=True)
            process.communicate()
            yield self._failed(request.job_id, "runner_process_failed", str(error))
            return
        finally:
            with self._lock:
                self._jobs.pop(request.job_id, None)

        if cancellation.is_set():
            yield runner_pb2.ExecuteResponse(
                cancelled=runner_pb2.ExecuteCancelled(
                    job_id=request.job_id,
                    reason="execution cancelled",
                    observed_at_unix_millis=int(time.time() * 1000),
                )
            )
            return
        if process.returncode != 0 and not stdout.strip():
            yield self._failed(
                request.job_id,
                "runner_process_failed",
                stderr.decode(errors="replace").strip(),
                latency_ms=int((time.perf_counter() - started) * 1000),
            )
            return
        try:
            response: dict[str, Any] = json.loads(stdout)
        except json.JSONDecodeError as error:
            yield self._failed(request.job_id, "invalid_runner_response", str(error))
            return
        if response.get("status") != "succeeded":
            error = response.get("error", {})
            yield runner_pb2.ExecuteResponse(
                failed=runner_pb2.ExecuteFailed(
                    job_id=request.job_id,
                    error=runner_pb2.ExecutionError(
                        **{
                            "class": str(error.get("class", "internal")),
                            "code": str(error.get("code", "python_execution_error")),
                            "message": str(error.get("message", "code execution failed")),
                            "retryable": bool(error.get("retryable", False)),
                            "provider_raw": str(error.get("provider_raw", "")),
                        }
                    ),
                    latency_ms=int(response.get("latency_ms", 0)),
                    environment_hash=str(response.get("environment_hash", "")),
                )
            )
            return
        yield runner_pb2.ExecuteResponse(
            completed=runner_pb2.ExecuteCompleted(
                job_id=request.job_id,
                raw_json=json.dumps(response.get("raw_output", {}), separators=(",", ":")).encode(),
                normalized_json=json.dumps(
                    response.get("normalized_output", {}),
                    separators=(",", ":"),
                ).encode(),
                latency_ms=int(response.get("latency_ms", 0)),
                environment_hash=str(response.get("environment_hash", environment_hash(runtime))),
                usage=runner_pb2.Usage(
                    input_tokens=int(response.get("usage", {}).get("input_tokens", 0)),
                    output_tokens=int(response.get("usage", {}).get("output_tokens", 0)),
                    total_tokens=int(response.get("usage", {}).get("total_tokens", 0)),
                ),
                cost_usd=float(response.get("cost_usd", 0) or 0),
            )
        )

    def Heartbeat(
        self,
        request: runner_pb2.HeartbeatRequest,
        context: grpc.ServicerContext,
    ) -> runner_pb2.HeartbeatResponse:
        _ = context
        with self._lock:
            job = self._jobs.get(request.job_id)
        return runner_pb2.HeartbeatResponse(
            cancel_requested=bool(job and job[1].is_set()),
            next_heartbeat_after_millis=5000,
        )

    def Cancel(
        self,
        request: runner_pb2.CancelRequest,
        context: grpc.ServicerContext,
    ) -> runner_pb2.CancelResponse:
        _ = context
        with self._lock:
            job = self._jobs.get(request.job_id)
        if job is None:
            return runner_pb2.CancelResponse(
                accepted=False,
                message="job is not active",
            )
        process, cancellation = job
        cancellation.set()
        _terminate_process_tree(process)
        return runner_pb2.CancelResponse(accepted=True, message="cancellation requested")

    def _failed(
        self,
        job_id: str,
        code: str,
        message: str,
        latency_ms: int = 0,
    ) -> runner_pb2.ExecuteResponse:
        return runner_pb2.ExecuteResponse(
            failed=runner_pb2.ExecuteFailed(
                job_id=job_id,
                error=runner_pb2.ExecutionError(
                    **{
                        "class": "internal",
                        "code": code,
                        "message": message,
                        "retryable": code == "runner_timeout",
                    }
                ),
                latency_ms=latency_ms,
            )
        )


def serve(address: str, runner_id: str, max_workers: int = 4) -> None:
    server = grpc.server(
        ThreadPoolExecutor(max_workers=max_workers),
        options=[
            ("grpc.max_send_message_length", 32 << 20),
            ("grpc.max_receive_message_length", 32 << 20),
        ],
    )
    runner_pb2_grpc.add_RunnerServiceServicer_to_server(
        CodeRunnerService(runner_id),
        server,
    )
    if address.startswith("unix:"):
        socket_path = address.removeprefix("unix:")
        os.makedirs(os.path.dirname(socket_path), exist_ok=True)
        if os.path.exists(socket_path):
            os.unlink(socket_path)
        server.add_insecure_port(address)
    else:
        server.add_insecure_port(address)
    server.start()
    if address.startswith("unix:"):
        socket_path = address.removeprefix("unix:")
        os.chmod(socket_path, 0o660)
        if os.geteuid() == 0:
            os.chown(socket_path, 10001, 10001)
    server.wait_for_termination()


def _configuration_from_request(request: runner_pb2.ExecuteRequest) -> dict[str, Any]:
    if not request.configuration_json:
        return {}
    try:
        value = json.loads(request.configuration_json)
    except json.JSONDecodeError:
        return {}
    return value if isinstance(value, dict) else {}


def _runtime_from_request(request: runner_pb2.ExecuteRequest) -> dict[str, Any]:
    return {
        "timeout_seconds": request.timeout_seconds,
        "memory_mb": request.memory_mb,
        "cpus": request.cpus,
        "network": request.network,
    }


def _runner_environment() -> dict[str, str]:
    environment = {
        "PATH": os.environ.get("PATH", ""),
        "PYTHONHASHSEED": "0",
        "PYTHONDONTWRITEBYTECODE": "1",
    }
    if cache := os.environ.get("UV_CACHE_DIR"):
        environment["UV_CACHE_DIR"] = cache
    return environment


def _drop_privileges() -> None:
    if os.geteuid() != 0:
        return
    os.setgroups([])
    os.setgid(10001)
    os.setuid(10001)


def _process_setup(runtime: dict[str, Any]):
    def setup() -> None:
        _drop_privileges()
        os.setsid()

    return setup


def _terminate_process_tree(process: subprocess.Popen[bytes], *, force: bool = False) -> None:
    if os.name == "posix":
        try:
            os.killpg(process.pid, signal.SIGKILL if force else signal.SIGTERM)
        except ProcessLookupError:
            return
        if not force:
            timer = threading.Timer(
                1.0,
                _terminate_process_tree,
                args=(process,),
                kwargs={"force": True},
            )
            timer.daemon = True
            timer.start()
        return
    if process.poll() is not None:
        return
    with suppress(ProcessLookupError):
        process.kill() if force else process.terminate()


def _cancel_process(process: subprocess.Popen[bytes], cancellation: threading.Event) -> None:
    cancellation.set()
    _terminate_process_tree(process)
