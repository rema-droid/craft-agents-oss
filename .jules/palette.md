## 2025-05-14 - Tooltips on Disabled Buttons
**Learning:** HTML buttons with the `disabled` attribute do not trigger mouse events (like hover) that Radix-based tooltips rely on. Additionally, using `disabled:pointer-events-none` on buttons completely blocks tooltip triggers.
**Action:** Wrap disabled buttons in a container (e.g., `<div className="flex">`) inside the `TooltipTrigger` and use `hover:enabled:bg-...` instead of `disabled:pointer-events-none` to maintain tooltip functionality while providing correct visual feedback.
