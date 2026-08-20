# Palette's Journal - UX & Accessibility Learnings

## 2025-05-18 - Keyboard Focus Indicators for Inline Execution Action Buttons
**Learning:** Compact inline action buttons (such as Cancel, Dismiss, Retry in inline execution popovers) often omit focus ring utilities, making them invisible when tabbing via keyboard.
**Action:** Always add standard focus ring classes (`focus:outline-none focus-visible:ring-1 focus-visible:ring-ring`) and explicit padding/border radius to interactive buttons in popover overlay components.
