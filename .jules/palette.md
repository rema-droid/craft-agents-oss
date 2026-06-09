## 2026-06-09 - Tooltips on Disabled Elements and Focus Indicator Restoration

**Learning:** Interactive elements that are disabled (e.g., navigation buttons in `BrowserControls.tsx`) often use `pointer-events-none` to prevent interaction. However, this also prevents tooltips from appearing on hover, which is a critical accessibility loss as tooltips often explain *why* an element is disabled. Additionally, using `focus-visible:ring-0` suppresses visual focus indicators for keyboard users, violating WCAG guidelines.

**Action:** When adding tooltips to buttons or other interactive elements, ensure `pointer-events-none` is removed from the disabled state if it was present. Always provide a clear visual focus indicator using `focus-visible:ring-1 focus-visible:ring-ring` (or equivalent) instead of suppressing it.
