/**
 * Markdown rendering for the terminal. We render assistant output as we
 * stream it for one-shot commands, and render full messages for chat.
 */
import { marked } from 'marked';
// marked-terminal ships without types; this declaration file lives at
// src/types/marked-terminal.d.ts.
import { markedTerminal } from 'marked-terminal';

// `markedTerminal` returns a Marked extension; types are loose, hence the cast.
marked.use(markedTerminal() as any);

export function renderMarkdown(md: string): string {
  return String(marked.parse(md));
}

export function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    ts: 'TypeScript',
    tsx: 'TypeScript',
    js: 'JavaScript',
    jsx: 'JavaScript',
    py: 'Python',
    go: 'Go',
    rs: 'Rust',
    java: 'Java',
    kt: 'Kotlin',
    rb: 'Ruby',
    php: 'PHP',
    cs: 'C#',
    cpp: 'C++',
    c: 'C',
    swift: 'Swift',
    sh: 'Bash',
  };
  return map[ext] ?? 'the same language as the source';
}
