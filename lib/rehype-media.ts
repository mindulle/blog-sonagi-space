import { visit } from 'unist-util-visit';
import type { Element, ElementContent, Root, Text } from 'hast';

const CALLOUT_RE = /^\[!(note|tip|warning|info|important)\]\s*/i;
const HIGHLIGHT_SKIP_TAGS = new Set([
  'code',
  'pre',
  'script',
  'style',
  'mark',
]);

function extractPlainText(node: ElementContent | Element): string {
  if (node.type === 'text') {
    return typeof node.value === 'string' ? node.value : '';
  }
  if (node.type === 'element' && Array.isArray(node.children)) {
    return node.children.map(extractPlainText).join('');
  }
  return '';
}

function hasAbcLanguageClass(codeEl: Element): boolean {
  const rawClass: unknown = codeEl.properties?.className;
  const classes: string[] = Array.isArray(rawClass)
    ? rawClass.map(String)
    : typeof rawClass === 'string'
      ? rawClass.split(/\s+/)
      : [];
  return classes.some((cls) => cls === 'language-abc' || cls === 'lang-abc');
}

/**
 * Intercepts Markdown fenced ```` ```abc ```` blocks BEFORE `rehypeHighlight`
 * so syntax highlighting cannot corrupt raw ABC notation text.
 *
 * Replaces `<pre><code class="language-abc">...</code></pre>` with a clean
 * `<pre data-abc-notation="...">` marker that `MDXContent` routes to the
 * lazily loaded `AbcNotationBlock` client component.
 */
export function rehypeAbcBlocks() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'pre') return;
      if (!Array.isArray(node.children) || node.children.length === 0) return;

      const codeChild = node.children.find(
        (child): child is Element =>
          child.type === 'element' && child.tagName === 'code'
      );
      if (!codeChild || !hasAbcLanguageClass(codeChild)) return;

      const rawNotation = extractPlainText(codeChild).trim();
      if (!rawNotation) return;

      node.properties = {
        ...(node.properties ?? {}),
        'data-abc-notation': rawNotation,
      };
      node.children = [];
    });
  };
}

function isWhitespaceText(node: ElementContent): boolean {
  return node.type === 'text' && node.value.trim() === '';
}

function markDescendantImagesInline(node: Element): void {
  if (!Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (child.type !== 'element') continue;
    if (child.tagName === 'img') {
      child.properties = child.properties ?? {};
      child.properties['data-inline'] = 'true';
    } else {
      markDescendantImagesInline(child);
    }
  }
}

/**
 * Unwraps standalone `<p><img ... /></p>` nodes so block-level `<figure>`
 * wrappers produced by the MDX `img` override are always valid HTML5 with
 * zero React hydration warnings.
 *
 * Any `<img>` that remains inside a `<p>` alongside text is flagged with
 * `data-inline="true"` so `MediaFigure` renders inline-safe `<span>` markup.
 */
export function rehypeUnwrapImages() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'p') return;
      if (index === undefined || !parent || !('children' in parent)) return;
      if (!Array.isArray(node.children) || node.children.length === 0) return;

      const meaningful = node.children.filter((child) => !isWhitespaceText(child));
      if (
        meaningful.length === 1 &&
        meaningful[0].type === 'element' &&
        meaningful[0].tagName === 'img'
      ) {
        parent.children.splice(index, 1, meaningful[0]);
        return index;
      }

      markDescendantImagesInline(node);
    });
  };
}

function transformHighlightMarks(parent: Root | Element): void {
  if (!Array.isArray(parent.children) || parent.children.length === 0) return;

  const nextChildren: ElementContent[] = [];

  for (const child of parent.children) {
    if (child.type === 'element') {
      if (!HIGHLIGHT_SKIP_TAGS.has(child.tagName)) {
        transformHighlightMarks(child);
      }
      nextChildren.push(child);
      continue;
    }

    if (child.type === 'text' && typeof child.value === 'string' && child.value.includes('==')) {
      const parts = child.value.split(/(==[^=\n]+==)/g);
      if (parts.length > 1) {
        for (const part of parts) {
          if (!part) continue;
          if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
            nextChildren.push({
              type: 'element',
              tagName: 'mark',
              properties: {
                className: ['mds-obsidian-mark'],
              },
              children: [{ type: 'text', value: part.slice(2, -2) }],
            });
          } else {
            nextChildren.push({ type: 'text', value: part } as Text);
          }
        }
        continue;
      }
    }

    nextChildren.push(child as ElementContent);
  }

  parent.children = nextChildren;
}

/**
 * Transforms Obsidian-style callouts (`> [!note]`, `[!tip]`, `[!warning]`,
 * `[!info]`, `[!important]`) and inline `==highlight==` marks while safely
 * handling empty blockquotes, non-text first children, and highlighted code
 * blocks (`<pre><code><span>...</span></code></pre>`).
 */
export function rehypeObsidianFeatures() {
  return (tree: Root) => {
    // 1. Transform > [!note] / [!tip] / [!warning] / [!info] / [!important] blockquotes
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'blockquote') return;
      if (!Array.isArray(node.children) || node.children.length === 0) return;

      const firstPIndex = node.children.findIndex(
        (c): c is Element => c.type === 'element' && c.tagName === 'p'
      );
      if (firstPIndex === -1) return;

      const firstP = node.children[firstPIndex];
      if (
        !firstP ||
        firstP.type !== 'element' ||
        !Array.isArray(firstP.children) ||
        firstP.children.length === 0
      ) {
        return;
      }

      const firstChild = firstP.children[0];
      if (!firstChild || firstChild.type !== 'text' || typeof firstChild.value !== 'string') {
        return;
      }

      const match = firstChild.value.match(CALLOUT_RE);
      if (!match) return;

      node.properties = node.properties ?? {};
      node.properties['data-callout'] = match[1].toLowerCase();
      firstChild.value = firstChild.value.slice(match[0].length);

      // If the marker sat alone on its own paragraph, drop the empty paragraph
      const hasRemainingContent = firstP.children.some(
        (child) => !(child.type === 'text' && child.value.trim() === '')
      );
      if (!hasRemainingContent) {
        node.children.splice(firstPIndex, 1);
      }
    });

    // 2. Transform ==highlight== in text nodes (excluding code/pre descendants)
    transformHighlightMarks(tree);
  };
}
