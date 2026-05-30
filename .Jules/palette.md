## 2026-05-30 - [Restoring Focus Indicators]
**Learning:** Explicitly suppressing focus indicators with 'focus-visible:ring-0' is a common accessibility regression that breaks keyboard navigation. Standard design system tokens like 'focus-visible:ring-1 focus-visible:ring-ring' should be used instead to ensure interactive elements are discoverable by keyboard users without affecting mouse users.
**Action:** Always check for 'focus-visible:ring-0' in UI components and replace with standard focus rings to maintain keyboard accessibility.
