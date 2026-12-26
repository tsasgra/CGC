import katex from 'katex';
import 'katex/dist/katex.min.css';

const LATEX_CMD_REGEX =
  /\\(?:frac|dfrac|tfrac|sqrt|lim|int|iint|iiint|oint|sum|prod|det|sin|cos|tan|cot|arcsin|arccos|arctan|ln|log|exp|cdot|times|div|pm|mp|to|rightarrow|Rightarrow|iff|implies|infty|alpha|beta|gamma|delta|Delta|lambda|varphi|phi|theta|pi|sigma|omega|partial|nabla|left|right|operatorname|text|mathbf|mathbb|mathcal|le|leq|ge|geq|neq|ne|sim|approx|equiv|in|notin|subset|cup|cap|forall|exists|quad|qquad|begin|end)\b/;

const VIETNAMESE_PROSE_REGEX =
  /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;

function renderKatexSafe(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return expr;
  }
}

function normalizeLatexDelimiters(raw: string): string {
  let out = raw;
  // Convert \[ ... \] -> $$ ... $$
  out = out.replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner: string) => `$$${inner}$$`);
  // Convert \( ... \) -> $ ... $
  out = out.replace(/\\\(([\s\S]+?)\\\)/g, (_m, inner: string) => `$${inner}$`);
  return out;
}

function isPureBareLatex(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.includes('$')) return false;
  if (!LATEX_CMD_REGEX.test(trimmed)) return false;
  // Remove \text{...} blocks before checking for Vietnamese prose
  const withoutTextCmd = trimmed.replace(/\\text\{[^}]*\}/g, '');
  return !VIETNAMESE_PROSE_REGEX.test(withoutTextCmd);
}

/**
 * Auto-wraps common bare LaTeX commands inside mixed prose (e.g. "Kết quả \frac{3}{2}")
 * only when the segment is not already inside $...$.
 */
function wrapBareLatexInProse(segment: string): string {
  if (!LATEX_CMD_REGEX.test(segment)) return segment;
  return segment.replace(
    /(\\(?:d?frac|tfrac)\{[^{}]*\}\{[^{}]*\}|\\sqrt(?:\[[^\]]*\])?\{[^{}]*\}|\\(?:lim|int|sum|prod)(?:_\{[^{}]*\})?(?:\^\{[^{}]*\})?)/g,
    (match) => `$${match}$`
  );
}

interface MathBlockProps {
  latex: string;
  className?: string;
}

/**
 * Renders a display-mode LaTeX formula using KaTeX.
 */
export function MathBlock({ latex, className = '' }: MathBlockProps) {
  const cleaned = latex
    .replace(/^\\\[|\\\]$/g, '')
    .replace(/^\\\(|\\\)$/g, '')
    .replace(/^\$\$|\$\$$/g, '')
    .replace(/^\$|\$$/g, '')
    .trim();

  const html = renderKatexSafe(cleaned, true);

  return (
    <div
      className={`overflow-x-auto py-1 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders mixed Vietnamese prose with inline `$...$`, `\(...\)`, display `$$...$$`, `\[...\]`,
 * and even unwrapped bare LaTeX expressions (e.g. `\frac{3}{2}`) via KaTeX.
 */
export function MathText({ text, className = '' }: MathTextProps) {
  if (!text) return null;

  const normalized = normalizeLatexDelimiters(text);

  // Entire string is a bare LaTeX expression without $ delimiters (e.g. "\frac{3}{2}")
  if (isPureBareLatex(normalized)) {
    const html = renderKatexSafe(normalized, false);
    return (
      <span
        className={`inline-block align-baseline ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Split by $$...$$ or $...$
  const rawParts = normalized.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  // Auto-wrap bare LaTeX fragments that appear inside non-math prose segments
  const parts = rawParts.flatMap((part) => {
    if (part.startsWith('$') && part.endsWith('$')) return [part];
    const wrapped = wrapBareLatexInProse(part);
    if (wrapped === part) return [part];
    return wrapped.split(/(\$[^$\n]+?\$)/g);
  });

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;

        if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
          const expr = part.slice(2, -2).trim();
          const html = renderKatexSafe(expr, true);
          return (
            <span
              key={idx}
              className="my-1 block overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const expr = part.slice(1, -1).trim();
          const html = renderKatexSafe(expr, false);
          return (
            <span
              key={idx}
              className="inline-block align-baseline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
