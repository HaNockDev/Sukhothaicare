---
# app:start
name: Sukhothaicare · Clay ดินนวล
description: Warm clay surfaces lit from the top left for Sukhothaicare, a field app for survey staff.
# app:end
colors:
    ground: "#ebe6df"
    surface: "#f7f4ef"
    surface-hi: "#fbf9f6"
    well: "#e1dad1"
    ink: "#29241f"
    ink-2: "#574e45"
    ink-3: "#625950"
    danger: "#c2352a"
    danger-tint: "#f5d9d3"
    danger-ink: "#8f281f"
    warning: "#c98316"
    warning-tint: "#f4e1bd"
    warning-ink: "#7a4d05"
    success: "#2e8049"
    success-tint: "#d5e8d6"
    success-ink: "#1d6032"
    info: "#2f6daa"
    info-tint: "#d7e3ef"
    info-ink: "#22548a"
    # app:start
    accent: "#0a6cbf"
    on-accent: "#ffffff"
    accent-ink: "#085596"
    accent-tint: "#d6e4f1"
    accent-strong: "#0a6cbf"
    focus: "#0a6cbf"
    numeral: "#0a6cbf"
    # app:end
typography:
    # app:start
    display:
        fontFamily: "SaoChingCha, Anuphan, sans-serif"
        fontSize: "1.875rem"
        fontWeight: 700
        lineHeight: 1.2
    numeral:
        fontFamily: "SaoChingCha, Anuphan, sans-serif"
        fontSize: "clamp(5.5rem, 3rem + 14vw, 10rem)"
        fontWeight: 700
        lineHeight: 1
    # app:end
    headline:
        fontFamily: "Anuphan, -apple-system, Segoe UI, sans-serif"
        fontSize: "1.5rem"
        fontWeight: 600
        lineHeight: 1.3
    title:
        fontFamily: "Anuphan, -apple-system, Segoe UI, sans-serif"
        fontSize: "1.125rem"
        fontWeight: 600
        lineHeight: 1.35
    body:
        fontFamily: "Anuphan, -apple-system, Segoe UI, sans-serif"
        fontSize: "1rem"
        fontWeight: 400
        lineHeight: 1.6
    label:
        fontFamily: "Anuphan, -apple-system, Segoe UI, sans-serif"
        fontSize: "0.875rem"
        fontWeight: 600
        lineHeight: 1.4
    caption:
        fontFamily: "Anuphan, -apple-system, Segoe UI, sans-serif"
        fontSize: "0.75rem"
        fontWeight: 500
        lineHeight: 1.4
rounded:
    clay-xs: "12px"
    clay-sm: "18px"
    clay-md: "24px"
    clay-lg: "36px"
    clay-xl: "48px"
spacing:
    "1": "0.25rem"
    "2": "0.5rem"
    "3": "0.75rem"
    "4": "1rem"
    "5": "1.25rem"
    "6": "1.5rem"
    "8": "2rem"
    tap: "2.75rem"
