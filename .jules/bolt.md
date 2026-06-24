## 2025-05-15 - React Memoization in Chat UI
**Learning:** In high-frequency streaming UI (like chat turns), React components frequently re-render because parent state updates re-instantiate data objects (activities, responses) with new references but identical content. Direct reference equality in `React.memo` is insufficient. `JSON.stringify` is a pragmatic and effective deep-comparison fallback for complex nested objects in these paths, preventing massive re-render cascades.
**Action:** Always use custom deep-equality comparators for `React.memo` in data-heavy streaming components.

## 2025-05-15 - Sandbox Dependency Management
**Learning:** Running `bun install` at the monorepo root in a development sandbox can cause massive, destructive changes to `bun.lock` (deleting workspace packages) and trigger unintended version bumps. This happens because the sandbox environment might not have all workspace packages correctly linked or available.
**Action:** Always verify `bun.lock` and `package.json` after running `bun install` in the sandbox. Use `git restore` to revert accidental lockfile churn before submitting.
