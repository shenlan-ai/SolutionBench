# Spec Delta

## MODIFIED Requirements

### Requirement: Focus, hover, and disabled states

Interactive states SHALL remain visually distinct with the shared accent, surface, and border tokens while retaining non-color cues. Every interactive container SHALL explicitly define the foreground and icon treatment of its child labels, and resource row hover SHALL use a restrained surface change without applying a new background to descendant content.

#### Scenario: Focus a control

- **WHEN** a keyboard user focuses a button, input, select, checkbox, or link
- **THEN** a visible focus indication using the shared accent SHALL be shown

#### Scenario: Interact with a resource row

- **WHEN** a user hovers, selects, or focuses a resource row
- **THEN** the row SHALL show a stable surface or accent transition
- **AND** primary and secondary text SHALL remain readable against the row surface
- **AND** descendant icons and labels SHALL NOT receive a separate dark background
- **AND** the resource name and detail affordance SHALL remain readable

#### Scenario: Interact with navigation

- **WHEN** a user hovers or focuses a navigation item
- **THEN** the label and icon SHALL use the active interaction token for the navigation surface
- **AND** stale global hover colors SHALL not apply to nested labels

#### Scenario: Select a resource row

- **WHEN** a row is selected
- **THEN** its selected surface SHALL remain distinct from hover
- **AND** selection SHALL remain visible through surface, border, or accent treatment