components:
    button-primary:
        backgroundColor: "{colors.accent}"
        textColor: "{colors.on-accent}"
        rounded: "{rounded.clay-sm}"
        padding: "0.625rem 1.25rem"
        height: "2.75rem"
    button-secondary:
        backgroundColor: "{colors.surface-hi}"
        textColor: "{colors.ink}"
        rounded: "{rounded.clay-sm}"
        padding: "0.625rem 1.25rem"
        height: "2.75rem"
    button-danger:
        backgroundColor: "{colors.danger}"
        textColor: "#ffffff"
        rounded: "{rounded.clay-sm}"
        padding: "0.625rem 1.25rem"
        height: "2.75rem"
    button-ghost:
        textColor: "{colors.accent-ink}"
        padding: "0.625rem 0.75rem"
        height: "2.75rem"
    input:
        backgroundColor: "{colors.well}"
        textColor: "{colors.ink}"
        rounded: "{rounded.clay-sm}"
        padding: "0.625rem 1rem"
        height: "2.75rem"
    input-error:
        backgroundColor: "{colors.danger-tint}"
        textColor: "{colors.ink}"
    chip:
        backgroundColor: "{colors.surface-hi}"
        textColor: "{colors.ink}"
        rounded: "{rounded.clay-xs}"
        height: "2.75rem"
    chip-selected:
        backgroundColor: "{colors.well}"
        textColor: "{colors.accent-ink}"
    card:
        backgroundColor: "{colors.surface}"
        textColor: "{colors.ink}"
        rounded: "{rounded.clay-md}"
        padding: "1.25rem"
    sheet:
        backgroundColor: "{colors.surface}"
        rounded: "{rounded.clay-lg}"
        padding: "1.5rem"
    nav:
        backgroundColor: "{colors.surface}"
        rounded: "{rounded.clay-lg}"
        height: "4rem"
    pill-danger:
        backgroundColor: "{colors.danger-tint}"
        textColor: "{colors.danger-ink}"
        rounded: "{rounded.clay-xs}"
    pill-warning:
        backgroundColor: "{colors.warning-tint}"
        textColor: "{colors.warning-ink}"
        rounded: "{rounded.clay-xs}"
    pill-success:
        backgroundColor: "{colors.success-tint}"
        textColor: "{colors.success-ink}"
        rounded: "{rounded.clay-xs}"
    pill-info:
        backgroundColor: "{colors.info-tint}"
        textColor: "{colors.info-ink}"
        rounded: "{rounded.clay-xs}"
---

# Design System: Clay ดินนวล

This file is shared by floodguard and sukhothaicare. The floodguard copy is canonical. Lines between `app:start` and `app:end` markers belong to one app; everything else must match, which `floodguard/frontend/scripts/check-design-sync.mjs` checks. The tokens live in `src/styles/tokens.css`, the surface recipes in `src/styles/clay.css`.

## Overview

**Creative North Star: "ดินนวล" (kneaded clay)**

Every surface is a piece of soft, warm clay under one window light from the top left. Things you can press stand up from the ground and cast a shadow down and to the right. Things you type into, and things that are switched on, are pressed into the clay. A user reads the state of a control from its depth before reading its label.

Both apps are field tools used on phones, often outdoors, by officers, volunteers and survey staff. Density is moderate: one main task per screen on a phone, a full-width bento of cards on a desktop. The look stays quiet so that status colours, the SOS button and the accent carry the meaning.

The owner chose this variant ("A, ดินนวล") from three on the style tile on 2026-12-11. The plusher "ดินปั้น" and the crisper "ดินขาว" were rejected.

**Key Characteristics:**

- One warm base for both apps; each app adds one accent.
- No strokes anywhere. Edges come from fill contrast and shadow.
- Squircle corners on every clay surface.
- Raised means pressable. Pressed in means input, or on.
- Light mode only, with a font-size control from 80 to 140 percent.

## Colors

A warm, low-chroma clay base, one accent per app, and four status colours shared by both apps.

### Primary (per app)

<!-- app:start -->

**Display Font:** Anuphan (Sukhothaicare headings and numerals)

<!-- app:end -->

### Neutral

