/**
 * Server-side allowlist sanitizer for TipTap / rich HTML content.
 * Strips dangerous tags, event handlers, and unsafe URLs before storing in PostgreSQL.
 */

const VOID_DROP_BLOCK_RE =
  /<\s*(script|style|iframe|object|embed|svg|math|form|link|meta|base|textarea|select|option|button|input)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const VOID_DROP_SELF_RE =
  /<\s*(script|style|iframe|object|embed|svg|math|form|link|meta|base|textarea|select|option|button|input)\b[^>]*\/?\s*>/gi;

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'code',
  'pre',
  'blockquote',
  'h1',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'a',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'hr',
  'span',
  'div',
]);

const VOID_HTML_TAGS = new Set(['br', 'hr']);

const ALLOWED_ATTRS_BY_TAG: Record<string, Set<string>> = {
  a: new Set(['href', 'target', 'rel', 'class']),
  td: new Set(['colspan', 'rowspan', 'class']),
  th: new Set(['colspan', 'rowspan', 'class']),
};

const GLOBAL_ATTRS = new Set(['class']);

function isSafeHref(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return true;
  if (/^(mailto:|tel:)/i.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  return false;
}

function sanitizeTagAttributes(tag: string, rawAttrs: string): string {
  const allowed = ALLOWED_ATTRS_BY_TAG[tag] ?? GLOBAL_ATTRS;
  const kept: string[] = [];
  let hasHref = false;

  const attrRe = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(rawAttrs)) !== null) {
    const name = (match[1] ?? '').toLowerCase();
    if (!name) continue;
    const value = match[2] ?? match[3] ?? match[4] ?? '';

    if (name.startsWith('on') || name === 'srcdoc' || name === 'style') continue;
    if (!allowed.has(name)) continue;

    if (name === 'href') {
      if (!isSafeHref(value)) continue;
      hasHref = true;
      kept.push(`href="${value.replace(/"/g, '&quot;')}"`);
      continue;
    }

    if (name === 'target') {
      if (value === '_blank') {
        kept.push('target="_blank"');
      }
      continue;
    }

    if (name === 'rel') {
      continue;
    }

    if (name === 'colspan' || name === 'rowspan') {
      const n = Number.parseInt(value, 10);
      if (Number.isInteger(n) && n > 0 && n <= 50) {
        kept.push(`${name}="${n}"`);
      }
      continue;
    }

    if (name === 'class') {
      const safeClass = value.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
      if (safeClass) {
        kept.push(`class="${safeClass}"`);
      }
    }
  }

  if (tag === 'a' && hasHref) {
    kept.push('rel="noopener noreferrer nofollow"');
  }

  return kept.length > 0 ? ` ${kept.join(' ')}` : '';
}

export function sanitizeRichHtml(raw: string | null | undefined): string {
  if (!raw) return '';

  // Remove dangerous block tags and their inner payloads first.
  let cleaned = String(raw)
    .replace(VOID_DROP_BLOCK_RE, '')
    .replace(VOID_DROP_SELF_RE, '');

  // Strip HTML comments.
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  // Filter remaining tags against allowlist.
  cleaned = cleaned.replace(
    /<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*)>/g,
    (_full, slash: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) {
        return '';
      }
      if (slash) {
        return VOID_HTML_TAGS.has(tag) ? '' : `</${tag}>`;
      }
      const attrs = sanitizeTagAttributes(tag, rawAttrs);
      return `<${tag}${attrs}>`;
    },
  );

  return cleaned.trim();
}
