# Design

## Context

The workbench already renders global feedback in three inconsistent shapes:

- inline API-unavailable banners in the application shell and Overview;
- an inline Plan execution acknowledgement;
- inline schedule action success and error messages.

`@shenlan/ui@0.1.0-alpha.0` already exposes `SlAlert`, `SlAlertStack` and the `liquid-glass` material. The stack supports stacked presentation, hover/focus/touch expansion, per-message timers and timer pausing while expanded. The application needs one owner for queue policy, default duration and cross-route mounting.

## Goals / Non-Goals

**Goals:**

- Provide one `useAlerts()` API for global operation feedback.
- Mount one notification viewport above routed pages and Drawers without remounting on navigation.
- Default every message to 5000ms and preserve pause/expand behavior.
- Keep newest messages at the front and cap the queue at 5 by evicting the oldest.
- Use the target library Alert component and liquid-glass material rather than a second toast system.
- Preserve semantic roles, readable text, explicit close controls and reduced-motion behavior.

**Non-Goals:**

- No migration of field validation, content load errors, empty states or missing-resource states into transient notifications.
- No backend notification policy change. The existing schedule `notification_policy` remains a server concern and is not replaced by this UI queue.
- No new mobile support promise or touch-first layout.
- No component-library source change; the required stack and material already exist.

## Decisions

### Use SlAlertStack inside an application-owned notification provider

`AlertProvider` SHALL own the message array and expose `notify` and `dismiss`. It SHALL render `SlAlertStack` once around the router so messages survive route changes and appear above routed Drawers.

When a modal Dialog or Drawer is open, the same stack SHALL be portaled into the active `role="dialog"` element. React Aria marks content outside a modal focus scope as `inert`; keeping the stack in the application root would make visible notifications non-interactive. Moving only the rendering target preserves the queue and timers while keeping close controls and keyboard focus inside the active modal boundary.

Alternative considered: use the component library's toast provider. Rejected because the requested visual and interaction primitive is the Alert component and `SlAlertStack` already provides the requested stack, expansion and timer behavior.

### Apply queue policy at the provider boundary

New messages SHALL be prepended. The provider SHALL retain `messages.slice(0, 5)`, so the newest message is the visible front card and the fifth-oldest is removed when another message arrives. Every message SHALL default to `duration: 5000`, `material: "liquid-glass"`, `entrance: "slide-down"`, `motionPreset: "calm"` and `dismissible: true` unless a caller explicitly overrides a supported visual option.

An optional dedupe key SHALL replace an existing message with the same key. This prevents the persistent workspace query error from enqueueing duplicates during rerenders and React Strict Mode effect checks.

### Keep contextual failures in place

Form validation and data-dependent blockers SHALL remain adjacent to the affected field or content. Moving them to an auto-expiring overlay would remove the explanation from the control that needs correction. Global operation outcomes and persistent connectivity notices SHALL use the shared Alert queue.

### Use a fixed safe-area viewport with liquid-glass surfaces

The application viewport SHALL be fixed to the top-right with a 390px maximum width and viewport-safe insets. Each Alert SHALL use `liquid-glass`, a semantic tone, a 16px notification radius and a near-opaque semantic tint to preserve text contrast over arbitrary page content.

Alternative considered: stack ordinary white Alerts without the library material. Rejected because the user explicitly requested liquid glass and an Apple-native notification character.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Preset / existing system: existing SolutionBench monochrome workbench with semantic status colors
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory:
  - Application shell on every route: global Alert viewport and connectivity feedback.
  - `/overview`: workspace API failure feedback moves from the page body to the global viewport.
  - `/plans` and `/plans/$planId`: Plan execution accepted and failed feedback moves from the routed Drawer body to the global viewport.
  - `/schedules` and `/schedules/$scheduleId`: schedule disable/trigger feedback and action failures move from the catalog body to the global viewport.
- Page archetype mapping:
  - Shell-wide feedback overlay: shared application shell.
  - Overview and catalog pages: existing `workbench-overview` and `table-first-catalog` archetypes.
  - Plan and schedule actions: existing `routed-right-drawer` and `table-first-catalog` archetypes.
- Token changes: none in the project contract; the current change defines notification-only viewport geometry and a liquid-glass recipe.
- Component library and version: `@shenlan/ui@0.1.0-alpha.0`.
- Icon library: `lucide-react`, rendered by the target Alert per semantic tone.
- New component recipes:
  - `WorkbenchAlertStack`: application queue policy around target `SlAlertStack`.
  - `TopRightLiquidGlassAlert`: target `SlAlert` with `liquid-glass`, semantic tone, fixed viewport placement and 16px notification radius.