- **Ground** (#ebe6df): the page background behind every surface.
- **Surface** (#f7f4ef): cards, sheets, nav, dialogs.
- **Surface High** (#fbf9f6): buttons and chips at rest, one step closer to the light.
- **Well** (#e1dad1): inputs, the toggle track when off, the selected segment and chip.
- **Ink** (#29241f): body text and input text.
- **Ink 2** (#574e45): secondary text, captions, unselected icons.
- **Ink 3** (#625950): placeholders and hints. It still meets 4.5:1 on a well.

### Status

- **Danger** (#c2352a, tint #f5d9d3, ink #8f281f): SOS, delete, reject, field errors.
- **Warning** (#c98316, tint #f4e1bd, ink #7a4d05): waiting, unsynced, high risk.
- **Success** (#2e8049, tint #d5e8d6, ink #1d6032): done, approved, synced.
- **Info** (#2f6daa, tint #d7e3ef, ink #22548a): in progress, notices.

Pills, markers and charts use the same four. Text on a tint uses the matching ink colour.

### Contrast (measured on the style tile)

- Text on surface, ground and well: at least 4.5:1. Ink on surface is 14:1; ink 3 on a well is 4.9:1.
- Accent text (accent-ink) on surface, well and accent tint: at least 4.5:1.
- Focus ring, toggle-on track and numerals against their backgrounds: at least 3:1.
- Two boundaries are deliberately low: well against surface (1.26:1) and surface high against surface (1.04:1). Each such control carries a second cue: inputs always have a visible label, chips and buttons always have text.

### Named Rules

**The One Accent Rule.** Each app has one accent. A second accent colour is never added to tell sections apart; use status colours, icons or labels.

**The Status Means Status Rule.** Danger, warning, success and info appear only for real states. They are never decoration.

## Typography

**Body Font:** Anuphan (variable, self-hosted, Thai and Latin)

<!-- app:start -->

**Display Font:** SaoChingCha (floodguard headings and numerals), falling back to Anuphan

<!-- app:end -->

**Character:** Anuphan is a clear modern Thai sans with loops kept, easy to read in sunlight. The display face is used only for headings and numerals.

### Hierarchy

- **Display** (700, 1.875rem, 1.2): page titles.
- **Headline** (600, 1.5rem, 1.3): section titles and dialog titles.
- **Title** (600, 1.125rem, 1.35): card titles.
- **Body** (400, 1rem, 1.6): running text. Keep lines under about 70 characters on a desktop.
- **Label** (600, 0.875rem, 1.4): field labels, button text, nav labels.
- **Caption** (500, 0.75rem, 1.4): meta lines and units.
- **Numeral** (700, clamp(5.5rem, 3rem + 14vw, 10rem), 1): error pages only, in the numeral colour, with an `aria-label`.

### Named Rules

**The Root Size Rule.** Every text size is in rem, so the font-size control (80 to 140 percent on `html`) scales the whole UI. Input text never drops below 16px (`font-size: max(1rem, 16px)`), so iOS does not zoom on focus.

**The Whole Word Rule.** Thai labels never break inside a word. Nav and tab labels are capped at `clamp(11px, 0.75rem, 14px)`; app bars fold labels away at narrow widths instead of wrapping them.

## Layout

Mobile first. Under 768px the app is a column: top bar, scrolling content, and a floating bottom nav kept in normal flow inside a `100dvh` shell. From 768px a side rail replaces the bottom nav. From 1100px content becomes a full-width bento grid of cards; there is no narrow centred column.

Spacing uses Tailwind's 0.25rem steps. Common values: 0.75rem inside small controls, 1rem between fields, 1.25rem card padding, 1.5rem between sections, `--page-end-space` (1.5rem) at the end of every scroll area.

The top bar pads by `env(safe-area-inset-top)` for the Dynamic Island. The bottom nav and action bars pad by `max(12px, env(safe-area-inset-bottom))` for the Safari bottom bar and the home indicator. Grids use `minmax(0, 1fr)` tracks and auto-fit columns, so nothing widens a 360px screen at 140 percent text.

Tap targets are at least 44px (`--tap: 2.75rem`).

## Elevation & Depth

Depth is structural: it says what a thing is. There is one light source, at the top left. Each level is a pair: an outer shadow down and to the right, and an inset pair with a highlight at the top left and a shade at the bottom right. Pressed surfaces invert the inset pair.

### Shadow Vocabulary

- **raised-1** (`--sh-r1` + `--in-r1`): cards, stat tiles, list containers.
- **raised-2** (`--sh-r2` + `--in-r2`): buttons, chips, the FAB. Things you press.
- **floating** (`--sh-fl` + `--in-r1`): bottom nav, side rail, top bar, sheets, dialogs, popovers.
- **well** (`--in-well`, no outer shadow): inputs, search, the toggle track, the selected segment and chip.
- **flat** (none): the page ground and ghost buttons.
- **press** (`--sh-press` + `--in-press`): a raised-2 control while pressed.

Exact values are in `src/styles/tokens.css`. No component defines its own shadow.

Where `corner-shape` is missing (Safari today), the face is clipped with an SVG path, which would cut an outer box-shadow. So the outer shadow moves to the wrapping slot as `filter: drop-shadow()` (`--ds-*` tokens), and the inset pair stays on the face.

### Named Rules

**The Raised Means Pressable Rule.** Only things you can press are raised-2. A card is raised-1 and is not itself a button unless the whole card is the action.

**The Pressed Means Input Rule.** Wells are only for things you type into or things that are on or selected. A well is never decoration.

## Shapes

Every clay surface has squircle corners (`corner-shape: squircle`, close to iOS). Radii: 12px for chips, pills and small icon tiles; 18px for buttons and inputs; 24px for cards; 36px for sheets, dialogs and the nav; 48px for large hero cards. Nested radii follow `inner = outer - padding`.

Inner items inside a clay surface (segment options, list rows, icon chips) are not clipped one by one. They use a plain rounded rectangle, which also keeps their focus rings intact.

There are no strokes: no borders, no dividers drawn as lines. Group rows with spacing, or with a well behind them.

## Components

All components live in `src/components/ui/` and are the same file in both apps.

- **Clay**: the surface primitive. A face inside a slot; the slot holds layout, the focus ring and, in the fallback, the outer shadow. Use it for every squircle surface.
- **Button**: primary (accent fill), secondary (surface high), danger (danger fill, white text), ghost (no surface, accent ink), plain (no surface, for custom content). Sizes sm, md (44px) and lg. Loading keeps the width, shows a spinner and sets `aria-busy`.
- **IconButton**: 44px minimum, always with an `aria-label`.
- **Field and inputs**: a label above, the control as a well, then hint or error text linked by `aria-describedby`. An error turns the well danger-tint and adds a warning icon and danger-ink text. Number inputs are steppers.
- **Chip**: a raised-2 toggle (`aria-pressed`). Selected chips sink into a well with accent-ink text and a check icon.
- **SegmentedControl**: a well track with a raised option for the selected value; a radiogroup with arrow keys. Options wrap at large text sizes.
- **Toggle**: a well track; when on, the track fills with the strong accent and the knob stays raised.
- **Card, StatTile, Pill, Alert**: raised-1 surfaces and status tints. Stat tiles stack icon, value and label in one column so Thai labels never break.
- **Dialog, BottomSheet, ConfirmSheet**: native `<dialog>` on the top layer. On phones every dialog is a bottom sheet (top corners only, drag handle, at most 90dvh, inner scroll); from 768px it is a centred dialog. Escape and a backdrop tap close it; focus returns to the opener. A sheet never opens another sheet.
- **PageHeader, PageShell, ActionBar, NavBar, SideRail**: the shell pieces. Nav items are raised; the current item sinks into a well with accent-ink text.
- **PageState**: 403, 404, error, chunk error, offline and empty states, with a numeral or an illustration and one clear action.
- **Illustration**: local WebP art in the same top-left light (Fluent Emoji 3D for now, credited in `LICENSES/ASSETS.md`). Never used as a nav or button icon; UI icons are lucide.

### Motion

Pressing squishes a raised control: the shadow shrinks to the press pair and it moves 1px down over 150ms (`--ease-press`). Sheets slide up over about 220ms (`--ease-sheet`). Loaders are the only looping motion. Under `prefers-reduced-motion` all of it is off.

### Focus

Every focusable element shows a 2px ring in the focus colour with an offset. It is an outline, never a shadow, and it sits on the slot of a clay surface so the clip cannot cut it.

## Do's and Don'ts

**Do**

- Use the tokens and the `Clay` primitive for every surface.
- Give every input a visible label and every icon button an `aria-label`.
- Pair every status colour with a word or an icon.
- Check new screens at 360px wide and at 140 percent text.

**Don't**

- Draw borders, outlines or divider lines (the focus ring is the only outline).
- Add shadows that are not in the vocabulary, or a second light direction.
- Use gradients outside illustrations.
- Put a well where nothing can be typed or switched.
- Add a dark mode or a second accent.
- Use 3D illustrations as icons.
