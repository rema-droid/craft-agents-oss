## 2025-05-18 - Single-Pass & Fast-Path Activity Partitioning in TurnCard

**Learning:** Separating array items into distinct subsets using multiple `.filter()` calls within React `useMemo` hooks causes redundant array passes and array allocations on every streaming chunk. For standard chat turns where plan activities are absent in >99% of cases, checking if plan activities exist upfront allows returning a static empty array constant and reusing the sorted array directly.

**Action:** Whenever partitioning lists in React components where one partition is rarely populated, use a single `useMemo` hook with a fast-path check to avoid array allocations and multiple $O(N)$ filter passes.
