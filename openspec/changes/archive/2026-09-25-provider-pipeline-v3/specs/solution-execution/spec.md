# Spec Delta

## ADDED Requirements

### Requirement: Declarative cloud API adaptation

Solutions SHALL be able to adapt cloud APIs through built-in signing strategies, resource transforms, response pipelines, and JSONPath mapping without introducing a new ProviderType.

#### Scenario: Cloud OCR solution uses one HTTP provider

- **WHEN** an OCR solution selects AWS, Google, Tencent, Alibaba, or Azure-style signing and response processing
- **THEN** it SHALL continue to execute through `provider=http` with a single communication template
