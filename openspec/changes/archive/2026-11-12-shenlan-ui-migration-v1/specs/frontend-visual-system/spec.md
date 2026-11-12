# Spec Delta

## ADDED Requirements

### Requirement: Shenlan UI primary visual system

The `web-workbench` SHALL use `@shenlan/ui` as its primary component and token source for shared controls while preserving the Graphite Ledger page hierarchy, typography roles, neutral surfaces, compact content geometry and semantic status communication.

#### Scenario: Render shared controls

- **WHEN** a primary route, editor, dialog or drawer renders a shared button, input, select, checkbox, switch, table, tab, tooltip, progress or feedback control
- **THEN** the control SHALL inherit `@shenlan/ui` workbench theme, surface, typography and state behavior through the shared adapter
- **AND** page-specific styles SHALL NOT create a second visible component skin

#### Scenario: Preserve content hierarchy

- **WHEN** the primary component library changes
- **THEN** page title, section title, body, label, helper, table metadata and code typography SHALL retain their semantic relationships
- **AND** all visible regular text SHALL remain at least `4.5:1`
- **AND** tables, panels, editors and overlays SHALL keep compact content radii rather than becoming pill-shaped surfaces

### Requirement: Shenlan UI controls use compact component-library geometry

The `web-workbench` SHALL use the target library's frozen compact geometry for text buttons, fields, selects, tabs, segmented controls, navigation items, compact filters and status badges, SHALL keep content surfaces within their distinct compact radius roles, and SHALL preserve a stable circular box only where the Design Freeze defines an icon-only circular action.

#### Scenario: Equivalent controls share target-library geometry

- **WHEN** the user visits a primary route, Drawer or Dialog
- **THEN** equivalent interactive controls SHALL use the same target-library height and radius role
- **AND** page-specific styles SHALL NOT alternate between the target-library rectangle and a second pill or circular skin

#### Scenario: Content and controls remain distinguishable

- **WHEN** a page combines tables, panels, editors, fields and actions
- **THEN** content surfaces SHALL retain their compact content radii
- **AND** interactive controls SHALL remain distinguishable through the frozen target-library action or control geometry

#### Scenario: State changes preserve control containment

- **WHEN** a control enters hover, focus, pressed, selected, disabled or pending state
- **THEN** its radius, height, label and icon slots SHALL remain stable within 1 CSS pixel
- **AND** labels, icons, spinners and focus indicators SHALL remain visible and inside the control

## REMOVED Requirements

### Requirement: Interactive controls use circular-first geometry
**Reason**: The approved `@shenlan/ui` migration replaces the legacy circular-first control skin with the target library's compact action and control geometry.
**Migration**: Use the shared `@shenlan/ui` adapters and the Design Freeze radius roles; preserve circular geometry only for approved icon-only actions.

### Requirement: Content surfaces keep compact workbench geometry
**Reason**: Replaced by the target-library geometry requirement, which covers both content surfaces and interactive controls without prescribing a pill/circular distinction.
**Migration**: Validate content and control radii against the `@shenlan/ui` Design Freeze and shared component recipes.

### Requirement: Shared visual roles remain consistent across pages
**Reason**: Replaced by the Shenlan UI primary visual system and compact control geometry requirements.
**Migration**: Use shared target-library adapters so page, Drawer and Dialog variants inherit the same theme, height, slots and state pairs.
