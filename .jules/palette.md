## 2026-06-16 - Enhanced Button Accessibility and Tooltips
**Learning:** To ensure tooltips appear on disabled buttons, wrap the `<button disabled>` element in a container (e.g., `<div className="flex">`) inside the `TooltipTrigger`. Additionally, removing `pointer-events-none` from the disabled state is necessary to allow the mouse events to reach the container and trigger the tooltip.
**Action:** Always wrap disabled buttons in a container within tooltips and use `hover:enabled:...` for background styles instead of `disabled:pointer-events-none`.
