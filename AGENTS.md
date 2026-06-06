# AGENTS.md

## Project Goal

This project is an educational web application that explains elliptic curve cryptography step by step through text, TeX formulas, and interactive visualizations.

The first page focuses on elliptic curves over real numbers:
- definition;
- Weierstrass form;
- smoothness condition;
- interactive graph controlled by formula parameters.

## Product Principles

- Teach gradually. Prefer clear intuition before formal algebra.
- Keep the interface strict, modern, black-and-white, and content-first.
- Do not build marketing landing pages. The first screen should expose the learning content and interactive graph.
- Use TeX for mathematical formulas.
- Prefer accurate math over decorative visuals.

## Tech Defaults

- Use Vite + React + TypeScript unless the existing app stack changes.
- Use KaTeX for formula rendering.
- Prefer SVG for 2D mathematical plots.
- Keep curve/math logic in small pure TypeScript modules, separate from React components.
- Do not depend on the legacy jQuery/Flot demo code in `third_party` for runtime behavior.

## Code Style

- Use TypeScript types for mathematical data structures.
- Keep components focused:
  - page/layout components;
  - formula/text components;
  - input controls;
  - graph/plot components;
  - pure math helpers.
- Avoid unrelated refactors.
- Use descriptive names for math functions and variables.
- Add comments only where the math or rendering logic would otherwise be non-obvious.

## Design Rules

- Black-and-white palette by default.
- Use spacing, typography, borders, and line weight for hierarchy.
- Avoid colorful gradients, decorative blobs, or playful visual effects.
- Ensure mobile layouts do not overlap or compress formulas.
- Graphs must have stable dimensions and readable axes.

## Testing

Before considering a change complete:
- run typecheck/build;
- test pure math helpers where practical;
- manually verify the interactive graph with default, valid, and singular parameters;
- verify responsive layout on desktop and mobile widths.

## Repository Notes

- `docs/habr-335906-ecc-reference.md` contains the current educational outline and source notes.
- `third_party/andreacorbellini-ecc` contains MIT-licensed upstream reference material. Treat it as reference material unless explicitly asked to port it.
