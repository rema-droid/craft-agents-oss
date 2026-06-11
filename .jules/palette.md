## 2025-05-15 - Improving BrowserControls Accessibility
**Learning:** Icon-only buttons with tooltips should not use 'pointer-events-none' when disabled, as it prevents the tooltip from appearing. Users need tooltips on disabled buttons to understand their function and why they are currently unavailable.
**Action:** Use 'hover:enabled:bg-...' utilities instead of 'disabled:pointer-events-none' to allow hover interactions for tooltips while suppressing background highlights on disabled buttons.
