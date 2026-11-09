## ADDED Requirements

### Requirement: Shared button pending lifecycle

The Web application SHALL provide one shared pending lifecycle for clickable text buttons, icon-and-text buttons, icon-only buttons, toolbar actions, and form actions.

#### Scenario: Activate an asynchronous action

- **WHEN** a user activates a button whose action is pending
- **THEN** the button SHALL expose an `aria-busy` state and a visible spinner
- **AND** a text or icon-and-text button SHALL retain its original visible action label
- **AND** an icon-only button SHALL retain its accessible name
- **AND** the pending action SHALL prevent duplicate activation

#### Scenario: Complete or fail an asynchronous action

- **WHEN** the pending action settles successfully, fails, or is cancelled
- **THEN** the button SHALL restore its original visual state, label, focus semantics, and activation behavior
- **AND** a failure SHALL remain available to the surrounding workflow for its normal error presentation

#### Scenario: Leave during an asynchronous action

- **WHEN** a button unmounts because its route, drawer, or dialog closes before its action settles
- **THEN** the application SHALL NOT update state for the unmounted button
- **AND** a later rendered instance SHALL begin without residual pending state

