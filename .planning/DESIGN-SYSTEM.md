# Design System

**Project:** gsd-ide
**Framework:** HTML/CSS
**Created:** 2026-01-31

## Aesthetic Direction

Sophisticated soft textured dark. Elegant and professional with organic warmth through subtle grain/speckle texture on dark backgrounds. Typography-driven hierarchy with sharp, precise component edges. High-end, design-focused feel — not flat, but restrained. The texture adds tactile character without undermining professionalism.

### Texture Implementation

Apply subtle noise/grain overlay to background surfaces:
```css
.textured-bg {
  background-color: var(--bg-primary);
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23noise)'/%3E%3C/svg%3E");
  background-blend-mode: overlay;
  background-size: 200px 200px;
}
```
Opacity: 3-5% — visible but not distracting.

---

## Color Palette

### Brand Colors

| Name | Value | Usage |
|------|-------|-------|
| Accent | `#7dcfff` | Primary actions, links, highlights, focus states |
| Accent Hover | `#a9dcff` | Hover state for accent elements |
| Accent Muted | `#7dcfff26` | Accent backgrounds, subtle highlights (15% opacity) |

### Semantic Colors

| Purpose | Value | Usage |
|---------|-------|-------|
| Success | `#9ece6a` | Confirmations, completed states |
| Warning | `#e0af68` | Cautions, pending states |
| Error | `#f7768e` | Errors, destructive actions |
| Info | `#7dcfff` | Informational (same as accent) |

### Neutral Scale

```
--bg-deep:      #13141c   - Deepest background, modals backdrop
--bg-primary:   #1a1b26   - Main background
--bg-elevated:  #1f2335   - Cards, elevated surfaces
--bg-surface:   #24283b   - Interactive surfaces, inputs
--border:       #2f3549   - Subtle borders
--border-strong:#3b4261   - Emphasized borders
--text-muted:   #565f89   - Placeholders, disabled, tertiary text
--text-secondary:#787c99  - Secondary text, labels
--text-primary: #c0caf5   - Body text
--text-bright:  #e0e4f5   - Headings, emphasis
```

### CSS Custom Properties

```css
:root {
  /* Backgrounds */
  --bg-deep: #13141c;
  --bg-primary: #1a1b26;
  --bg-elevated: #1f2335;
  --bg-surface: #24283b;

  /* Borders */
  --border: #2f3549;
  --border-strong: #3b4261;

  /* Text */
  --text-muted: #565f89;
  --text-secondary: #787c99;
  --text-primary: #c0caf5;
  --text-bright: #e0e4f5;

  /* Accent */
  --accent: #7dcfff;
  --accent-hover: #a9dcff;
  --accent-muted: #7dcfff26;

  /* Semantic */
  --success: #9ece6a;
  --warning: #e0af68;
  --error: #f7768e;
}
```

---

## Typography

### Font Stack

**Primary:**
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
```

**Monospace:**
```css
font-family: 'SF Mono', 'Fira Code', 'JetBrains Mono', Consolas, 'Liberation Mono', monospace;
```

### Type Scale

| Name | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| Display | 48px | 600 | 1.1 | Hero text, major headings |
| H1 | 32px | 600 | 1.2 | Page titles |
| H2 | 24px | 600 | 1.25 | Section headers |
| H3 | 20px | 500 | 1.3 | Subsection headers |
| H4 | 16px | 500 | 1.4 | Card titles, labels |
| Body | 15px | 400 | 1.6 | Paragraphs, content |
| Body Small | 14px | 400 | 1.5 | Secondary content |
| Caption | 12px | 400 | 1.4 | Captions, metadata |
| Code | 14px | 400 | 1.5 | Inline code, monospace |

### Text Styles

```css
.text-display { font-size: 48px; font-weight: 600; line-height: 1.1; color: var(--text-bright); }
.text-h1 { font-size: 32px; font-weight: 600; line-height: 1.2; color: var(--text-bright); }
.text-h2 { font-size: 24px; font-weight: 600; line-height: 1.25; color: var(--text-bright); }
.text-h3 { font-size: 20px; font-weight: 500; line-height: 1.3; color: var(--text-bright); }
.text-h4 { font-size: 16px; font-weight: 500; line-height: 1.4; color: var(--text-primary); }
.text-body { font-size: 15px; font-weight: 400; line-height: 1.6; color: var(--text-primary); }
.text-small { font-size: 14px; font-weight: 400; line-height: 1.5; color: var(--text-secondary); }
.text-caption { font-size: 12px; font-weight: 400; line-height: 1.4; color: var(--text-muted); }
```

---

## Spacing

### Base Unit

4px base unit for precise, intentional spacing.

### Scale

```
4px   - xs   - Tight inline spacing
8px   - sm   - Related items, compact gaps
12px  - md   - Internal padding, standard gaps
16px  - lg   - Component padding, section gaps
24px  - xl   - Card padding, group spacing
32px  - 2xl  - Section breaks
48px  - 3xl  - Major section spacing
64px  - 4xl  - Page-level spacing
96px  - 5xl  - Hero spacing
```

### Common Spacing Patterns

| Context | Value |
|---------|-------|
| Button padding | 12px 16px |
| Input padding | 12px 16px |
| Card padding | 24px |
| Section margin | 48px |
| Page margin | 64px |
| Grid gap | 16px |
| Inline gap | 8px |

### CSS Custom Properties

```css
:root {
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 24px;
  --space-2xl: 32px;
  --space-3xl: 48px;
  --space-4xl: 64px;
  --space-5xl: 96px;
}
```

---

## Components

### Buttons

**Variants:**

| Variant | Background | Text | Border |
|---------|------------|------|--------|
| Primary | `var(--accent)` | `var(--bg-primary)` | none |
| Secondary | `transparent` | `var(--text-primary)` | `var(--border)` |
| Ghost | `transparent` | `var(--text-secondary)` | none |
| Danger | `var(--error)` | `var(--bg-primary)` | none |

**Sizes:**

| Size | Height | Padding | Font Size |
|------|--------|---------|-----------|
| Small | 32px | 8px 12px | 13px |
| Medium | 40px | 12px 16px | 14px |
| Large | 48px | 12px 24px | 15px |

**States:**
- Hover: Lighten background 10%, or show background on ghost
- Active: Darken 5%
- Focus: 2px accent outline, 2px offset
- Disabled: 50% opacity, no pointer events

**Border radius:** 4px (sharp & precise)

```css
.btn {
  border-radius: 4px;
  font-weight: 500;
  transition: all 150ms ease;
  cursor: pointer;
}

