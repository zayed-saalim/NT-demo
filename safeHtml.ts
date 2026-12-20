/**
 * Client-side HTML sanitizer for the landing page HTML import demo.
 * Strips script/iframe/object/embed/style tags, inline event handlers,
 * and unsafe URL protocols so pasted HTML never executes arbitrary code.
 */
const ALLOWED_TAGS = new Set([
  'div', 'section', 'article', 'header', 'footer',
  'h1', 'h2', 'h3', 'h4', 'p', 'span', 'strong', 'em', 'b', 'i', 'br', 'hr',
  'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'button',
]);

const ALLOWED_ATTRS = new Set([
  'class', 'href', 'src', 'alt', 'title', 'target', 'rel',
  'width', 'height', 'style', 'data-action',
]);

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./')) {
    return true;
  }
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('mailto:');
}

export interface SanitizeResult {
  html: string;
  removedScripts: number;
  removedHandlers: number;
}

export function sanitizeLandingHtml(input: string): SanitizeResult {
  if (typeof window === 'undefined' || !('DOMParser' in window)) {
    return { html: '', removedScripts: 0, removedHandlers: 0 };
  }

  let removedScripts = 0;
  let removedHandlers = 0;

  const parser = new DOMParser();
  const doc = parser.parseFromString(input || '', 'text/html');

  // Remove dangerous elements completely
  const dangerous = doc.body.querySelectorAll('script, iframe, object, embed, link, meta, form, input, textarea, select, style, svg, math');
  removedScripts = dangerous.length;
  dangerous.forEach((el) => el.remove());

  const walk = (node: Element) => {
    const tag = node.tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      // Unwrap unknown tag while keeping safe children
      const parent = node.parentNode;
      if (parent) {
        while (node.firstChild) {
          parent.insertBefore(node.firstChild, node);
        }
        parent.removeChild(node);
      }
      return;
    }

    const attrs = Array.from(node.attributes);
    for (const attr of attrs) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) {
        removedHandlers += 1;
        node.removeAttribute(attr.name);
        continue;
      }
      if (!ALLOWED_ATTRS.has(name)) {
        node.removeAttribute(attr.name);
        continue;
      }
      if ((name === 'href' || name === 'src') && !isSafeUrl(attr.value)) {
        removedHandlers += 1;
        node.removeAttribute(attr.name);
      }
      if (name === 'style') {
        const lowerStyle = attr.value.toLowerCase();
        if (lowerStyle.includes('expression(') || lowerStyle.includes('javascript:') || lowerStyle.includes('url(')) {
          removedHandlers += 1;
          node.removeAttribute(attr.name);
        }
      }
    }

    if (tag === 'a') {
      node.setAttribute('rel', 'noopener noreferrer');
    }

    Array.from(node.children).forEach(walk);
  };

  Array.from(doc.body.children).forEach(walk);

  return {
    html: doc.body.innerHTML,
    removedScripts,
    removedHandlers,
  };
}
