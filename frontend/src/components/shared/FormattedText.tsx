'use client';

import React from 'react';
import katex from 'katex';

/**
 * Safely renders inline/display LaTeX ($...$, $$...$$, \(...\), \[...\])
 * using KaTeX alongside inline markdown (**bold**, __bold__, *italic*, `code`).
 */
export function FormattedText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  if (!text) return null;

  const nodes = parseRichText(text);
  return <span className={className}>{nodes}</span>;
}

/**
 * Renders a standalone Maths/Physics/Chemistry formula block in crisp KaTeX.
 * Automatically converts common Unicode math symbols (x², ½mv², P₁V₁, ×, ÷, √, λ, Ω)
 * into clean LaTeX when raw LaTeX isn't already supplied.
 */
export function FormulaBlock({
  formula,
  className,
}: {
  formula: string;
  className?: string;
}) {
  if (!formula) return null;

  const trimmed = formula.trim();
  const isRawLatex =
    trimmed.includes('\\') ||
    (trimmed.startsWith('$$') && trimmed.endsWith('$$')) ||
    (trimmed.startsWith('$') && trimmed.endsWith('$'));

  const latex = isRawLatex
    ? trimmed.replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '')
    : unicodeToLatex(trimmed);

  const html = renderKatexSafe(latex, true);
  if (!html) {
    return (
      <div
        className={
          className ||
          'px-4 py-3 rounded-xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30 font-mono text-sm font-semibold text-brand-900 dark:text-brand-200'
        }
      >
        {formula}
      </div>
    );
  }

  return (
    <div
      className={
        className ||
        'px-4 py-3 rounded-xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30 text-brand-900 dark:text-brand-200 overflow-x-auto'
      }
      // KaTeX escapes/sanitizes output when trust: false
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function renderKatexSafe(expr: string, displayMode: boolean): string | null {
  try {
    return katex.renderToString(expr, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return null;
  }
}

function unicodeToLatex(raw: string): string {
  const supMap: Record<string, string> = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
    'ⁿ': 'n',
    '⁻': '-',
    '⁺': '+',
  };
  const subMap: Record<string, string> = {
    '₀': '0',
    '₁': '1',
    '₂': '2',
    '₃': '3',
    '₄': '4',
    '₅': '5',
    '₆': '6',
    '₇': '7',
    '₈': '8',
    '₉': '9',
    'ₙ': 'n',
  };

  let s = raw
    .replace(/½/g, '\\frac{1}{2}')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/−/g, '-')
    .replace(/≤/g, '\\leq ')
    .replace(/≥/g, '\\geq ')
    .replace(/≠/g, '\\neq ')
    .replace(/±/g, '\\pm ')
    .replace(/⇒/g, '\\Rightarrow ')
    .replace(/→/g, '\\rightarrow ')
    .replace(/⇌/g, '\\rightleftharpoons ')
    .replace(/λ/g, '\\lambda ')
    .replace(/θ/g, '\\theta ')
    .replace(/π/g, '\\pi ')
    .replace(/Ω/g, '\\Omega ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/ρ/g, '\\rho ')
    .replace(/μ/g, '\\mu ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/Φ/g, '\\Phi ')
    .replace(/°/g, '^{\\circ}')
    .replace(/·/g, '\\cdot ')
    .replace(/∫/g, '\\int ')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([a-zA-Z0-9]+)/g, '\\sqrt{$1}');

  // Group superscript Unicode runs: x² -> x^{2}
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺]+/g, (run) => {
    const conv = Array.from(run).map((ch) => supMap[ch] ?? ch).join('');
    return `^{${conv}}`;
  });

  // Group subscript Unicode runs: H₂O -> H_{2}O
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉ₙ]+/g, (run) => {
    const conv = Array.from(run).map((ch) => subMap[ch] ?? ch).join('');
    return `_{${conv}}`;
  });

  return s;
}

function parseRichText(input: string): React.ReactNode[] {
  // Priority order: display math $$...$$ / \[...\], inline math $...$ / \(...\), markdown bold/italic/code
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^\$\n]+\$|\\\([^)]+?\\\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|`[^`]+`)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (
      (token.startsWith('$$') && token.endsWith('$$')) ||
      (token.startsWith('\\[') && token.endsWith('\\]'))
    ) {
      const expr = token.slice(2, -2).trim();
      const html = renderKatexSafe(expr, true);
      nodes.push(
        html ? (
          <span
            key={key++}
            className="block my-2 overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <code key={key++}>{expr}</code>
        )
      );
    } else if (
      (token.startsWith('$') && token.endsWith('$')) ||
      (token.startsWith('\\(') && token.endsWith('\\)'))
    ) {
      const expr =
        token.startsWith('$') ? token.slice(1, -1).trim() : token.slice(2, -2).trim();
      const html = renderKatexSafe(expr, false);
      nodes.push(
        html ? (
          <span
            key={key++}
            className="inline-block align-middle mx-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <code key={key++}>{expr}</code>
        )
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key++} className="font-bold">
          {parseRichText(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {parseRichText(token.slice(1, -1))}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes;
}
