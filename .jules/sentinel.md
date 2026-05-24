## 2025-05-22 - [Centralized SVG Sanitization for XSS Prevention]
**Vulnerability:** XSS via `dangerouslySetInnerHTML` when rendering SVGs (Mermaid diagrams, entity icons) that can contain malicious scripts, event handlers, or `javascript:` protocols.
**Learning:** Naive regex-based sanitization in separate components is prone to bypasses and inconsistencies. External references in `<use>` and `<image>` tags also pose security risks (tracking/asset injection).
**Prevention:** Use a centralized `sanitizeSvgForInline` utility that handles script tags, event handlers, protocols, and external references. Ensure all `dangerouslySetInnerHTML` calls for SVGs use this utility.
