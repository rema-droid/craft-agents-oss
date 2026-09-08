## 2025-05-18 - TurnCard Interactive Control Accessibility
**Learning:** Collapsible sections and action buttons in assistant turn components require explicit `type="button"`, `aria-expanded`, and dynamic screen reader `aria-label` attributes to ensure keyboard navigation and screen readers accurately announce control state and purpose.
**Action:** Always verify interactive button elements in chat turn components have explicit `type="button"`, `aria-label`, and ARIA state attributes when rendering icon-only or collapsible UI controls.
