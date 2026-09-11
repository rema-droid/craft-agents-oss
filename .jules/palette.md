## 2025-02-18 - Keyboard Focus for Hover-Only Copy Buttons
**Learning:** Icon buttons with `opacity-0 group-hover:opacity-100` in markdown/code views are completely invisible to keyboard navigation unless explicit `focus-visible:opacity-100` and `focus-visible:ring-1` focus indicators are added.
**Action:** Always include `focus-visible:opacity-100` alongside `group-hover:opacity-100` and dynamic `aria-label` updates on hover-triggered action buttons.
