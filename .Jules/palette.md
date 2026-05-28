## 2025-05-14 - Tooltips and Focus States in BrowserControls

**Learning:** Icon-only buttons in navigation contexts (like back/forward/reload) benefit significantly from both explicit ARIA labels and visual tooltips. Furthermore, the `focus-visible:ring-0` pattern is an accessibility anti-pattern that should be replaced with `focus-visible:ring-1 focus-visible:ring-ring` to ensure keyboard users have clear visual feedback.

**Action:** Always wrap icon-only navigation buttons in `Tooltip` components and ensure they have a standard focus ring. Ensure tooltip content dynamically updates if the button's action/state changes (e.g., Reload vs. Stop).
