## 2026-06-04 - Standardizing Icon Button Tooltips and Focus States

**Learning:** Icon-only buttons frequently rely on the native `title` attribute, which provides a poor and inconsistent user experience across browsers. Standardizing on a custom `Tooltip` component improves visual consistency and accessibility. Additionally, the `focus-visible:ring-0` anti-pattern remains a common issue that silently breaks keyboard navigation by hiding the focus indicator.

**Action:** Always replace `title` attributes on icon-only buttons with the project's `Tooltip` component and ensure `aria-label` is present and matches the tooltip text. Auditing and removing `focus-visible:ring-0` should be a standard part of UI accessibility reviews.
