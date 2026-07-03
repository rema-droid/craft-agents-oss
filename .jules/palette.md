## 2026-07-03 - Standardized Focus Indicators for Navigation
**Learning:** Explicitly disabling focus indicators with `focus-visible:ring-0` on interactive elements like TopBar and Browser navigation buttons breaks keyboard accessibility, as users have no visual cue for their current focus position.
**Action:** Always provide a visible focus indicator using `focus-visible:ring-1 focus-visible:ring-ring` (or appropriate design system tokens) for interactive components to ensure compliance with accessibility standards (WCAG) and improve the experience for keyboard users.
