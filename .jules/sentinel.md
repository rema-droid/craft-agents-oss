## 2025-05-14 - Centralized SVG Sanitization
**Vulnerability:** XSS via SVG injection in Mermaid diagrams and entity icons.
**Learning:** Regex-based SVG sanitization must handle obfuscation like spaces in protocols (e.g., `j a v a s c r i p t :`), unquoted attributes (`onload=...`), and external references in `<use>` tags. Centralizing this logic in a shared package ensures consistent protection across all components using `dangerouslySetInnerHTML`.
**Prevention:** Always use the centralized `sanitizeSvgForInline` utility when rendering SVGs from potentially untrusted or third-party sources (like Mermaid code) or when rendering local SVGs inline.
