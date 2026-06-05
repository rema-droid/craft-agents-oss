import { describe, it, expect } from 'bun:test';
import { sanitizeSvgForInline } from '../svg.ts';

describe('sanitizeSvgForInline', () => {
  it('should remove script tags', () => {
    const input = '<svg><script>alert("xss")</script><circle cx="50" cy="50" r="40" /></svg>';
    const expected = '<svg><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should remove event handlers', () => {
    const input = '<svg onload="alert(1)" onclick="alert(2)"><circle onmouseover="alert(3)" cx="50" cy="50" r="40" /></svg>';
    const result = sanitizeSvgForInline(input);
    expect(result).not.toContain('onload');
    expect(result).not.toContain('onclick');
    expect(result).not.toContain('onmouseover');
  });

  it('should remove event handlers preceded by slashes', () => {
    const input = '<svg /onload="alert(1)"><circle cx="50" cy="50" r="40" /></svg>';
    const result = sanitizeSvgForInline(input);
    expect(result).not.toContain('onload');
  });

  it('should remove javascript: protocols', () => {
    const input = '<svg><a href="javascript:alert(1)"><circle cx="50" cy="50" r="40" /></a></svg>';
    const expected = '<svg><a href="alert(1)"><circle cx="50" cy="50" r="40" /></a></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should remove external <use> references', () => {
    const input = '<svg><use href="http://evil.com/xss.svg#icon" /><use href="#local-icon" /></svg>';
    const result = sanitizeSvgForInline(input);
    expect(result).not.toContain('http://evil.com');
    expect(result).toContain('href="#local-icon"');
  });

  it('should strip dimensions when option is set', () => {
    const input = '<svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>';
    const expected = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input, { stripDimensions: true })).toBe(expected);
  });

  it('should not strip dimensions when option is not set', () => {
    const input = '<svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(input);
  });

  it('should handle complex mixed cases', () => {
    const input = `
      <svg width="100" height="100" onload="bad()">
        <script>evillll</script>
        <circle cx="50" cy="50" r="40" onclick="hack()" />
        <use href="https://attacker.com/sprite.svg" />
      </svg>
    `.trim();
    const result = sanitizeSvgForInline(input, { stripDimensions: true });
    expect(result).not.toContain('script');
    expect(result).not.toContain('onload');
    expect(result).not.toContain('onclick');
    expect(result).not.toContain('width');
    expect(result).not.toContain('height');
    expect(result).not.toContain('https://attacker.com');
  });
});
