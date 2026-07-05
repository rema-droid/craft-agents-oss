# Palette Journal

## 2025-05-15 - Improving keyboard accessibility for hover-only and explicitly disabled focus indicators

**Learning:** Buttons that only appear on hover (using `opacity-0` and `group-hover:opacity-100`) are invisible to keyboard users unless they also have `focus-visible:opacity-100`. Additionally, explicitly disabling focus indicators with `focus-visible:ring-0` is a significant accessibility regression that should be avoided in favor of standard design system focus rings.

**Action:** Always include `focus-visible:opacity-100` for hover-only interactive elements and ensure all clickable elements have visible focus states (e.g., `focus-visible:ring-1 focus-visible:ring-ring`).
