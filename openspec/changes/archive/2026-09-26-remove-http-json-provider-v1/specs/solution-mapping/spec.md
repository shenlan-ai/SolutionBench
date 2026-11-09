# Spec Delta

## MODIFIED Requirements

### Requirement: Provider 统一使用映射
OpenAI Compatible, generic HTTP, and Python code Providers SHALL consume mapped input and produce raw output that is normalized through the same mapping semantics.

#### Scenario: 同一 Task 的多个 Solution
- **WHEN** multiple Solutions use different request or response formats for the same Task
- **THEN** each Solution can define an independent mapping that produces the same canonical output shape for metrics
