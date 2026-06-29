## 2025-05-15 - Improving Tooltip Consistency for Disabled Buttons
**Learning:** Tooltips attached directly to buttons often fail to appear when those buttons are disabled because the buttons stop emitting mouse events. Wrapping the button in a `div.flex` allows the tooltip trigger to catch the events even when the button is inactive.
**Action:** Always wrap `TooltipTrigger` children in a container (like `div.flex`) when the trigger is or contains a button that can be disabled.
