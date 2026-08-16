## 2026-03-30 - O(N) Array Order Guarding Before Sorting
**Learning:** In chat streaming or message history rendering, activity arrays and messages are almost always already produced in chronological order. Calling `array.sort()` or making array copies (`[...items].sort()`) during every streaming text chunk or React render pass incurs unnecessary O(N log N) time complexity and heap allocations.
**Action:** Use a fast O(N) order check (`isChronologicallySorted`) before sorting or cloning arrays to immediately return the existing array reference when already sorted.
