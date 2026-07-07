## 2026-07-07 - Tooltips on Disabled Buttons
**Learning:** Tooltips attached directly to buttons often fail to appear when those buttons are disabled because the buttons stop emitting mouse events. Wrapping the button in a `div.flex` allows the tooltip trigger to catch the events even when the button is inactive.
**Action:** Always wrap interactive elements (especially those that can be disabled) in a `div` when used as a `TooltipTrigger` child.
