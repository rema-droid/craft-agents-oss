## 2025-05-18 - Fast line counting short-circuit for Write diff stats
**Learning:** Invoking `@pierre/diffs` (`parseDiffFromFile`) to calculate diff statistics on `Write` tool calls (file creation) or unchanged strings creates unnecessary CPU and allocation overhead.
**Action:** Short-circuit `Write` operations with a fast linear line-counting helper (`countLines`) and return `{ additions: 0, deletions: 0 }` for identical strings before triggering full diff parsing.
