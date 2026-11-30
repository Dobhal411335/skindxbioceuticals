import { sanitizeRichHtml } from '../sanitize-rich-html';

describe('sanitizeRichHtml', () => {
  it('keeps safe TipTap formatting tags', () => {
    const html = '<p>Hello <strong>World</strong></p><ul><li>MBBS</li><li>MD</li></ul>';
    expect(sanitizeRichHtml(html)).toBe(html);
  });

  it('strips script, iframe, and event handler XSS payloads', () => {
    const dirty =
      '<p onclick="alert(1)">Safe</p><script>alert("xss")</script><iframe src="https://evil.com"></iframe>';
    expect(sanitizeRichHtml(dirty)).toBe('<p>Safe</p>');
  });

  it('strips javascript: URLs and adds safe rel to valid links', () => {
    const dirty =
      '<a href="javascript:alert(1)">Bad</a> <a href="https://example.com" target="_blank">Good</a>';
    const out = sanitizeRichHtml(dirty);
    expect(out).not.toContain('javascript:');
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('rel="noopener noreferrer nofollow"');
  });
});
