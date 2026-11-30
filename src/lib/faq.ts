/**
 * Pulls question-and-answer pairs out of an article's "## FAQ" section, so they can be
 * described with FAQPage structured data. The section stays the single source: what the
 * schema says is exactly what readers see on the page.
 *
 * Expected Markdown:
 *
 *   ## FAQ
 *   ### Question one?
 *   Answer paragraph(s).
 *   ### Question two?
 *   ...
 */
export interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_HEADING = /^##\s+(?:faq|frequently asked questions)\s*$/i;

/** Markdown to plain text for schema values: keeps link text, drops formatting. */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractFaq(markdown: string): FaqItem[] {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => FAQ_HEADING.test(line.trim()));
  if (start === -1) return [];

  const items: FaqItem[] = [];
  let current: { question: string; body: string[] } | undefined;
  const flush = () => {
    if (!current) return;
    const answer = toPlainText(current.body.join('\n'));
    if (answer) items.push({ question: toPlainText(current.question), answer });
  };

  for (const line of lines.slice(start + 1)) {
    if (/^##\s/.test(line)) break; // next top-level section ends the FAQ
    const question = line.match(/^###\s+(.+)$/);
    if (question) {
      flush();
      current = { question: question[1]!, body: [] };
    } else if (current) {
      current.body.push(line);
    }
  }
  flush();
  return items;
}
