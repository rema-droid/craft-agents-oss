## 2025-05-15 - Accessibility Debt Remediation
**Learning:** Multiple core components were using `focus-visible:ring-0`, which suppresses the visual focus indicator for keyboard users. This is a common pattern in "clean" designs that inadvertently breaks accessibility. Restoring these to `focus-visible:ring-1 focus-visible:ring-ring` ensures compliance with WCAG 2.1 without compromising the aesthetic.
**Action:** Always check for `focus-visible:ring-0` or `outline-none` during UX audits and ensure a visible focus state is provided.

## 2025-05-15 - Semantic Labeling for Sensitive Inputs
**Learning:** When implementing "show/hide" toggles for sensitive fields, "Show password" is often used as a default. However, for generic secret inputs (like API keys or tokens), "Show value" is more semantically accurate and less confusing for users.
**Action:** Use "Show value" / "Hide value" for tooltips and ARIA labels on non-password secret fields.
