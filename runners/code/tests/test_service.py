from __future__ import annotations

import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import grpc
from solutionbench_runner.generated.runner.v1 import runner_pb2, runner_pb2_grpc
from solutionbench_runner.service import CodeRunnerService, _terminate_process_tree

# pyright: reportAttributeAccessIssue=false


def test_grpc_service_executes_code() -> None:
    server = grpc.server(ThreadPoolExecutor(max_workers=2))
    runner_pb2_grpc.add_RunnerServiceServicer_to_server(
        CodeRunnerService("test-runner"),
        server,
    )
    port = server.add_insecure_port("127.0.0.1:0")
    server.start()
    try:
        with grpc.insecure_channel(f"127.0.0.1:{port}") as channel:
            client = runner_pb2_grpc.RunnerServiceStub(channel)
            handshake = client.Handshake(
                runner_pb2.HandshakeRequest(protocol_version="runner.v1"),
                timeout=5,
            )
            assert handshake.accepted

            events = list(
                client.Execute(
                    runner_pb2.ExecuteRequest(
                        job_id="job-1",
                        run_id="run-1",
                        case_id="case-1",
                        provider="python-code",
                        input_json=json.dumps({"text": "hello"}).encode(),
                        configuration_json=json.dumps(
                            {
                                "code": (
                                    "def run(case):\n    return {'label': case['text'].upper()}\n"
                                )
                            }
                        ).encode(),
                        timeout_seconds=5,
                        memory_mb=128 if os.name == "posix" else 0,
                    ),
                    timeout=10,
                )
            )
        assert events[0].HasField("started")
        assert events[-1].HasField("completed")
        assert json.loads(events[-1].completed.normalized_json) == {"label": "HELLO"}
    finally:
        server.stop(0).wait(timeout=5)


def test_termination_kills_process_group_descendants() -> None:
    if os.name != "posix":
        return
    process = subprocess.Popen(
        [
            sys.executable,
            "-c",
            (
                "import subprocess,sys,time; "
                "child=subprocess.Popen([sys.executable,'-c','import time; time.sleep(60)']); "
                "print(child.pid,flush=True); time.sleep(60)"
            ),
        ],
        stdout=subprocess.PIPE,
        start_new_session=True,
    )
    assert process.stdout is not None
    child_id = int(process.stdout.readline())
    try:
        _terminate_process_tree(process, force=True)
        process.wait(timeout=5)
        deadline = time.monotonic() + 5
        while time.monotonic() < deadline:
            try:
                with open(f"/proc/{child_id}/stat", encoding="utf-8") as child_status:
                    state = child_status.read().split()[2]
                if state == "Z":
                    break
            except FileNotFoundError:
                break
            time.sleep(0.05)
        else:
            raise AssertionError("child process is still running")
    finally:
        if process.poll() is None:
            _terminate_process_tree(process, force=True)
