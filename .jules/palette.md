## 2025-05-15 - Standardizing Icon Button Tooltips and Focus States
**Learning:** Icon-only buttons using native 'title' attributes provide a poor and inconsistent experience. Additionally, using 'pointer-events-none' on disabled buttons prevents tooltips from showing, which is often when they are most needed (to explain why the button is disabled).
**Action:** Always wrap icon-only buttons in the project's 'Tooltip' component. Restore 'pointer-events' on disabled buttons and ensure visible focus indicators ('focus-visible:ring-1') are present for keyboard accessibility.
