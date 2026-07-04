# Palette's Journal - Critical UX & Accessibility Learnings

## 2025-05-14 - Interactive Element Accessibility
**Learning:** Custom interactive elements (like `div` with `role="button"` or `span` as clickable badges) often miss critical accessibility features like `tabIndex`, keyboard event handlers, and visible focus indicators.
**Action:** Always prefer semantic `<button>` elements where possible. If using custom elements, ensure `tabIndex={0}`, `onKeyDown` (for Enter/Space), and `focus-visible` styles are implemented. Avoid `focus-visible:ring-0` as it removes the default focus indicator without providing a replacement.
