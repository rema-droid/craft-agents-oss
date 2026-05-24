import { describe, it, expect } from 'bun:test';
import { sanitizeSvgForInline } from '../svg.ts';

describe('sanitizeSvgForInline', () => {
  it('removes script tags', () => {
    const input = '<svg><script>alert(1)</script><circle cx="50" cy="50" r="40" /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('<script>');
    expect(output).not.toContain('alert(1)');
    expect(output).toContain('<circle');
  });

  it('removes event handlers', () => {
    const input = '<svg><circle onmouseover="alert(1)" onclick=\'console.log("hi")\' onmousedown=evil() cx="50" cy="50" r="40" /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('onmouseover');
    expect(output).not.toContain('onclick');
    expect(output).not.toContain('onmousedown');
    expect(output).toContain('<circle');
  });

  it('removes javascript: protocols', () => {
    const input = '<svg><a href="javascript:alert(1)"><circle cx="50" cy="50" r="40" /></a></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('javascript:');
    expect(output).toContain('<a');
  });

  it('removes external references in <use>', () => {
    const input = '<svg><use href="http://evil.com/xss.svg#icon" xlink:href="https://attacker.com/malicious.svg#xss" /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('http://evil.com');
    expect(output).not.toContain('https://attacker.com');
    expect(output).toContain('<use');
  });

  it('allows internal references in <use>', () => {
    const input = '<svg><use href="#icon" xlink:href="#other" /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).toContain('href="#icon"');
    expect(output).toContain('xlink:href="#other"');
  });

  it('strips dimensions when requested', () => {
    const input = '<svg width="100" height="100"><circle cx="50" cy="50" r="40" /></svg>';
    const output = sanitizeSvgForInline(input, { stripDimensions: true });
    expect(output).not.toContain('width="100"');
    expect(output).not.toContain('height="100"');
  });

  it('handles whitespace in attributes', () => {
    const input = '<svg><circle  onmouseover = "alert(1)"  cx="50" /></svg>';
    const output = sanitizeSvgForInline(input);
    expect(output).not.toContain('onmouseover');
  });
});
