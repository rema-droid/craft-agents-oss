## 2025-05-15 - Stabilizing Markdown component mapping
**Learning:** Passing a volatile context to the `components` mapping in `react-markdown` causes the entire document to re-render every time the context changes. This is because `react-markdown` re-initializes its renderer when the `components` prop is not stable.
**Action:** Isolate context consumption into dedicated sub-components within the mapping. This keeps the mapping object stable and ensures that only the affected sub-components re-render.
