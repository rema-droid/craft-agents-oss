## 2025-05-15 - Accessibility Consistency and Tooltip usage
**Learning:** Icon-only buttons should consistently use the project's `Tooltip` component instead of native `title` attributes for better visual consistency and UX. Additionally, `focus-visible:ring-0` should be avoided as it suppresses important accessibility cues for keyboard users.
**Action:** When creating or modifying interactive elements, ensure `focus-visible` rings are enabled and icon-only buttons have associated `Tooltip` components.
