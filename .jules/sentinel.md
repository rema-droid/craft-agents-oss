## 2026-06-05 - Centralized SVG Sanitization for Inline Rendering

**Vulnerability:** XSS via `dangerouslySetInnerHTML` when rendering SVGs. The previous sanitization in `icon-cache.ts` was fragmented, and Mermaid diagrams were not sanitized at all. Key bypasses like `/onload=` (preceded by slash) or external `<use href="http://...">` tags were possible.

**Learning:** When multiple components need to render raw HTML (like SVGs) for performance or styling reasons (CSS cascade), sanitization must be centralized and robust. Regex-based sanitization should handle edge cases like attributes starting after a slash (common in some SVG parsers) and external resource loading via `<use>`.

**Prevention:** Always use a centralized sanitization utility for any raw HTML rendering. If using `dangerouslySetInnerHTML`, ensure the input has passed through a hardened sanitizer that explicitly blocks scripts, event handlers, and external resource loading.
