/**
 * Sanitize SVG content for safe inline rendering via dangerouslySetInnerHTML.
 * Removes script tags, event handlers, JavaScript URLs, and external references.
 *
 * @param svg - Raw SVG string content
 * @param options - Sanitization options
 * @returns Sanitized SVG string
 */
export function sanitizeSvgForInline(
  svg: string,
  options: { stripDimensions?: boolean } = {}
): string {
  let sanitized = svg;

  // 1. Remove script tags and their content
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // 2. Remove event handlers (on*)
  // Handles onmouseover=..., onmouseover="...", onmouseover='...'
  // and variations with whitespace around =
  sanitized = sanitized.replace(/\bon\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // 3. Remove javascript: protocols
  sanitized = sanitized.replace(/javascript:/gi, '');

  // 4. Remove external references in <use> or <image> tags
  // Only allow internal references (starting with #)
  sanitized = sanitized.replace(/<(?:use|image)\b[^>]*\b(?:xlink:)?href\s*=\s*(?:"[^#][^"]*"|'[^#][^']*'|[^#\s>][^\s>]*)[^>]*>/gi, (match) => {
    return match.replace(/\b(?:xlink:)?href\s*=\s*(?:"[^#][^"]*"|'[^#][^']*'|[^#\s>][^\s>]*)/gi, (attrMatch) => {
      // If it's internal reference, keep it
      if (attrMatch.includes('"#') || attrMatch.includes("'#") || attrMatch.match(/=\s*#/)) {
        return attrMatch;
      }
      return '';
    });
  });

  // 5. Strip width/height if requested (useful for icons that should fill container)
  if (options.stripDimensions) {
    sanitized = sanitized.replace(/\s+(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }

  return sanitized;
}
