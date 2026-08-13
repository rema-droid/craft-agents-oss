## 2025-03-03 - Markdown Linkify Optimization
**Learning:** Avoid catastrophic regex backtracking and redundant computations in hot paths (like markdown link preprocessing during streaming/rendering).
1. Complex regex patterns like `(?:^|[\\s([\\{<])((?:/|~/|\\./|\\.\\./|[A-Za-z0-9_][\\w\\-./@]*)[\\w\\-./@]*\\.(?:${FILE_EXTENSIONS_PATTERN}))(?=[\\s)\\]}\\.,:;!?>]|$)` have overlapping optional repetitions (`[A-Za-z0-9_][\\w\\-./@]*` followed by `[\\w\\-./@]*`) which can lead to catastrophic backtracking on long text inputs.
2. Checking simple constraints (e.g. `text.includes('`')` or `text.includes('[')`) before executing multi-step regex/AST scanners is a low-overhead way to skip work on normal text.
3. Passing precomputed values (e.g., `codeRanges`) down the tree prevents redundant O(N) regex matching.

**Action:**
- Keep regex patterns simple and avoid adjacent/nested optional star/plus quantifiers (`*` or `+`) on overlapping character classes.
- Implement early `includes` pretests to skip complex regex parsing on non-matching inputs.
- Cache or pass down precomputed parse/AST structures inside render and preprocessing pipelines.
