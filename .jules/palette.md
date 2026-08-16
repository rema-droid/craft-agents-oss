# Palette's Journal - Critical UX & Accessibility Learnings

## 2025-05-18 - Keyboard Accessibility and ARIA Semantics for Collapsible Section Headers
**Learning:** Collapsible headers in markdown documents rendered as interactive `<div>` elements without `role="button"`, `tabIndex={0}`, or `aria-expanded` attributes are hidden from screen readers as collapsible controls and cannot be focused or toggled using standard keyboard navigation (Tab, Enter, Space).
**Action:** Always complement click interactions on custom heading/accordion triggers with `role="button"`, `tabIndex={0}`, `aria-expanded={isOpen}`, `onKeyDown` (handling Enter and Space), and focus ring styles (`focus-visible:ring-1`).
