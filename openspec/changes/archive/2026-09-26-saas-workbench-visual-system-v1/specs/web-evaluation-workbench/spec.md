# Spec Delta

## ADDED Requirements

### Requirement: Neutral business workbench visual system
The Web application SHALL use a restrained neutral palette with white and gray surfaces, near-black text and primary actions, neutral borders, and semantic colors only for status or validation.

#### Scenario: Primary page uses neutral hierarchy
- **WHEN** a primary resource, detail, authoring, or result page is rendered
- **THEN** white and neutral gray SHALL dominate the surfaces and black SHALL identify text hierarchy and primary actions

#### Scenario: Semantic color has state meaning
- **WHEN** success, warning, error, running, or informational state is displayed
- **THEN** color SHALL be accompanied by a label or icon and SHALL NOT be the only state indicator

#### Scenario: Decorative effects are absent
- **WHEN** the user browses any primary page
- **THEN** the interface SHALL NOT use gradients, glass effects, glow, decorative orbs, or non-functional animation

### Requirement: Information-first SaaS composition
The Web application SHALL prioritize page structure, hierarchy, alignment, density, and data organization over decorative cards or oversized presentation.

#### Scenario: Index page uses list or table
- **WHEN** comparable resources such as Tasks, templates, datasets, Solutions, or Runs are listed
- **THEN** the page SHALL use a dense table or structured list with stable columns and one primary action

#### Scenario: Detail page uses readable main and metadata regions
- **WHEN** a resource detail or authoring form is displayed
- **THEN** the primary content SHALL occupy a readable main region and metadata or secondary settings SHALL be visually subordinate

#### Scenario: Cards are used only for independent boundaries
- **WHEN** a page section does not represent a modal, menu, repeated independent item, or independent tool
- **THEN** it SHALL use spacing and structural rules instead of a floating rounded card

### Requirement: Stable responsive and accessible rendering
The Web application SHALL remain usable at 375px, 768px, 1024px, and 1440px widths and at 200% text scaling without page-level horizontal overflow, clipped content, hidden primary actions, or incoherent overlap.

#### Scenario: Narrow viewport
- **WHEN** the viewport is 375px wide
- **THEN** navigation, page header, filters, tables, forms, and action areas SHALL collapse to a single usable column or internal scroll container

#### Scenario: Text scaling
- **WHEN** browser text scaling is increased to 200%
- **THEN** labels, values, controls, and status copy SHALL remain readable without loss or overlap

#### Scenario: Keyboard navigation
- **WHEN** the user navigates with a keyboard
- **THEN** focus SHALL be visible, skip navigation SHALL be available, and menus or dialogs SHALL manage focus without trapping it

#### Scenario: Reduced motion
- **WHEN** the user enables reduced motion
- **THEN** non-essential transitions SHALL be removed while interaction feedback and content visibility remain intact
