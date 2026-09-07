## 2025-05-18 - Keyboard Accessibility for Hover-Triggered Interactive Elements
**Learning:** Icon-only action buttons that rely on container hover (`opacity-0 group-hover:opacity-100`) become invisible when focused by keyboard users unless explicit focus state overrides (`focus-visible:opacity-100`) and focus ring classes are supplied.
**Action:** Always include `focus-visible:opacity-100`, `focus:outline-none`, `focus-visible:ring-1 focus-visible:ring-ring`, and explicit `type="button"` attributes on hover-triggered interactive elements.
