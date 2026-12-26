import { Fragment, useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  /** When true, treats the entire string as a single display LaTeX formula (even without $ delimiters). */
  block?: boolean;
  className?: string;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'inline-math'; value: string }
  | { type: 'block-math'; value: string };

const MATH_TOKEN_REGEX = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\.|[^$\\])+\$)/g;

function renderKatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return latex;
  }
}

function splitMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(MATH_TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, idx) });
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      segments.push({ type: 'block-math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('\\[') && raw.endsWith('\\]')) {
      segments.push({ type: 'block-math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('\\(') && raw.endsWith('\\)')) {
      segments.push({ type: 'inline-math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      segments.push({ type: 'inline-math', value: raw.slice(1, -1) });
    } else {
      segments.push({ type: 'text', value: raw });
    }
    lastIndex = idx + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }
  return segments;
}

/**
 * Renders lightweight inline Markdown (**bold**, *italic*, `code`) for non-math text chunks.
 */
function renderInlineMarkdown(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-[#93C5FD]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function MathText({ text, block = false, className = '' }: MathTextProps) {
  const content = text ?? '';

  const blockHtml = useMemo(() => {
    if (!block) return null;
    const stripped = content
      .trim()
      .replace(/^\$\$([\s\S]*)\$\$$/, '$1')
      .replace(/^\$([\s\S]*)\$$/, '$1')
      .replace(/^\\\[([\s\S]*)\\\]$/, '$1');
    return renderKatexHtml(stripped, true);
  }, [block, content]);

  const segments = useMemo(() => {
    if (block) return [];
    return splitMathSegments(content);
  }, [block, content]);

  if (block && blockHtml !== null) {
    return (
      <div
        className={`overflow-x-auto py-1 text-white ${className}`}
        dangerouslySetInnerHTML={{ __html: blockHtml }}
      />
    );
  }

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'block-math') {
          return (
            <span
              key={i}
              className="my-2 block overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: renderKatexHtml(seg.value, true) }}
            />
          );
        }
        if (seg.type === 'inline-math') {
          return (
            <span
              key={i}
              className="mx-0.5 inline-block align-middle"
              dangerouslySetInnerHTML={{ __html: renderKatexHtml(seg.value, false) }}
            />
          );
        }
        return <Fragment key={i}>{renderInlineMarkdown(seg.value, `t-${i}`)}</Fragment>;
      })}
    </span>
  );
}
