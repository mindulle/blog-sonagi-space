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

function getCodeLanguageClasses(codeEl: Element): string[] {
  const rawClass: unknown = codeEl.properties?.className;
  return Array.isArray(rawClass)
    ? rawClass.map(String)
    : typeof rawClass === 'string'
      ? rawClass.split(/\s+/)
      : [];
}

function hasLanguageClass(codeEl: Element, names: string[]): boolean {
  const classes = getCodeLanguageClasses(codeEl).map((c) => c.toLowerCase());
  return names.some((name) =>
    classes.some((cls) => cls === `language-${name}` || cls === `lang-${name}`)
  );
}

function createFenceInterceptor(
  languageNames: string[],
  dataAttribute: string
) {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'pre') return;
      if (!Array.isArray(node.children) || node.children.length === 0) return;

      const codeChild = node.children.find(
        (child): child is Element =>
          child.type === 'element' && child.tagName === 'code'
      );
      if (!codeChild || !hasLanguageClass(codeChild, languageNames)) return;

      const rawSource = extractPlainText(codeChild).trim();
      if (!rawSource) return;

      node.properties = {
        ...(node.properties ?? {}),
        [dataAttribute]: rawSource,
      };
      node.children = [];
    });
  };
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
  return createFenceInterceptor(['abc'], 'data-abc-notation');
}

/**
 * Intercepts Markdown fenced ```` ```mermaid ```` blocks BEFORE `rehypeHighlight`
 * so syntax highlighting cannot corrupt raw Mermaid diagram syntax.
 */
export function rehypeMermaidBlocks() {
  return createFenceInterceptor(['mermaid'], 'data-mermaid-source');
}

/**
 * Intercepts Markdown fenced ```` ```video ```` blocks BEFORE `rehypeHighlight`
 * so `MDXContent` routes them to `MediaVideo` with strict URL sanitization.
 */
export function rehypeVideoBlocks() {
  return createFenceInterceptor(['video'], 'data-video-fence');
}

/**
 * Intercepts Markdown fenced ```` ```draw ```` (or ```` ```sonagi-draw ````)
 * blocks BEFORE `rehypeHighlight` so `MDXContent` routes them to
 * `SonagiDrawBlock` with strict URL sanitization.
 */
export function rehypeDrawBlocks() {
  return createFenceInterceptor(['draw', 'sonagi-draw'], 'data-draw-fence');
}

interface MdxJsxAttribute {
  type: 'mdxJsxAttribute';
  name: string;
  value?: string | number | boolean | null | { type?: string; value?: string };
}

interface MdxJsxElementNode {
  type: 'mdxJsxFlowElement' | 'mdxJsxTextElement';
  name: string | null;
  attributes?: Array<MdxJsxAttribute | { type: string }>;
  children?: Array<MdxJsxElementNode | ElementContent>;
}

function getMdxAttrValue(
  node: MdxJsxElementNode,
  attrNames: string[]
): string | boolean | undefined {
  const attrs = Array.isArray(node.attributes) ? node.attributes : [];
  for (const attr of attrs) {
    if (attr.type !== 'mdxJsxAttribute') continue;
    const typed = attr as MdxJsxAttribute;
    if (!attrNames.includes(typed.name.toLowerCase())) continue;
    // Boolean shorthand attribute like `<video controls loop autoPlay />` has `value: null`
    if (typed.value === null || typed.value === undefined) return true;
    if (typeof typed.value === 'string' || typeof typed.value === 'boolean') {
      return typed.value;
    }
    if (typeof typed.value === 'number') return String(typed.value);
    if (
      typeof typed.value === 'object' &&
      typed.value.type === 'mdxJsxAttributeValueExpression' &&
      typeof typed.value.value === 'string'
    ) {
      const expr = typed.value.value.trim();
      if (expr === 'true') return true;
      if (expr === 'false') return false;
    }
  }
  return undefined;
}

function extractSourceSrcFromNode(node: MdxJsxElementNode | Element): string {
  const children = Array.isArray(node.children) ? node.children : [];
  for (const child of children) {
    if (
      child.type === 'mdxJsxFlowElement' ||
      child.type === 'mdxJsxTextElement'
    ) {
      const jsxChild = child as MdxJsxElementNode;
      if (jsxChild.name?.toLowerCase() === 'source') {
        const src = getMdxAttrValue(jsxChild, ['src']);
        if (typeof src === 'string' && src.trim()) return src.trim();
      }
      const nested = extractSourceSrcFromNode(jsxChild);
      if (nested) return nested;
    } else if (child.type === 'element') {
      if (child.tagName.toLowerCase() === 'source') {
        const src = child.properties?.src;
        if (typeof src === 'string' && src.trim()) return src.trim();
      }
      const nested = extractSourceSrcFromNode(child);
      if (nested) return nested;
    }
  }
  return '';
}

