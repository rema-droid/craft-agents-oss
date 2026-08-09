# Bolt's Journal - Critical Learnings

## 2026-08-09 - Memoization Hoisting and O(N) Chronological Sorted Fast-Paths
**Learning:** Re-grouping flat arrays of messages into visual/logical turns on every keystroke in search bars or streaming delta triggers massive performance bottlenecks. Hoisting component-level memoized state (`allTurns`) to be reused by search and pagination effects avoids multiple redundant O(N) grouping calls. Furthermore, because incoming arrays of messages and activities are almost always chronologically sorted, implementing a single-pass O(N) sorted check completely bypasses expensive `[...].sort()` copying and sorting logic.
**Action:** When working with rendering pipelines or high-frequency triggers (like search/streaming), always look for opportunities to hoist memoized state rather than calling grouping/transformation utilities redundantly. Use lightweight O(N) assertions to bypass full O(N log N) sorting algorithms when arrays are already sorted.
