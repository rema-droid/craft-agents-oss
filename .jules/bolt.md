## 2026-03-26 - Fast-path sorting check for chronologically sorted arrays
**Learning:** Activities inside `TurnCard` are almost always emitted and appended chronologically. Unconditionally calling `[...activities].sort(...)` on every render causes unnecessary heap allocations (shallow array copy) and $O(N \log N)$ sorting overhead during streaming updates.
**Action:** Use an $O(N)$ linear check (`isChronologicallySorted`) to short-circuit array copying and sorting when elements are already in order.
