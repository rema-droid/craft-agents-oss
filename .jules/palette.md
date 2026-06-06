## 2026-06-06 - Improved navigation button accessibility and tooltips

**Learning:** Interactive elements with Tooltips (e.g., icon-only buttons) should not use 'pointer-events-none' when disabled. This class prevents the Tooltip from appearing on hover, which is critical for explaining why a button is disabled via the tooltip text.

**Action:** Always check and remove 'pointer-events-none' from the 'disabled' state of components that are expected to be used with tooltips.
