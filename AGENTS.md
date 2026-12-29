# Project Instructions — SimpleGame (Neon Tic-Tac-Toe)

## Core Rule: Always Ask Before Making Decisions

- **Never assume on ambiguous or open-ended choices.** Whenever a task involves a product, gameplay, visual/UX design, feature scope, or architecture decision, stop and ask the user before implementing.
- **Present clear options.** When multiple reasonable paths exist (e.g., gameplay rules, UI layout, themes/styling, data storage format, or introducing new dependencies/tools), give concise options with a brief recommendation and wait for the user's pick.
- **Confirm external and impactful actions.** Always get explicit user approval before:
  - Creating, editing, or closing GitHub issues, pull requests, or labels.
  - Pushing commits to GitHub or changing Git remotes/history.
  - Deleting files or making breaking structural refactors.
- **Stay strictly within agreed scope.** Do not add unrequested features, extra files, or speculative refactors without asking first.

## Project Conventions

- **Stack:** Vanilla HTML, CSS, and JavaScript (`index.html`, `styles.css`, `js/`) with no build step or external runtime dependencies. Ask before introducing any frameworks, bundlers, or npm packages.
- **Accessibility & Polish:** Preserve keyboard navigation (`1`–`9`, `R`, `M`), semantic ARIA attributes, mobile responsiveness (`<= 480px`), and `prefers-reduced-motion` support.
- **Testing:** Keep the automated browser test suite in `tests/test.html` passing and update/expand tests whenever game logic, AI, or state persistence changes.
