## 2025-05-18 - Accessibility Enhancements for Filterable Select Popovers
**Learning:** Generic list/select popover components using custom div scroll containers and button option items require explicit listbox semantics (`role="listbox"` on the container and `role="option"`, `aria-selected`, and `aria-label` on items) and input labels to ensure screen readers announce options properly as selectable items.
**Action:** Always include `role="listbox"`, `role="option"`, `aria-selected`, and an explicit `aria-label` on items when implementing or extending filterable dropdown components.
