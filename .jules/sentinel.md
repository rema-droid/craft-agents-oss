## 2025-05-14 - Environment Variable Sanitization for MCP Subprocesses
**Vulnerability:** Sensitive credentials (API keys, OAuth tokens) were being passed to MCP subprocesses during connection validation in `packages/shared/src/mcp/validation.ts`, and the `BLOCKED_ENV_VARS` list was missing many modern LLM provider keys.
**Learning:** Even internal validation logic must explicitly filter environment variables before spawning subprocesses, as `process.env` is inherited by default and may contain host-level secrets.
**Prevention:** Always use a sanitized environment object for `spawn` and `StdioClientTransport`. Maintain a centralized and exhaustive list of sensitive variables (API keys, tokens, etc.) and ensure all subprocess-spawning logic uses it.
