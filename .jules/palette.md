## 2025-05-18 - Keyboard Navigation & Focus Management for Custom Portal Dropdowns
**Learning:** Custom dropdown menus rendered via React portals require explicit focus management (focusing the first option on open) and keyboard event listeners (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape`) to match native HTML menu/select accessibility behavior.
**Action:** Always add `aria-haspopup`, `aria-expanded`, `role="menu"`, `role="menuitem"`, focus visible indicators, and arrow key navigation when constructing custom portal-based dropdown menus.
