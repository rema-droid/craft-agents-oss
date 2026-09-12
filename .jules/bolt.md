## 2025-03-02 - Fast-path line count for diff stats

**Learning:** When calculating diff additions/deletions for newly created files, deleted files, or `Write` tool calls, calling `@pierre/diffs`'s full `parseDiffFromFile` is unnecessarily expensive and allocates internal objects/hunks.
**Action:** Use an allocation-free O(N) `countLines` character scan to calculate addition/deletion counts directly when `old_string` or `new_string` (or `original`/`modified`) is empty, bypassing heavy AST diff parsing.
