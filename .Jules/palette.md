## 2025-05-15 - Standard Accessible Icon Button Pattern
**Learning:** Icon-only buttons (like `CopyButton`) require both an `aria-label` for screen readers and a `Tooltip` wrapper for visual affordance. The `Tooltip` should typically use `side="bottom"` for consistency across the header and overlay components in this application.
**Action:** Always wrap icon-only interactive elements in the project's `Tooltip` component and ensure the `aria-label` on the trigger matches the tooltip content.
