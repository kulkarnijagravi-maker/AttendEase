---
name: "AttendEase Design System"
description: "A warm, refined editorial SaaS design system for student attendance tracking, pairing a warm off-white canvas (#FFFCF9) and crisp white cards with deep burgundy (#512B36) accents and warm beige (#F5EDE6) surfaces."
---

## Overview

AttendEase is built for university and college students who want calm, refined clarity over their class attendance. Inspired by editorial typography and warm, distraction-free productivity workspaces, the interface pairs a warm off-white canvas (`#FFFCF9`) and ivory/beige navigation surfaces (`#F5EDE6`) with crisp white cards (`#FFFFFF`), deep plum-charcoal typography (`#292329`), and deep burgundy (`#512B36`) accents.

Every surface prioritizes scannability in light mode only: generous whitespace, tabular numerals for attendance percentages and class ratios, and restrained semantic color (muted forest green for safe, warm amber for caution, muted brick red for critical) used strictly to communicate attendance standing.

## Colors

The palette is anchored by **Deep Burgundy** (`#512B36` as `primary`) and **Muted Burgundy** (`#914F60` as `primary-container`), softened by **Warm Beige** (`#F5EDE6` as `surface-container-low`) and **Dusty Rose** (`#C99A8E`) used sparingly for chart highlights and subtle accents on a **Warm Off-White Canvas** (`#FFFCF9`). Status colors—**Muted Forest Green**, **Warm Amber**, and **Muted Brick Red**—carry attendance thresholds (≥ 80% safe, 75–79% caution, < 75% critical) and are always paired with explicit text labels or icons.

```yaml
colors:
  brand-burgundy: "#512B36"
  brand-burgundy-muted: "#914F60"
  brand-dusty-rose: "#C99A8E"
  brand-warm-beige: "#F5EDE6"
  success: "#2D5A43"
  on-success: "#FFFFFF"
  success-container: "#E6EFEA"
  on-success-container: "#1F4230"
  warning: "#945B1A"
  on-warning: "#FFFFFF"
  warning-container: "#FBF1E4"
  on-warning-container: "#6B400F"
  light:
    primary: "#512B36"
    on-primary: "#FFFFFF"
    primary-container: "#914F60"
    on-primary-container: "#FFFFFF"
    secondary: "#914F60"
    on-secondary: "#FFFFFF"
    secondary-container: "#F5EDE6"
    on-secondary-container: "#512B36"
    tertiary: "#7A4B42"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#C99A8E"
    on-tertiary-container: "#292329"
    error: "#9B3636"
    on-error: "#FFFFFF"
    error-container: "#F9EAEA"
    on-error-container: "#702222"
    background: "#FFFCF9"
    on-background: "#292329"
    surface: "#FFFCF9"
    surface-dim: "#EAE0DC"
    surface-bright: "#FFFCF9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5EDE6"
    surface-container: "#EFE5DC"
    surface-container-high: "#EAE0DC"
    surface-container-highest: "#E2D6D1"
    on-surface: "#292329"
    surface-variant: "#F5EDE6"
    on-surface-variant: "#6B6165"
    outline: "#81767A"
    outline-variant: "#EAE0DC"
    inverse-surface: "#292329"
    inverse-on-surface: "#FFFCF9"
    inverse-primary: "#C99A8E"
    shadow: "#292329"
    scrim: "#292329"
  dark:
    primary: "#C99A8E"
    on-primary: "#292329"
    primary-container: "#914F60"
    on-primary-container: "#FFFFFF"
    secondary: "#C99A8E"
    on-secondary: "#292329"
    secondary-container: "#512B36"
    on-secondary-container: "#F5EDE6"
    tertiary: "#C99A8E"
    on-tertiary: "#292329"
    tertiary-container: "#7A4B42"
    on-tertiary-container: "#F5EDE6"
    error: "#E5A1A1"
    on-error: "#4A1818"
    error-container: "#702222"
    on-error-container: "#F9EAEA"
    background: "#1A1618"
    on-background: "#F5EDE6"
    surface: "#1A1618"
    surface-dim: "#1A1618"
    surface-bright: "#322A2E"
    surface-container-lowest: "#141012"
    surface-container-low: "#211C1E"
    surface-container: "#292329"
    surface-container-high: "#342C32"
    surface-container-highest: "#3E353C"
    on-surface: "#F5EDE6"
    surface-variant: "#342C32"
    on-surface-variant: "#C9BFC2"
    outline: "#81767A"
    outline-variant: "#3E353C"
    inverse-surface: "#F5EDE6"
    inverse-on-surface: "#292329"
    inverse-primary: "#512B36"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

AttendEase pairs **DM Sans** for refined, editorial headings and KPI figures with **Inter** for crisp, legible body copy and UI controls. **Source Code Pro** is reserved for course codes, exact ratios, and target formulas. All numeric attendance percentages and class counters use `tabular-nums` so values align cleanly during live increments.

```yaml
typography:
  display-lg:
    fontFamily: "DM Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "DM Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "DM Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "DM Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a persistent **240px left sidebar** on desktop (`lg:` and above) paired with a fluid main workspace constrained to `1200px` max-width. Below `lg`, the sidebar collapses into a slide-over navigation drawer triggered from a compact top bar. Cards and KPI grids follow CSS Grid with a strict `4px` / `8px` spacing scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Surface hierarchy relies on **warm tonal layering** and **thin warm-grey borders** rather than heavy drop shadows. The `#FFFCF9` canvas (`light-surface`) hosts `#FFFFFF` cards (`light-surface-container-lowest`) bounded by `1px` `light-outline-variant` (`#EAE0DC`) and a whisper-soft ambient shadow (`0 1px 3px rgba(41, 35, 41, 0.04)`). Interactive modals and dropdowns step up with a slightly deeper ambient shadow (`0 10px 30px rgba(41, 35, 41, 0.08)`). No glassmorphism or backdrop blur is used.

## Shapes

Corners are crisp and approachable: `8px` (`DEFAULT`) for buttons, inputs, and sidebar items; `12px` (`md`) for subject cards, KPI tiles, and chart panels; `16px` (`lg`) for modals and the authentication card; and `9999px` (`full`) for status pills and progress bars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile, like Linear's command-first UI. Quick state changes (`+Attended`, `-Attended`, hover highlights) resolve in `120ms`, while drawers and confirmation modals enter in `220ms` with a decelerating ease. Progress bar width updates transition smoothly over `200ms`. `prefers-reduced-motion` is respected across all transitions.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, encouraging, and precise. Copy never lectures students about missed classes; instead it states the math clearly (e.g., *"Attend 3 more classes in a row to reach 75%."*).
- **Capitalisation:** Sentence case for headings, labels, buttons, and sidebar navigation items (e.g., *"My subjects"*, *"Target calculator"*).
- **Terminology:** Consistently use **Subject** (not "Course" or "Module"), **Attended** and **Total classes**, and **Target** (for the 75% minimum threshold).
- **Button and action labels:** Verb-led and specific (*"Add subject"*, *"Continue with Google"*, *"Delete subject"*), never generic *"OK"* or *"Submit"*.
- **Empty, loading, and error states:** Every list and chart defines an explicit empty state with a clear next action, a skeleton loading state, and a recoverable error banner with a retry button.
- **Numbers:** Percentages display whole numbers by default (e.g., `80%`, `68%`) or one decimal when precision matters, always with `tabular-nums`. Ratios use `attended/total` (`24/30`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
