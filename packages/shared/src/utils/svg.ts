/**
 * Sanitize SVG content for safe inline rendering via dangerouslySetInnerHTML.
 * Removes script tags, event handlers, and JavaScript URLs.
 * Also strips width/height attributes so SVG fills its container.
 */
export function sanitizeSvgForInline(svg: string): string {
  return svg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove event handlers (on*), supporting various quote styles and whitespace
    .replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Remove javascript: pseudo-protocol with potential spaces or other characters
    .replace(/(?:href|xlink:href)\s*=\s*["']?\s*j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:[^"'>\s]*["']?/gi, '')
    // Remove external references in <use> tags to prevent SSRF/XSS
    .replace(/<use\b[^>]*\b(?:href|xlink:href)\s*=\s*["']?https?:\/\/[^"'>\s]*[^>]*>/gi, '')
    // Remove width/height to let CSS control sizing
    .replace(/\s+(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
}
