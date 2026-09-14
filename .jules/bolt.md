## 2025-05-18 - Allocation-Free Character Scanning for Streaming Word Counts and Pre-tests for Regex Stripping

**Learning:** During LLM response streaming in `TurnCard.tsx`, helper functions like `countWords` and `stripMarkdown` are evaluated on every incoming token chunk. `countWords` using `text.trim().split(/\s+/).filter(...)` allocated thousands of string and array instances per second during active streaming. Similarly, running 10 sequential `.replace()` regex passes on plain text commentary created heavy intermediate string churn.

**Action:** Replace `text.trim().split(/\s+/)` in streaming evaluation paths with single-pass `charCodeAt` character scanning loops, and add cheap constraint pre-tests (e.g. `!/[#*_`\[!>-]/.test(text)`) before sequential regex pipelines. Also extract pure helpers into standalone non-JSX modules (`turn-card-helpers.ts`) so unit tests can run directly without JSX loader overhead.
