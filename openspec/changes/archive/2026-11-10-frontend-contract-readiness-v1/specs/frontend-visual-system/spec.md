## ADDED Requirements

### Requirement: Readable semantic status text

The Web application SHALL keep every visible success, warning, danger, and informational status label, message, icon, and bordered action readable against its actual surface.

#### Scenario: Render semantic status text

- **WHEN** success, warning, danger, or informational state text renders on a semantic soft surface
- **THEN** every visible regular-size text pair SHALL meet at least a 4.5:1 contrast ratio
- **AND** essential icons and borders SHALL meet at least a 3:1 contrast ratio
- **AND** the status SHALL include a localized label or another non-color semantic cue

#### Scenario: Use a destructive action

- **WHEN** a destructive button or failure message renders in default, hover, focus, pending, or disabled state
- **THEN** its text, icon, spinner, border, and focus indicator SHALL use the paired state foreground and effective background
- **AND** the state SHALL remain distinguishable without relying on color alone

