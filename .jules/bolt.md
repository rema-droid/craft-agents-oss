## 2025-05-15 - React.memo Deep Equality for Chat Activities
**Learning:** In this codebase, chat activities and response objects are frequently re-instantiated in parent components (SessionViewer/ChatDisplay) even when their content hasn't changed. Relying on default reference equality in `React.memo` for these components leads to massive re-render cascades during streaming or session switching.
**Action:** Always use specialized deep equality utilities (like `areActivitiesEqual`) for `React.memo` comparators of complex chat components where props are derived from unstable mapped arrays.
