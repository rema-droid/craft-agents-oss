## 2025-05-18 - Hoisting Memoized Turn Grouping in ChatDisplay

**Learning:** In `ChatDisplay.tsx`, search matching (`matchingOccurrences`) and auto-expand pagination effects were invoking `groupMessagesByTurn(session.messages)` directly on search query changes or effect execution. Meanwhile, `allTurns` was memoized lower down in the component body using `React.useMemo`. Hoisting `allTurns` above search and pagination hooks enables reusing the memoized turn array without re-running O(N) grouping logic.
**Action:** When component body state or hooks compute derived structures (like grouped turns), hoist the memoized hook before search/filtering hooks so that all sub-operations share a single O(N) pass.
