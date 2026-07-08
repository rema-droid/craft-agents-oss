## 2025-05-14 - [Keyboard Focus Indicators]
**Learning:** Some components explicitly disable keyboard focus rings using 'focus-visible:ring-0', which makes navigation impossible for keyboard-only users. Using 'focus-visible:ring-1 focus-visible:ring-ring' provides a consistent and accessible indicator.
**Action:** Always check for 'focus-visible:ring-0' in interactive elements and ensure they have a visible focus state.
