from __future__ import annotations

import json
import sys
from typing import Any

from solutionbench_runner.protocol import run_request


def main() -> int:
    try:
        request: Any = json.load(sys.stdin)
    except json.JSONDecodeError as error:
        _write(
            {
                "status": "failed",
                "error": {
                    "class": "configuration",
                    "code": "invalid_request_json",
                    "message": str(error),
                    "retryable": False,
                },
            }
        )
        return 2
    if not isinstance(request, dict):
        _write(
            {
                "status": "failed",
                "error": {
                    "class": "configuration",
                    "code": "invalid_request",
                    "message": "runner request must be a JSON object",
                    "retryable": False,
                },
            }
        )
        return 2

    response = run_request(request)
    _write(response)
    return 0 if response.get("status") == "succeeded" else 1


def _write(value: dict[str, Any]) -> None:
    json.dump(value, sys.stdout, ensure_ascii=True, separators=(",", ":"))
    sys.stdout.write("\n")
    sys.stdout.flush()


if __name__ == "__main__":
    raise SystemExit(main())
