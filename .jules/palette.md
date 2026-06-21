## 2025-06-21 - Accessible Message Attachments
**Learning:** Native HTML elements like `<button>` are always preferable over `div` for interactive elements to ensure native keyboard accessibility and correct screen reader announcement without complex ARIA management.
**Action:** Always refactor interactive `div` elements to semantic HTML equivalents (button, link, etc.) and use the project's consistent `Tooltip` component instead of the native `title` attribute.
