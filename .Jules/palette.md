
## 2026-06-01 - Tooltip Nesting in Custom Triggers
**Learning:** Nested Radix-based triggers (like TooltipTrigger inside DropdownMenuTrigger) often require wrapping the inner trigger in a container (e.g., div) to avoid event handler conflicts. However, some custom components like SimpleDropdown do not support 'asChild' and apply their own wrappers. In these cases, tooltips should be nested *inside* the trigger element to ensure functionality.
**Action:** Always verify component trigger support for 'asChild' before wrapping. If missing, nest the Tooltip inside the trigger or use a manual wrapper that correctly forwards all interaction events.
