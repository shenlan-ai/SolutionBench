from __future__ import annotations

import argparse
import sys

import grpc

from solutionbench_runner.generated.runner.v1 import runner_pb2, runner_pb2_grpc

# pyright: reportAttributeAccessIssue=false


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("address", nargs="?", default="unix:/run/solutionbench/runner.sock")
    args = parser.parse_args()
    with grpc.insecure_channel(args.address) as channel:
        response = runner_pb2_grpc.RunnerServiceStub(channel).Handshake(
            runner_pb2.HandshakeRequest(protocol_version="runner.v1"),
            timeout=3,
        )
        return 0 if response.accepted else 1


if __name__ == "__main__":
    sys.exit(main())
