import { describe, it, expect } from 'bun:test';
import { sanitizeSvgForInline } from '../svg.ts';

describe('sanitizeSvgForInline', () => {
  it('should remove <script> tags', () => {
    const input = '<svg><script>alert(1)</script><circle cx="50" cy="50" r="40" /></svg>';
    const expected = '<svg><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should remove event handlers', () => {
    const input = '<svg><circle onclick="alert(1)" onmouseover=\'console.log(2)\' onfocus=alert(3) cx="50" cy="50" r="40" /></svg>';
    const expected = '<svg><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should remove javascript: protocols', () => {
    const input = '<svg><a href="javascript:alert(1)"><circle cx="50" cy="50" r="40" /></a></svg>';
    const expected = '<svg><a href="alert(1)"><circle cx="50" cy="50" r="40" /></a></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should remove external <use> references but keep internal ones', () => {
    const input = `
      <svg>
        <defs><circle id="c" r="10" /></defs>
        <use href="#c" />
        <use xlink:href="#c" />
        <use href="https://evil.com/xss.svg#icon" />
        <use xlink:href="http://tracker.com/pixel.svg" />
      </svg>
    `.trim();
    const result = sanitizeSvgForInline(input);
    expect(result).toContain('<use href="#c" />');
    expect(result).toContain('<use xlink:href="#c" />');
    expect(result).not.toContain('https://evil.com/xss.svg#icon');
    expect(result).not.toContain('http://tracker.com/pixel.svg');
  });

  it('should strip dimensions if requested', () => {
    const input = '<svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>';
    const expected = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>';
    expect(sanitizeSvgForInline(input, { stripDimensions: true })).toBe(expected);
  });

  it('should handle whitespace and mixed case in event handlers', () => {
    const input = '<svg><circle  onCLICK = "alert(1)"  cx="50" /></svg>';
    const expected = '<svg><circle cx="50" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });

  it('should catch event handlers preceded by a slash', () => {
    const input = '<svg><circle/onload=alert(1) cx="50" /></svg>';
    const expected = '<svg><circle/ cx="50" /></svg>';
    expect(sanitizeSvgForInline(input)).toBe(expected);
  });
});
