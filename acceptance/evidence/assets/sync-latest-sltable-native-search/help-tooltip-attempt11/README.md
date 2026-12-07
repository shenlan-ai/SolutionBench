# Contextual Help Tooltip Evidence

## Defect

The reported tooltip rendered a dark inner text panel with its own padding inside the native white tooltip surface. The result looked like a white outer shell surrounding a second black tooltip.

`before-user-report.png` is the user-provided reproduction.

## Implemented Surface

- One `SlTooltip` surface only.
- White `--surface` background with no background image.
- Dark `--ink` text.
- Transparent, borderless `.help-tooltip-content` scrolling slot.
- Native tooltip radius, border and restrained shadow retained.
- Collapsed sidebar tooltips remain dark and are not targeted by this recipe.

## Captures

`tasks-help-tooltip-{zh-CN,en}-{1280x720,1440x900,1920x1080}.png` capture the corrected help surface in Chromium.

`observations.json` records the computed background, foreground, content surface, contrast, viewport containment and document overflow for all six captures. Every sample measured `rgb(255, 255, 255)` behind `rgb(23, 23, 23)` text at `17.93:1`, with a transparent content background.

## Focused Checks

- Vitest: `23 files / 95 tests` passed.
- Chromium: contextual help, long-content scrolling and unchanged collapsed-sidebar dark tooltip passed `3/3`.
- Lint: `0 errors`, `4` existing warnings.
- Typecheck, production build, Web design-system check and OpenSpec strict validation passed.
