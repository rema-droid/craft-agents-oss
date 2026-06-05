/**
 * SVG Sanitization Utilities
 */

export interface SanitizeOptions {
  /** Strip width and height attributes so SVG fills its container */
  stripDimensions?: boolean;
}

/**
 * Sanitize SVG content for safe inline rendering via dangerouslySetInnerHTML.
 * Removes script tags, event handlers (including those preceded by slashes),
 * javascript: protocols, and external <use> references.
 */
export function sanitizeSvgForInline(svg: string, options: SanitizeOptions = {}): string {
  const { stripDimensions = false } = options;

  let sanitized = svg
    // Remove script tags and their content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove event handlers (e.g., onclick, /onload=)
    .replace(/\s*[\/\b]?on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '')
    // Remove javascript: protocols
    .replace(/\bjavascript:/gi, '')
    // Remove external <use> references (potential SSRF/XSS)
    .replace(/<use\b[^>]*?\bhref\s*=\s*(?:"https?:\/\/[^"]*"|'https?:\/\/[^']*'|https?:\/\/[^\s>]*)[^>]*?\/?>/gi, '');

  if (stripDimensions) {
    sanitized = sanitized
      .replace(/\s+width="[^"]*"/gi, '')
      .replace(/\s+height="[^"]*"/gi, '');
  }

  return sanitized;
}