- Field row alignment: unchanged. Field-level validation and inline errors keep their current label/control/feedback geometry.
- Spacing hierarchy: unchanged for forms and content sections. Alert internals use target-library spacing; viewport inset is `16px-24px`, stack gap is target-library `--sl-space-3`.
- Control content slots: unchanged. Alert close control is supplied by the target library and preserves its accessible name and keyboard path.
- Action geometry and loading: unchanged. Global action buttons retain their shared pending lifecycle; Alert close controls remain icon-only with a localized accessible name.
- Text contrast:
  - Neutral and informational text use `text_primary` against a 92% `surface` glass tint.
  - Success text uses `success_text_target` against a 92% `success_surface` glass tint.
  - Warning text uses `warning_text_target` against a 92% `warning_surface` glass tint.
  - Danger text uses `danger_text_target` against a 92% `danger_surface` glass tint.
  - Titles, descriptions, icons and close controls use the same semantic foreground pair. All normal text targets at least 4.5:1 and essential icons at least 3:1.
- Interactive state colors:
  - Alert surface default uses the semantic glass tint and foreground.
  - Hover increases tint stability without changing foreground tokens.
  - Keyboard focus remains visible on the close control and expandable stack boundary.
  - Manual close uses the target close-control hover/focus state.
  - Disabled and pending states do not apply to Alert messages.
- Shell utility controls: unchanged; the viewport is global feedback and does not relocate navigation, language or refresh controls.
- State matrix coverage:
  - Single message, multiple messages, collapsed stack, hover expansion, keyboard focus expansion, manual close, timeout close, duplicate key replacement and queue overflow.
  - Neutral, success, warning and danger tones.
  - Initial and runtime reduced motion.
  - Long title and description wrapping without clipping.
- Responsive transformations:
  - Target desktop viewports: 1280x720, 1440x900, 1920x1080.
  - Viewport width is `min(390px, calc(100vw - 32px))`; expanded stack scrolls inside the viewport height when necessary.
  - Existing narrow compatibility remains active. No new mobile support promise is introduced.
- Copy and number format:
  - Message titles and descriptions use the active Chinese or English interface language.
  - User-authored names, execution IDs and server error text remain verbatim.
  - The component library supplies the localized close and notification-region names.
- Motion profile / intensity / coverage:
  - Profile `signature`, intensity `restrained`, coverage `web-workbench`.
  - Alert entrance uses the target library calm slide-down recipe; the viewport itself does not transform.
  - Stack expansion uses the target library continuous stack transition.
- Motion grammar and recipe mapping:
  - State: new feedback enters from the notification viewport's top edge.
  - Causality: hover/focus expands the actual stack and pauses active timers.
  - Result settlement: timeout/close removes the message without delaying the underlying business result.
  - Stack item transitions use the library's 140ms-scale motion tokens; no page-level entrance is replayed.
- Motion tokens and easing:
  - Reuse target-library calm/signature motion tokens and easing.
  - No new animation engine or page-level keyframe.
- Motion interruption and runtime reduced motion:
  - `latest_action_wins` applies to queue changes.
  - Runtime reduced motion settles Alert entrance and stack transforms immediately; content remains available.
- Motion performance budget and per-surface overrides:
  - Target 60fps, no primary long task above 50ms and CLS at or below 0.1.
  - The viewport is fixed and its stack is capped at 5, preventing unbounded backdrop/filter work.
  - Liquid-glass fidelity follows the target library's capability and performance fallbacks.
- Risk confirmations:
  - Alerts do not perform destructive actions.
  - Existing delete, publish and draft-loss confirmations remain unchanged.
  - Notification timeout never confirms or cancels a business operation.
- Approved design exceptions:
  - Contract field: `geometry.radii`.
  - Deviation: top-right notification Alerts use a 16px radius.
  - Reason: the user explicitly requested an Apple-native message-notification character and liquid-glass material.
  - Scope: only the global Alert notification viewport.
  - Approval: explicit user request in this change.
  - Verification: Chromium screenshots at all target desktop viewports plus computed radius/material checks.

## Risks / Trade-offs

- [Liquid glass can reduce contrast over arbitrary content] -> Use a 92% semantic tint beneath the library glass layers and verify effective text/background colors.
- [Persistent query errors can enqueue on every render] -> Use a stable dedupe key and reset it only after recovery.
- [Multiple alerts can obscure toolbar actions] -> Cap the queue at 5, keep the viewport narrow, and allow manual close.
- [Expanded stacks may exceed short viewports] -> Constrain the viewport height and scroll the stack internally.
- [Timers may surprise users during reading] -> Pause while pointer-hovered, keyboard-focused or expanded.

## Migration Plan

1. Freeze the queue, duration, viewport, material and contextual-error boundary in this change.
2. Add the application Alert provider and focused unit tests.
3. Mount the provider above the router and migrate existing global feedback call sites.
4. Update browser regression coverage and capture desktop evidence.
5. Run the repository verification path and hand off for independent frontend acceptance.

Rollback is limited to the Web notification provider, call sites and styles; no data migration is required.

## Open Questions

None that change the implementation.
