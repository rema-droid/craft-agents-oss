## 2025-05-15 - Nested Radix Triggers UX Pattern

**Learning:** Nesting multiple Radix-based triggers (e.g., TooltipTrigger and DropdownMenuTrigger) on the same element using 'asChild' can cause event handler conflicts and unexpected behavior.
**Action:** Wrap the inner trigger in a 'div' or container when nesting Radix triggers to ensure stable event propagation and proper component functionality.
