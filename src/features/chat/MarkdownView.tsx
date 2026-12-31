import React, { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';

interface MarkdownViewProps {
  content: string;
}

marked.setOptions({
  breaks: true,
  gfm: true,
});

function renderRichMarkdown(source: string): string {
  const mathTokens: Array<{ placeholder: string; html: string }> = [];
  let tokenIndex = 0;

  let protectedText = source.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const placeholder = `%%ATHAR_MATH_${tokenIndex++}%%`;
    const rendered = katex.renderToString(expr.trim(), {
      displayMode: true,
      throwOnError: false,
    });
    mathTokens.push({ placeholder, html: rendered });
    return `\n\n${placeholder}\n\n`;
  });

  protectedText = protectedText.replace(/(?<!\$)\$([^\n$]+?)\$(?!\$)/g, (_, expr: string) => {
    const placeholder = `%%ATHAR_MATH_${tokenIndex++}%%`;
    const rendered = katex.renderToString(expr.trim(), {
      displayMode: false,
      throwOnError: false,
    });
    mathTokens.push({ placeholder, html: rendered });
    return placeholder;
  });

  const rawHtml = marked.parse(protectedText, { async: false }) as string;
  const wrappedTables = rawHtml
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');

  let cleanHtml = DOMPurify.sanitize(wrappedTables, {
    USE_PROFILES: { html: true },
  });

  for (const token of mathTokens) {
    cleanHtml = cleanHtml.replace(token.placeholder, token.html);
  }

  return cleanHtml;
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  const html = useMemo(() => renderRichMarkdown(content), [content]);

  return (
    <div
      className="athar-prose"
      dir="auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};