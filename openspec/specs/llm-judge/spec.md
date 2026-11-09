# llm-judge Specification

## Purpose
为开放式生成、摘要、抽取和结构化输出提供版本化、可校准且能表达不确定性的 LLM Judge 能力。

## Requirements

### Requirement: Versioned rubrics

The system SHALL persist immutable Rubric revisions that define dimensions, descriptions, scales, weights, hard-fail conditions, prompt templates, and expected structured output.

#### Scenario: Rubric revision is immutable

- **WHEN** a Rubric is updated
- **THEN** the system SHALL create a new revision and SHALL preserve the revision used by earlier judge results

#### Scenario: Invalid judge output is rejected

- **WHEN** a judge response does not satisfy the rubric output contract
- **THEN** the result SHALL be marked invalid and SHALL preserve the raw response and validation error

### Requirement: Pointwise and pairwise judging

The system SHALL support pointwise rubric scoring and pairwise candidate comparison with position randomization and multiple judge executions.

#### Scenario: Pairwise positions are randomized

- **WHEN** a pairwise judge request is executed with a deterministic seed
- **THEN** the presentation order SHALL be reproducible and the stored result SHALL record the original candidate positions

#### Scenario: Multiple judges produce consensus

- **WHEN** a policy configures multiple judge solutions or samples
- **THEN** the result SHALL preserve every vote, compute a consensus verdict, and expose disagreement

### Requirement: Human calibration

The system SHALL compare judge verdicts with available human decisions and report agreement, confusion counts, sample size, and an insufficient-sample state.

#### Scenario: Calibration is reported

- **WHEN** a Run has both Judge results and completed human reviews for the same Cases
- **THEN** the judge report SHALL expose agreement and disagreement examples without replacing the human verdict

#### Scenario: Judge score is not absolute truth

- **WHEN** calibration evidence is insufficient
- **THEN** the decision report SHALL label the Judge score as uncalibrated
