## 2025-05-15 - [Accessible Tooltips on Disabled Buttons]
**Learning:** Interactive elements that use the project's 'Tooltip' component (like icon-only buttons) must not use 'pointer-events-none' when disabled. This utility class prevents all mouse events, including 'mouseenter', which stops the Tooltip from appearing. Explaining *what* a disabled button is (e.g., 'Back' or 'Forward' in history) via its tooltip is essential for UX clarity.
**Action:** Always check for and remove 'pointer-events-none' on disabled buttons when wrapping them in a Tooltip.
