/**
 * Robustly sanitizes SVG content for safe inline rendering via dangerouslySetInnerHTML.
 * Removes script tags, event handlers, and javascript: protocols.
 * Also removes external <use> references that can be used for SSRF/XSS.
 */
export function sanitizeSvgForInline(svg: string): string {
  if (!svg) return '';

  return svg
    // 1. Remove <script> tags and their contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // 2. Remove all event handlers (on..., including those preceded by slashes like /onload=)
    // We use a robust regex to catch event handlers in various positions and formats.
    .replace(/(?:[\\/]|^|\s)on\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]*)/gi, '')
    // 3. Remove javascript: protocol in any attribute (e.g. href="javascript:alert(1)")
    .replace(/\bjavascript:/gi, '[removed]')
    // 4. Remove external <use> references that can be used for SSRF/XSS.
    // This matches <use ... href="http://..." /> or <use ... xlink:href="http://..." />
    // It keeps safe internal references like <use href="#id" /> or data URIs.
    .replace(/<use\b[^>]*\b(?:href|xlink:href)\s*=\s*["'](?!(?:#|data:))[^"'>]+["'][^>]*\/?>(?:<\/use>)?/gi, '');
}
