## 2025-03-05 - Avoid O(N log N) Sorting Overhead on Chronologically Sorted Arrays
**Learning:** Redundant calls to `Array.prototype.sort()` with comparator callbacks on arrays that are already sorted (e.g., messages and activities during streaming/appending) introduce significant CPU overhead in hot rendering paths. An O(N) single-pass pre-check can completely bypass sorting and avoid this unnecessary O(N log N) overhead.
**Action:** Always perform a quick O(N) check (e.g., `isChronologicallySorted`) before calling `.sort()` on arrays representing historical sequences or streams.
