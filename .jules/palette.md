## 2025-05-15 - Accessibility and Tooltip Enhancements
**Learning:** Many icon-only buttons and interactive `div` elements lacked proper ARIA labels, semantic roles, and tooltips, hindering screen reader support and general discoverability. Restoring standard focus rings is critical for keyboard navigation.
**Action:** Always wrap icon-only buttons in the project's `Tooltip` component and ensure they have descriptive `aria-label` attributes. Convert interactive `div` elements to semantic `<button type="button">` to gain native keyboard support and correct role announcement.
