import { describe, it, expect } from 'bun:test';
import { sanitizeSvgForInline } from '../svg';

describe('sanitizeSvgForInline', () => {
  it('should return empty string for null/undefined/empty input', () => {
    expect(sanitizeSvgForInline('')).toBe('');
    // @ts-expect-error - testing null/undefined
    expect(sanitizeSvgForInline(null)).toBe('');
    // @ts-expect-error - testing null/undefined
    expect(sanitizeSvgForInline(undefined)).toBe('');
  });

  it('should keep safe SVG content', () => {
    const safeSvg = '<svg><circle cx="50" cy="50" r="40" fill="red" /></svg>';
    expect(sanitizeSvgForInline(safeSvg)).toBe(safeSvg);
  });

  it('should remove <script> tags', () => {
    const maliciousSvg = '<svg><script>alert("XSS")</script><circle cx="50" cy="50" r="40" /></svg>';
    const sanitized = sanitizeSvgForInline(maliciousSvg);
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('alert');
    expect(sanitized).toBe('<svg><circle cx="50" cy="50" r="40" /></svg>');
  });

  it('should remove event handlers', () => {
    const maliciousSvg = '<svg onload="alert(1)" onclick="javascript:alert(2)"><circle onmouseover="alert(3)" /></svg>';
    const sanitized = sanitizeSvgForInline(maliciousSvg);
    expect(sanitized).not.toContain('onload');
    expect(sanitized).not.toContain('onclick');
    expect(sanitized).not.toContain('onmouseover');
    // Regex might leave or remove spaces depending on match
    expect(sanitized.replace(/\s+/g, ' ')).toBe('<svg><circle /></svg>');
  });

  it('should remove malicious event handlers with slashes', () => {
    const maliciousSvg = '<svg /onload="alert(1)"><circle /></svg>';
    const sanitized = sanitizeSvgForInline(maliciousSvg);
    expect(sanitized).not.toContain('onload');
    expect(sanitized.replace(/\s+/g, ' ')).toBe('<svg ><circle /></svg>');
  });

  it('should remove javascript: protocols', () => {
    const maliciousSvg = '<svg><a href="javascript:alert(1)">Click me</a></svg>';
    const sanitized = sanitizeSvgForInline(maliciousSvg);
    expect(sanitized).not.toContain('javascript:');
    expect(sanitized).toContain('[removed]');
  });

  it('should remove external <use> references', () => {
    const maliciousSvg = '<svg><use href="http://malicious.com/xss.svg#icon" /><use xlink:href="https://evil.com/payload" /></svg>';
    const sanitized = sanitizeSvgForInline(maliciousSvg);
    expect(sanitized).not.toContain('http://');
    expect(sanitized).not.toContain('https://');
    expect(sanitized).toBe('<svg></svg>');
  });

  it('should keep internal <use> references', () => {
    const safeSvg = '<svg><defs><symbol id="icon"><circle r="10"/></symbol></defs><use href="#icon" /></svg>';
    const sanitized = sanitizeSvgForInline(safeSvg);
    expect(sanitized).toBe(safeSvg);
  });

  it('should keep data: URI <use> references', () => {
    const safeSvg = '<svg><use href="data:image/svg+xml;base64,..." /></svg>';
    const sanitized = sanitizeSvgForInline(safeSvg);
    expect(sanitized).toBe(safeSvg);
  });
});