function serializeVideoFenceLines(fields: Record<string, string | boolean | undefined>): string {
  const lines: string[] = [];
  for (const [key, val] of Object.entries(fields)) {
    if (val === undefined || val === false) continue;
    if (val === true) {
      lines.push(`${key}: true`);
    } else {
      const cleaned = val.replace(/[\r\n]+/g, ' ').trim();
      if (cleaned) lines.push(`${key}: ${cleaned}`);
    }
  }
  return lines.join('\n');
}

/**
 * Intercepts standard HTML/MDX `<video>` tags (including nested `<source src="...">`
 * children) and converts them into safe `<pre data-video-fence="...">` markers.
 *
 * Strips all untrusted/arbitrary attributes and event handlers so standard `<video>`
 * tags go through the exact same `MediaVideo` sanitizer, reduced-motion guard, and
 * no-autoplay-with-sound policy as ```` ```video ```` fences.
 */
export function rehypeSanitizeVideoElements() {
  return (tree: Root) => {
    visit(tree, (node, index, parent) => {
      if (index === undefined || !parent || !('children' in parent)) return;

      const typedNode = node as Element | MdxJsxElementNode;
      const isHastVideo =
        typedNode.type === 'element' &&
        typedNode.tagName.toLowerCase() === 'video';
      const isMdxVideo =
        (typedNode.type === 'mdxJsxFlowElement' ||
          typedNode.type === 'mdxJsxTextElement') &&
        typedNode.name?.toLowerCase() === 'video';

      if (!isHastVideo && !isMdxVideo) return;

      let fields: Record<string, string | boolean | undefined>;

      if (isMdxVideo) {
        const jsxNode = typedNode as MdxJsxElementNode;
        const directSrc = getMdxAttrValue(jsxNode, ['src']);
        const src =
          typeof directSrc === 'string' && directSrc.trim()
            ? directSrc.trim()
            : extractSourceSrcFromNode(jsxNode);
        const poster = getMdxAttrValue(jsxNode, ['poster']);
        const caption = getMdxAttrValue(jsxNode, ['caption']);
        const title = getMdxAttrValue(jsxNode, ['title']);
        const loop = getMdxAttrValue(jsxNode, ['loop']);
        const muted = getMdxAttrValue(jsxNode, ['muted']);
        const autoplay = getMdxAttrValue(jsxNode, ['autoplay']);
        const aspect = getMdxAttrValue(jsxNode, ['aspect']);

        fields = {
          src: src || 'invalid:',
          poster: typeof poster === 'string' ? poster : undefined,
          caption: typeof caption === 'string' ? caption : undefined,
          title: typeof title === 'string' ? title : undefined,
          loop: loop === true || loop === 'true',
          muted: muted === true || muted === 'true',
          autoplay: autoplay === true || autoplay === 'true',
          aspect: typeof aspect === 'string' ? aspect : undefined,
        };
      } else {
        const elNode = typedNode as Element;
        const props = elNode.properties ?? {};
        const directSrc = typeof props.src === 'string' ? props.src.trim() : '';
        const src = directSrc || extractSourceSrcFromNode(elNode);
        fields = {
          src: src || 'invalid:',
          poster: typeof props.poster === 'string' ? props.poster : undefined,
          caption: typeof props.caption === 'string' ? props.caption : undefined,
          title: typeof props.title === 'string' ? props.title : undefined,
          loop: Boolean(props.loop),
          muted: Boolean(props.muted),
          autoplay: Boolean(props.autoPlay ?? props.autoplay),
          aspect: typeof props.aspect === 'string' ? props.aspect : undefined,
        };
      }

      const replacement: Element = {
        type: 'element',
        tagName: 'pre',
        properties: {
          'data-video-fence': serializeVideoFenceLines(fields),
        },
        children: [],
      };

      (parent.children as Array<unknown>).splice(index, 1, replacement);
      return index;
    });
  };
}

/**
 * Unified rehype plugin that intercepts all 4 editorial rich-media fenced blocks
 * (`abc`, `mermaid`, `video`, `draw`) and standard `<video>` elements BEFORE `rehypeHighlight`.
 */
export function rehypeRichMediaBlocks() {
  const abc = rehypeAbcBlocks();
  const mermaid = rehypeMermaidBlocks();
  const video = rehypeVideoBlocks();
  const draw = rehypeDrawBlocks();
  const htmlVideo = rehypeSanitizeVideoElements();

  return (tree: Root) => {
    abc(tree);
    mermaid(tree);
    video(tree);
    draw(tree);
    htmlVideo(tree);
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
