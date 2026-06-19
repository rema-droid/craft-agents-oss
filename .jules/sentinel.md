## 2025-05-14 - [Environment Variable Blacklist Synchronization]
**Vulnerability:** Sensitive credentials (LLM API keys, OAuth secrets, internal tokens) could leak to untrusted subprocesses (MCP servers, sandboxed scripts) if the `BLOCKED_ENV_VARS` blacklist is incomplete or out of sync across the monorepo.
**Learning:** Maintaining duplicated blacklists in separate packages (`packages/shared` and `packages/session-tools-core`) leads to drift where new providers are added to the app but not blocked from the sandbox.
**Prevention:** Consolidate security blacklists into a single source of truth in a shared package and enforce synchronization via automated tests or shared constants.
