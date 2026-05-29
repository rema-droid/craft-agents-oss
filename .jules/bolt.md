## 2025-05-15 - React.memo with Volatile Data Structures
**Learning:** In this codebase, the `groupMessagesByTurn` utility (used in `SessionViewer` and `ChatDisplay`) reconstructs the entire turn and activity hierarchy from scratch whenever a new message or delta arrives. This means object identities are highly volatile, and default `React.memo` (shallow comparison) fails to prevent redundant re-renders of historical turns.
**Action:** Always implement custom `React.memo` comparators for chat-related components (`TurnCard`, `ResponseCard`, `ActivityRow`) that perform value-based comparison of critical fields (content, status, annotations) rather than relying on reference equality.

## 2025-05-15 - Workspace Lockfile Corruption
**Learning:** Running `bun install` at the project root in the sandbox environment can lead to significant regressions in `bun.lock` by stripping out workspace packages (e.g., `apps/marketing`, `packages/craft-cli`). This occurs because the sandbox environment's package resolution might not perfectly match the local checkout's state.
**Action:** NEVER commit `bun.lock` or `package-lock.json` changes unless explicitly instructed to modify dependencies. Always check `git status` after running install commands and restore lockfiles if they were modified unexpectedly.
