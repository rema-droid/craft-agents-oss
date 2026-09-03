# Bolt's Journal

## 2025-02-18 - Zero-allocation string scanning for terminal and log parsing
**Learning:** Functions inspecting short line prefixes (like checking if output resembles grep results via `output.split('\n').slice(0, 5)`) allocate O(N) array memory for all lines in massive terminal outputs (200k+ lines / 10MB+ logs), causing major heap allocations and tens of milliseconds of main thread blocking.
**Action:** Use character code scanning (`charCodeAt`) and iterative `indexOf('\n')` loops to inspect multi-line text without calling `split('\n')` or `slice()`, reducing execution time from >38ms to sub-millisecond without heap allocations.
