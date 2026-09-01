## 2026-03-26 - Early Chronological Check for Activity Sorting in TurnCard

**Learning:** `TurnCard.tsx` sorts activities on every streaming re-render using `[...activities].sort()`. Since activities are almost always appended in chronological order (or sorted on flush in `turn-utils`), a fast $O(N)$ linear pass to check if the array is already sorted avoids array cloning and $O(N \log N)$ sorting altogether during frequent text streaming updates.

**Action:** Before calling `sort()` on pre-ordered or streaming activity arrays in React `useMemo` hooks, run a fast $O(N)$ linear check (`current.timestamp < previous.timestamp`) and return the original array directly if already sorted.
