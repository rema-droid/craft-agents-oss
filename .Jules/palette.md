## 2025-05-15 - Improving focus visibility and dropdown accessibility

**Learning:** Micro-UX improvements like restoring focus rings (`focus-visible:ring-1`) and adding ARIA attributes/keyboard support to custom components significantly enhance accessibility for keyboard and screen reader users without impacting the visual experience for mouse users. Custom dropdown implementations often miss 'Enter'/'Space' handling and appropriate ARIA roles.

**Action:** Always ensure interactive elements use 'focus-visible:ring-1 focus-visible:ring-ring' instead of 'focus-visible:ring-0'. For custom UI primitives like `SimpleDropdown`, always include `role="button"`, `tabIndex={0}`, and appropriate ARIA attributes (`aria-haspopup`, `aria-expanded`).
