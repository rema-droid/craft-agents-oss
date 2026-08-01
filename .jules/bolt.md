## 2025-08-01 - Avoid Regex Traversal in Streaming Loops

**Learning:** Preprocessing and formatting helper functions (like `preprocessLinks`) are executed continuously on the entire accumulated response on every chunk of streaming assistant replies. Running complex regex matching (especially nested/iterative pattern checks) on plain text results in O(N^2) time complexity relative to the size of the accumulated text. Introducing O(N) fast-path checks using native `.includes()` on prerequisite triggers (e.g. `[` or `` ` ``) completely eliminates regex overhead for normal text chunks, delivering a massive speedup with zero regression.

**Action:** For any utility functions running on streaming message loops, always implement early-return guards checking for prerequisite characters (such as markdown block delimiters, brace characters, or specialized protocol prefix letters) before running regex scans or recursive parser loops.
