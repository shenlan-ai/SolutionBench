# Spec Delta

## ADDED Requirements

### Requirement: Composite controls render one visible focus boundary

The Web application SHALL render focus feedback for `LibrarySearchField` and `LibrarySelect` on the outer visible control boundary and SHALL NOT draw a second outline, border, or focus shadow on internal children.

#### Scenario: Focus a search field with the mouse

- **WHEN** the user clicks the text input inside `LibrarySearchField`
- **THEN** the rounded outer group SHALL show the focus indication
- **AND** the inner input SHALL not render an outline, border, or focus box-shadow
- **AND** no vertical focus line SHALL appear at the input boundary

#### Scenario: Focus a search or select control with the keyboard

- **WHEN** the user reaches `LibrarySearchField` or `LibrarySelect` with Tab
- **THEN** exactly one focus boundary SHALL be visible around the outer control
- **AND** internal values, icons, and clear controls SHALL not create a separate rectangle

#### Scenario: Focus the search clear button

- **WHEN** the clear button receives focus
- **THEN** the outer search field focus ring SHALL remain visible
- **AND** the button SHALL not draw an overlapping outline, border, or focus shadow
