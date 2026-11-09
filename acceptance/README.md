# Acceptance Governance

Acceptance records what must be true for a behavior to be accepted and links each criterion to its specification, implementation, tests, and evidence.

## Files

- `registry.yaml`: active and historical acceptance criteria.
- `traceability.yaml`: relationships between criteria and delivery artifacts.
- `evidence/`: immutable reports, test output summaries, screenshots, benchmark summaries, and review records.

## Change Levels

- Green: test mappings and evidence links may be updated directly.
- Yellow: acceptance criteria, public interfaces, and observable behavior require explicit confirmation.
- Red: security, authentication, deletion semantics, release gates, and irreversible migrations require explicit approval.

## Versioning

Criteria use stable IDs in the form `ACC-<DOMAIN>-<NUMBER>@<VERSION>`. Published criteria are immutable. A behavior change creates a new version and records the replacement relationship instead of silently editing prior criteria.

Every active or proposed criterion must have at least one traceability entry and a deterministic verification method.

## Status

- `active`: the behavior is implemented and verified.
- `proposed`: the criterion defines the target behavior but implementation or evidence is still pending.
- `superseded`: the criterion is retained for history and is replaced by a newer version.

The Go migration uses proposed version 2 foundation criteria. Existing version 1 evidence remains historical and must not be treated as evidence that the Go implementation is complete.
