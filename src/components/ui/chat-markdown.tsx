import React from "react";
import { chatLinks } from "@/lib/chat-links";

const destinations = new Map(Object.entries(chatLinks).map(([name, url]) => [name.toLowerCase(), url]));
const names = [...destinations.keys()]
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const mention = new RegExp(`(?<![\\w@/])(${names.join("|")})(?![\\w@/])`, "gi");

function linkMentions(text: string, prefix: string) {
  return text.split(mention).map((part, index) => {
    if (index % 2 === 0) return part;
    const href = destinations.get(part.toLowerCase())!;
    return (
      <a
        key={`${prefix}-mention-${index}`}
        href={href}
        target={href.startsWith("https:") ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="underline decoration-gold/45 underline-offset-4 hover:text-gold-bright"
      >
        {part}
      </a>
    );
  });
}

/**
 * Lightweight, safe React markdown renderer (no dangerouslySetInnerHTML)
 * covering tables, headings, lists, code blocks, inline code, bold, italic,
 * links, and paragraphs for assistant responses.
 */

function isTableSeparator(line: string): boolean {
  return /^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

const allowedLinks = new Set(destinations.values());

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Matches: [label](url), <https://...>/<mailto:...>, bare https://..., **bold**, `code`, *italic*
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|<((?:https?:\/\/|mailto:)[^>\s]+)>|(https?:\/\/[^\s<>()]+)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\n]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(...linkMentions(text.slice(lastIndex, match.index), `${keyPrefix}-${lastIndex}`));
    }

    const key = `${keyPrefix}-${tokenIndex++}`;

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = destinations.get(label.toLowerCase()) ?? match[3];
      if (allowedLinks.has(href)) {
        const external = /^https?:\/\//i.test(href);
        tokens.push(
          <a
            key={key}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="break-all underline decoration-gold/45 underline-offset-4 transition-colors hover:text-gold-bright hover:decoration-gold-bright"
          >
            {label}
          </a>,
        );
      } else {
        tokens.push(label);
      }
    } else if (match[4] !== undefined) {
      const href = match[4];
      if (!allowedLinks.has(href)) {
        tokens.push(href);
        lastIndex = pattern.lastIndex;
        continue;
      }
      const external = /^https?:\/\//i.test(href);
      const label = href.replace(/^mailto:/i, "");
      tokens.push(
        <a
          key={key}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="break-all underline decoration-gold/45 underline-offset-4 transition-colors hover:text-gold-bright hover:decoration-gold-bright"
        >
          {label}
        </a>,
      );
    } else if (match[5] !== undefined) {
      const rawUrl = match[5];
      const cleanUrl = rawUrl.replace(/[.,;:!?]+$/, "");
      const trailing = rawUrl.slice(cleanUrl.length);
      if (!allowedLinks.has(cleanUrl)) {
        tokens.push(rawUrl);
        lastIndex = pattern.lastIndex;
        continue;
      }
      tokens.push(
        <React.Fragment key={key}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all underline decoration-gold/45 underline-offset-4 transition-colors hover:text-gold-bright hover:decoration-gold-bright"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>,
      );
    } else if (match[6] !== undefined) {
      tokens.push(
        <strong key={key} className="font-bold text-gold-bright">
          {linkMentions(match[6], key)}
        </strong>,
      );
    } else if (match[7] !== undefined) {
      tokens.push(
        <code
          key={key}
          className="rounded bg-maroon-deep/70 px-1.5 py-0.5 font-mono text-[12.5px] text-gold-bright"
        >
          {match[7]}
        </code>,
      );
    } else if (match[8] !== undefined) {
      tokens.push(
        <em key={key} className="italic">
          {linkMentions(match[8], key)}
        </em>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(...linkMentions(text.slice(lastIndex), `${keyPrefix}-${lastIndex}`));
  }

  return tokens;
}

export function ChatMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl border border-gold/15 bg-maroon-deep/80 p-3 font-mono text-[12.5px] leading-relaxed text-gold-bright"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Markdown table (header line + separator line)
    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }

      blocks.push(
        <div
          key={`table-${i}`}
          className="-mx-1 overflow-x-auto rounded-xl border border-gold/20"
        >
          <table className="w-full min-w-[420px] border-collapse text-left text-[13px] leading-[1.5]">
            <thead>
              <tr className="border-b border-gold/20 bg-maroon-deep/75">
                {headers.map((header, cellIndex) => (
                  <th
                    key={cellIndex}
                    className="px-3 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-gold-bright"
                  >
                    {renderInline(header, `th-${i}-${cellIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="border-b border-gold/10 last:border-b-0"
                >
                  {headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-2.5 align-top text-gold/90">
                      {renderInline(row[cellIndex] ?? "", `td-${i}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Horizontal rule
    if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
      blocks.push(<hr key={`hr-${i}`} className="border-gold/15" />);
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^\s{0,3}(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      blocks.push(
        <p
          key={`h-${i}`}
          className={
            level <= 2
              ? "font-display text-[15px] font-extrabold uppercase tracking-[-0.01em] text-gold-bright"
              : "font-sans text-[14px] font-bold text-gold-bright"
          }
        >
          {renderInline(text, `h-${i}`)}
        </p>,
      );
      i += 1;
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1.5 pl-5 marker:text-gold-bright/80">
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `ul-${i}-${itemIndex}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal space-y-1.5 pl-5 marker:text-gold-bright/80">
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `ol-${i}-${itemIndex}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^\s{0,3}#{1,4}\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="whitespace-pre-line">
          {renderInline(paraLines.join("\n"), `p-${i}`)}
        </p>,
      );
    }
  }

  return <div className="space-y-3">{blocks}</div>;
}

