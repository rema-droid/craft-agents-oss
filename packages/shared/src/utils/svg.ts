/**
 * Sanitize SVG content for safe inline rendering via dangerouslySetInnerHTML.
 * Removes script tags, event handlers, and JavaScript URLs.
 */
export function sanitizeSvgForInline(
  svg: string,
  options: { stripDimensions?: boolean } = {}
): string {
  const { stripDimensions = false } = options;

  let sanitized = svg
    // 1. Remove <script> tags and their content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // 2. Remove event handlers (onmouseover, onclick, etc.)
    // Handles onEvent="...", onEvent='...', and onEvent=... (including whitespace or slashes)
    .replace(/([\s/])on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '$1')
    // 3. Remove javascript: protocols in any attribute
    .replace(/\bjavascript:/gi, '')
    // 4. Remove external references in <use> tags (XSS / tracking risk)
    // We allow internal references (e.g. href="#id")
    .replace(/<use\b[^>]*\b(?:xlink:)?href\s*=\s*(?:"https?:\/\/[^"]*"|'https?:\/\/[^']*'|https?:\/\/[^\s>]*)[^>]*\/?>/gi, '');

  if (stripDimensions) {
    sanitized = sanitized
      .replace(/([\s/])width\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '$1')
      .replace(/([\s/])height\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '$1');
  }

  // Cleanup: collapse multiple spaces and trim trailing space in tags
  sanitized = sanitized
    .replace(/\s+/g, ' ')
    .replace(/\s+>/g, '>');

  return sanitized;
}
