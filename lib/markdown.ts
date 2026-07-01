/**
 * A lightweight, client-side safe Markdown to HTML parser.
 * Converts basic Markdown syntax into styled HTML.
 */
export function parseMarkdown(markdown: string): string {
  if (!markdown) return '<p class="text-slate-600 italic">Start typing to see preview...</p>';

  // Escape HTML tags to prevent XSS (basic sanitization)
  let html = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 1. Code blocks (```lang ... ```)
  html = html.replace(/```([\s\S]*?)```/gm, (match, code) => {
    // Trim initial newline if any
    const cleanCode = code.replace(/^\r?\n/, '');
    return `<pre class="bg-slate-950 border border-slate-800/80 rounded-xl p-4 font-mono text-sm my-4 text-slate-300 overflow-x-auto"><code class="block">${cleanCode}</code></pre>`;
  });

  // Split into lines for block-level parsing
  const lines = html.split(/\r?\n/);
  const resultLines: string[] = [];
  let inList = false;
  let listType: 'ul' | 'ol' | null = null;

  const closeListIfNeeded = () => {
    if (inList) {
      resultLines.push(listType === 'ol' ? '</ol>' : '</ul>');
      inList = false;
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmed = line.trim();

    // Skip inside code blocks (handled above, but since we split by lines we need to check if we are in a code block placeholder)
    if (trimmed.startsWith('<pre') || trimmed.endsWith('</pre>')) {
      closeListIfNeeded();
      resultLines.push(line);
      continue;
    }

    // Headers
    if (trimmed.startsWith('# ')) {
      closeListIfNeeded();
      resultLines.push(`<h1 class="text-2xl font-extrabold text-white mt-6 mb-3 tracking-tight">${trimmed.substring(2)}</h1>`);
    } else if (trimmed.startsWith('## ')) {
      closeListIfNeeded();
      resultLines.push(`<h2 class="text-xl font-bold text-white mt-5 mb-2.5 tracking-tight">${trimmed.substring(3)}</h2>`);
    } else if (trimmed.startsWith('### ')) {
      closeListIfNeeded();
      resultLines.push(`<h3 class="text-lg font-bold text-white mt-4 mb-2 tracking-tight">${trimmed.substring(4)}</h3>`);
    }
    // Blockquotes
    else if (trimmed.startsWith('&gt; ') || trimmed.startsWith('> ')) {
      closeListIfNeeded();
      const quoteText = trimmed.startsWith('&gt; ') ? trimmed.substring(5) : trimmed.substring(2);
      resultLines.push(`<blockquote class="border-l-4 border-violet-500 pl-4 my-4 italic text-slate-400">${quoteText}</blockquote>`);
    }
    // Unordered Lists
    else if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('+ ')) {
      if (!inList || listType !== 'ul') {
        closeListIfNeeded();
        resultLines.push('<ul class="list-disc pl-6 my-3 space-y-1.5 text-slate-300">');
        inList = true;
        listType = 'ul';
      }
      resultLines.push(`<li class="leading-relaxed">${trimmed.substring(2)}</li>`);
    }
    // Ordered Lists
    else if (/^\d+\.\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s(.*)/);
      const listContent = match ? match[2] : trimmed;
      if (!inList || listType !== 'ol') {
        closeListIfNeeded();
        resultLines.push('<ol class="list-decimal pl-6 my-3 space-y-1.5 text-slate-300">');
        inList = true;
        listType = 'ol';
      }
      resultLines.push(`<li class="leading-relaxed">${listContent}</li>`);
    }
    // Horizontal Rule
    else if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      closeListIfNeeded();
      resultLines.push('<hr class="my-6 border-slate-800" />');
    }
    // Empty Line
    else if (trimmed === '') {
      closeListIfNeeded();
      resultLines.push('<div class="h-3"></div>');
    }
    // Standard Paragraph
    else {
      closeListIfNeeded();
      resultLines.push(`<p class="my-2.5 text-slate-300 leading-relaxed">${line}</p>`);
    }
  }

  closeListIfNeeded();
  html = resultLines.join('\n');

  // Inline styling replacements:
  // 2. Bold (**bold** or __bold__)
  html = html
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>');

  // 3. Italic (*italic* or _italic_)
  html = html
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>');

  // 4. Inline Code (`code`)
  html = html.replace(/`(.*?)`/g, '<code class="bg-slate-900 border border-slate-800/60 px-1.5 py-0.5 rounded text-violet-400 font-mono text-xs">$1</code>');

  // 5. Links ([text](url))
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-violet-400 hover:text-violet-300 underline font-medium">$1</a>');

  return html;
}
