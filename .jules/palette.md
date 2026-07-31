# Palette UX & Accessibility Journal

## 2026-03-27 - Keyboard Accessibility for Hover-Triggered Interactive Elements
**Learning:** Interactive control elements (like Copy/Edit buttons) nested inside lists or cards that are normally hidden and revealed via CSS hover states (`opacity-0 group-hover:opacity-100`) are invisible to keyboard-only users navigating with the `Tab` key. Gaining focus while remaining invisible leaves keyboard users without any visible focus indicators.
**Action:** Always combine hover reveal classes with corresponding focus triggers (e.g., `focus-visible:opacity-100`) and standard visible focus rings (`focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1`) to ensure full keyboard navigation parity.
