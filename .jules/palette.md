## 2025-05-18 - Accessibility and focus indicators for Terminal Output Copy buttons
**Learning:** Icon-only action buttons inside code and terminal view blocks require explicit `type="button"`, state-reflective `aria-label`s (e.g. "Copy command" vs "Command copied"), and visible focus ring indicators (`focus-visible:ring-1 focus-visible:ring-ring`) so keyboard and screen reader users can interact seamlessly.
**Action:** Always verify icon-only copy/action buttons in preview and terminal panels have `type="button"`, dynamic `aria-label`s, and `focus-visible:ring-1` focus styling.
