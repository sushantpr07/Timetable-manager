# Landing Page Plan

## Refined prompt

Create a polished, responsive public landing page for dayleaf, a lightweight timetable app. Use current Dribbble planner/dashboard work for broad visual inspiration and GitHub DESIGN.md references to define a clear, reusable design system. Keep the page specific to dayleaf: explain the product plainly, show a credible preview of the existing planner, and direct visitors into the app. Preserve the static, account-free, browser-local architecture; avoid external assets and services. Update the run instructions and make sure the page adapts cleanly to mobile.

## Goal

Add a modern public landing page for dayleaf while retaining the existing timetable as a static, account-free browser app.

## Decisions

- Keep the current timetable UI in `app.html`; make `index.html` the landing page.
- Use a calm editorial palette and a CSS-built planner preview so the page needs no image service, font CDN, or JavaScript framework.
- Make every primary call to action open the existing app directly.
- State clearly that tasks remain in local browser storage on this device.
- Record reusable visual rules in `DESIGN.md`.

## Work plan

- [x] Review current files and product behavior.
- [x] Review Dribbble dashboard examples and GitHub `DESIGN.md` guidance.
- [x] Define the landing-page visual language and responsive rules.
- [x] Preserve the existing app and add a public landing page.
- [x] Update run instructions and verify local links and external dependencies by inspection.

## Scope limits

No authentication, server, account claims, customer testimonials, analytics, or cloud sync are introduced. The planner continues to save data in browser local storage.
