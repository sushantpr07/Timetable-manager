# dayleaf Design System

## Purpose

The public page introduces a lightweight timetable, then takes visitors directly into the working planner. The interface should feel clear, calm, practical, and welcoming without making productivity promises or implying that progress must be constant.

## Visual direction

Use an editorial, warm-minimal direction: an off-white canvas, deep botanical green, small lime accents, restrained borders, and generous whitespace. Pair a crisp system sans serif for interface text with a classic serif italic for a small amount of emphasis. Product imagery should be real interface UI built with HTML and CSS, not a stock illustration or a fabricated customer story.

## Tokens

- Canvas: `#f7f8f4`
- Primary surface: `#ffffff`
- Main text: `#1d3027`
- Secondary text: `#65736b`
- Primary action: `#236c4d`
- Soft green surface: `#eef3ed`
- Accent: `#c8e7a1`
- Borders: `#e3e8df`
- Sans: `system-ui, -apple-system, 'Segoe UI', sans-serif`
- Editorial serif: `Georgia, 'Times New Roman', serif`
- Content width: `1200px` maximum
- Corner radii: 8px controls, 12px cards, 14px product preview
- Motion: 200ms hover transitions; disable motion when `prefers-reduced-motion` is set

## Page structure

1. Header with brand, section links, and a direct planner action.
2. Hero with one clear value statement, one primary CTA, local-storage reassurance, and an illustrative product preview.
3. Three short benefits, followed by feature cards and a three-step explanation.
4. Closing CTA and concise footer.

## Components and behavior

- Primary CTA is a filled green button with a clear action label. All planner CTAs link to `app.html`.
- Navigation links scroll to page sections; planner navigation opens the app directly.
- Cards use a thin neutral border and white surface. Hover elevation is subtle and never required to identify an interactive element.
- The product preview is decorative and labelled for assistive technology; key product actions are real links elsewhere on the page.
- Use semantic header, nav, main, section, article, and footer elements. Maintain visible focus styles and readable contrast.

## Responsive behavior

- At 760px and below, collapse the header links, stack the hero and preview, and stack feature cards.
- At 420px and below, simplify the miniature preview and stack hero actions.
- Preserve comfortable side gutters and avoid horizontal overflow at every width.

## Content voice

Use short, direct, non-judgmental language. Describe what the app does and where data is stored. Avoid motivational pressure, exaggerated claims, invented customer evidence, and ambiguous account or sync promises.

## References

- Dribbble weekly-dashboard search: use the clear dashboard framing and compact data presentation as broad visual inspiration; do not reproduce a specific shot.
- VoltAgent `awesome-design-md`: use the documented practice of defining tokens, layout, components, and responsive behavior in a project-level design contract.
- This project's existing dark green timetable UI and static, browser-local behavior remain the product source of truth.
