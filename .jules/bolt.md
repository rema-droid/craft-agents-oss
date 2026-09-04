## 2025-03-04 - Reuse Memoized Turns in ChatDisplay Search
**Learning:** Re-computing expensive turn groupings (`groupMessagesByTurn`) in helper search hooks/effects while a memoized `allTurns` hook exists at the bottom of a large component causes duplicate O(N) array transformations on every search query update or state change.
**Action:** Always place foundational data-grouping `useMemo` hooks above derived search and pagination hooks so the derived state can consume the memoized data structure directly.
