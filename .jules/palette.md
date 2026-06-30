## 2025-05-14 - Tooltip Visibility and Keyboard Accessibility

**Learning:** Icon-only buttons without tooltips or visible focus rings hinder accessibility and user discovery. Disabling native `title` attributes in favor of custom `Tooltip` components provides a consistent look, but requires careful implementation to ensure they appear even when buttons are disabled.

**Action:** Always wrap `TooltipTrigger` children in a `<div className="flex">` if the internal button might be disabled, as disabled buttons do not emit mouse events. Ensure `focus-visible:ring-1 focus-visible:ring-ring` is used instead of `focus-visible:ring-0` for all interactive elements.
