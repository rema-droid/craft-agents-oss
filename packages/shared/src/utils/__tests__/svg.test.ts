import { describe, it, expect } from 'vitest';
import { sanitizeSvgForInline } from '../svg';

describe('sanitizeSvgForInline', () => {
  it('should remove script tags', () => {
    const input = '<svg><script>alert(1)</script><circle /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('<script');
    expect(output).toContain('<circle />');
  });

  it('should remove event handlers with various quote styles and whitespace', () => {
    const testCases = [
      '<svg onload="alert(1)">',
      '<svg onload=\'alert(1)\'>',
      '<svg onload=alert(1)>',
      '<svg  onmouseover = "alert(1)" >',
    ];
    testCases.forEach(input => {
      const output = sanitizeSvgForInline(input);
      expect(output).not.toContain('onload');
      expect(output).not.toContain('onmouseover');
    });
  });

  it('should remove javascript: pseudo-protocol in href and xlink:href', () => {
    const input = '<svg><a href="javascript:alert(1)"><circle /></a><a xlink:href=" java script : alert(2) "></a></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output.toLowerCase()).not.toContain('javascript');
    expect(output).not.toContain('href="');
    expect(output).not.toContain('xlink:href="');
  });

  it('should remove external references in <use> tags', () => {
    const input = '<svg><use href="http://evil.com/xss.svg#icon"></use><use xlink:href="https://evil.com/xss.svg"></use></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('http');
    expect(output).not.toContain('<use');
  });

  it('should remove width and height attributes', () => {
    const input = '<svg width="100" height=\'200\' viewBox="0 0 100 100"></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('width=');
    expect(output).not.toContain('height=');
    expect(output).toContain('viewBox=');
  });
});