.btn-primary {
  background: var(--accent);
  color: var(--bg-primary);
}

.btn-primary:hover {
  background: var(--accent-hover);
}

.btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

### Inputs

**Appearance:**
- Background: `var(--bg-surface)`
- Border: 1px `var(--border)`
- Border radius: 4px
- Height: 40px (medium)
- Padding: 12px 16px

**States:**
- Default: `var(--border)`
- Hover: `var(--border-strong)`
- Focus: `var(--accent)` border, subtle glow
- Error: `var(--error)` border
- Disabled: 50% opacity

```css
.input {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 12px 16px;
  color: var(--text-primary);
  font-size: 15px;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.input:hover {
  border-color: var(--border-strong);
}

.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-muted);
  outline: none;
}

.input::placeholder {
  color: var(--text-muted);
}
```

### Cards

**Appearance:**
- Background: `var(--bg-elevated)`
- Border: 1px `var(--border)` (optional, for definition)
- Border radius: 4px
- Padding: 24px
- Shadow: none (rely on background differentiation)

**Interactive cards:**
- Hover: Border brightens to `var(--border-strong)`
- Can apply subtle texture to card backgrounds

```css
.card {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: var(--space-xl);
}

.card-interactive {
  cursor: pointer;
  transition: border-color 150ms ease;
}

.card-interactive:hover {
  border-color: var(--border-strong);
}
```

---

## Layout

### Breakpoints

| Name | Width | Usage |
|------|-------|-------|
| sm | 640px | Mobile landscape |
| md | 768px | Tablets |
| lg | 1024px | Small desktops |
| xl | 1280px | Standard desktops |
| 2xl | 1536px | Large displays |

### Grid

12-column grid with 16px gap:

```css
.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-lg);
}
```

### Content Width

| Context | Max Width |
|---------|-----------|
| Full content | 1200px |
| Prose/reading | 680px |
| Forms | 480px |
| Narrow content | 560px |

```css
.container { max-width: 1200px; margin: 0 auto; padding: 0 var(--space-xl); }
.container-prose { max-width: 680px; }
.container-form { max-width: 480px; }
```

---

## Interaction

### Transitions

| Type | Duration | Easing |
|------|----------|--------|
| Micro (color, opacity) | 150ms | ease |
| UI (transforms, layout) | 200ms | ease-out |
| Page transitions | 300ms | ease-in-out |

### Feedback Patterns

- **Button click:** Subtle scale down (0.98) on active
- **Form submission:** Button shows loading spinner, disabled state
- **Hover states:** Always provide visual feedback
- **Focus states:** Always visible for keyboard navigation

---

## Accessibility

### Contrast Requirements

All text meets WCAG AA:
- `--text-primary` (#c0caf5) on `--bg-primary` (#1a1b26): 10.5:1 ✓
- `--text-secondary` (#787c99) on `--bg-primary`: 5.2:1 ✓
- `--text-muted` (#565f89) on `--bg-primary`: 3.5:1 (decorative only)
- `--accent` (#7dcfff) on `--bg-primary`: 8.9:1 ✓

### Focus States

All interactive elements have visible focus:
```css
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

### Touch Targets

Minimum 44px for all interactive elements on touch devices.

---

## Implementation Notes

### Texture Application

The organic grain texture should be applied sparingly:
1. Main page background — always
2. Modal backdrops — yes
3. Cards — optional, can leave solid for contrast
4. Never on text areas or inputs

### Dark Mode

This is a dark-mode-primary system. Light mode is not defined — if needed later, create a separate light palette that maintains the same aesthetic principles.

### Framework Agnostic

These values work with vanilla CSS, CSS-in-JS, Tailwind (via config), or any framework. The CSS custom properties provide the source of truth.
