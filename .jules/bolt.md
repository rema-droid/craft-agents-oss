## 2026-07-06 - Memoization of TurnCard sub-components
**Learning:** Manual deep equality checks in React.memo are necessary for complex objects like ActivityItem where reference checks fail during streaming updates. Using JSON.stringify for small nested objects (e.g., toolInput, annotations) is a pragmatic way to handle deep equality in this codebase's architecture.
**Action:** Always consider if sub-components in a frequently updated list (like chat activities) can be memoized using the established equality patterns in turn-utils.ts.
