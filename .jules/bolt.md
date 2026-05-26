## 2026-05-26 - Optimized TurnCard re-renders

**Learning:** The `groupMessagesByTurn` utility in `SessionViewer` creates new object identities for activities and responses on every update. This breaks default `React.memo` shallow comparison for `TurnCard` and its children, causing expensive re-renders of the entire chat history during streaming.

**Action:** Implement custom `React.memo` comparators that perform deep content-based checks for `activities` and `response`. Additionally, ensure all callback prop signatures accept item IDs/objects directly to allow using identity-stable `useCallback` references from parents, eliminating inline arrow functions that suppress memoization.
