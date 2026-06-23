## 2025-05-14 - Accessibility improvements in TurnCard components
**Learning:** Icon-only buttons implemented as `div` elements with `role="button"` lack native keyboard support and are often invisible to screen readers without explicit labels. Additionally, buttons that only appear on hover (using `opacity-0`) must also use `focus-visible:opacity-100` to be accessible to keyboard users.
**Action:** Always use semantic `<button type="button">` for interactive elements. Ensure every icon-only button has an `aria-label`. For hover-only buttons, always include focus-visible visibility states.
