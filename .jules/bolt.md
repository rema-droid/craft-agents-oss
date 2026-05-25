## 2025-05-15 - Exhaustive Memoization for Streaming Data

**Learning:** Custom `React.memo` equality comparators for components rendering high-frequency streaming data (e.g., `ActivityRow`, `ActivityGroupRow`) must explicitly include every field consumed by the render logic (content, status, type, depth, etc.). Omitting these leads to "UI update suppression" where the component skips rendering despite the underlying data having changed, resulting in stale state.

**Action:** When implementing `React.memo` for list items in this codebase, always perform a deep comparison of the data object's relevant fields rather than relying on shallow object equality, as the grouping utilities (`groupMessagesByTurn`) frequently recreate object instances.

## 2025-05-15 - Prop Stability via Signature Refactoring

**Learning:** Inline arrow functions in JSX (e.g., `onAction={() => handle(item.id)}`) are a primary source of unnecessary re-renders because they break `React.memo` by creating new function identities on every parent render.

**Action:** Refactor child component prop signatures to accept the data object or ID directly (e.g., `onAction(item: T)`). This allows the parent to provide a single, identity-stable `useCallback` reference, enabling effective memoization.
