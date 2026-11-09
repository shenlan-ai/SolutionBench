# Spec Delta

## ADDED Requirements

### Requirement: Built-in SolutionTemplate parameter set

The built-in template registry SHALL expose HTTP JSON, OpenAI Compatible Chat, and Isolated Python Code as `version: 1` SolutionTemplates that surface the request, prompt, model, and runtime parameters their providers already support, and SHALL split every template's parameters into basic and advanced groups.

#### Scenario: Discover built-in templates

- **WHEN** a user lists built-in SolutionTemplates
- **THEN** exactly one revision SHALL be available for each of `http-json`, `openai-compatible-chat`, and `python-code`
- **AND** each built-in revision SHALL be `version: 1`
- **AND** each parameter SHALL declare whether it is basic or advanced

#### Scenario: Instantiate HTTP JSON

- **WHEN** a user provides `url`, `response_path`, and optional request settings
- **THEN** the resolved Solution SHALL preserve those values in its immutable manifest
- **AND** the input mapping SHALL use the whole Case input rather than only `case.input.text`
- **AND** the template SHALL expose `method`, `headers`, `query`, `request_body`, `timeout_seconds`, `max_retries`, and `allow_network` as advanced parameters
- **AND** the resolved Runtime SHALL carry the selected request timeout

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** a user provides a system prompt, model settings, or an API key reference
- **THEN** the manifest SHALL contain the prompt and model settings
- **AND** a non-empty API key value SHALL be a `secret://` reference
- **AND** an omitted API key SHALL stay empty so unauthenticated local endpoints remain supported
- **AND** the provider-specific fallback classification prompt SHALL not be relied on
- **AND** `temperature`, `max_tokens`, `response_format`, `timeout_seconds`, and `max_retries` SHALL be advanced parameters

#### Scenario: Instantiate Isolated Python Code

- **WHEN** a user provides code and runtime limits
- **THEN** the resolved Solution Runtime SHALL contain the selected timeout, memory, CPU, output field, and network allowlist
- **AND** the `code` parameter description SHALL state the `run(input) -> dict` entry point, the Case input argument, and the JSON object return contract
- **AND** `dependencies` and `allow_network` SHALL be advanced parameters

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** a user provides a numeric parameter outside its declared minimum or maximum
- **THEN** instantiation SHALL fail with a readable message naming the parameter and the violated bound

### Requirement: Advanced template parameters stay out of the primary form

The Web Solution authoring form SHALL render basic template parameters directly and SHALL keep advanced parameters, including `allow_network`, inside a collapsed advanced section.

#### Scenario: Open the Solution authoring form

- **WHEN** a user opens the Solution creation drawer for a built-in template
- **THEN** basic parameters SHALL be visible without expanding anything
- **AND** advanced parameters SHALL stay hidden until the advanced section is expanded
