## 2026-06-01 - Deep comparison for TurnCard memoization
**Learning:** The `TurnCard` component requires a custom `React.memo` deep-comparison for `activities` and `response` because the `groupMessagesByTurn` utility (used in SessionViewer) creates new array and object instances on every state update, breaking default shallow comparison.
**Action:** Use centralized deep comparison utilities (`isActivityEqual`, `isResponseEqual`) in components that consume identity-unstable data from grouping functions.
