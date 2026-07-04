# Sentinel Journal

## 2025-05-22 - Centralized Credential Sanitization
**Vulnerability:** Accidental leakage of LLM API keys and application tokens to MCP servers and sandboxed scripts.
**Learning:** Initial attempts to secure validation logic introduced a ReferenceError because the sanitized environment was defined in a nested async scope but needed by the sibling transport initialization. In `packages/shared/src/mcp/validation.ts`, the filtered `processEnv` must be defined at the function scope to ensure it is available to all components within the async connection logic.
**Prevention:** Always use the centralized `createSanitizedEnv()` utility from `@craft-agent/session-tools-core` at the highest necessary scope when spawning subprocesses or initializing MCP transports. Explicitly cast the merged environment to `Record<string, string>` to satisfy the MCP SDK's type requirements.
