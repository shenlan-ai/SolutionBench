from __future__ import annotations

import argparse

from solutionbench_runner.service import serve


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--address", default="unix:/run/solutionbench/runner.sock")
    parser.add_argument("--id", default="code-runner")
    args = parser.parse_args()
    serve(args.address, args.id)


if __name__ == "__main__":
    main()
