# Packages

- `core/`: Go domain models and platform services.
- `contracts/`: JSON Schema, OpenAPI, Runner protocol, and shared contracts.
- `sdk-go/`: Go client for the Platform API.
- `sdk-python/`: Python user SDK for the Platform API.
- `cli/`: Go `solutionbench` command.
- `dev/`: Go repository-only `solutionbench-dev` tooling.

Keep packages independently importable and preserve an acyclic dependency graph.
