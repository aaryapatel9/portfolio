export type PrStatus = "open" | "merged";

export type OpenSourcePr = {
  id: string;
  repo: string;
  number: number;
  title: string;
  summary: string;
  status: PrStatus;
  language: string | null;
  createdAt: string;
  mergedAt: string | null;
  updatedAt: string;
  url: string;
  featured: boolean;
};

export type OpenSourceResponse = {
  username: string;
  featured: OpenSourcePr[];
  additional: OpenSourcePr[];
  totalEligible: number;
  mergedCount: number;
  openCount: number;
  repoCount: number;
  languageCount: number;
};

export function parsePrIdentifier(identifier: string): { repo: string; number: number } | null {
  const match = identifier.trim().match(/^([^/#\s]+\/[^/#\s]+)#(\d+)$/);
  if (!match) return null;
  return { repo: match[1], number: Number(match[2]) };
}

export function normalizePrKey(repo: string, number: number): string {
  return `${repo.toLowerCase()}#${number}`;
}

/**
 * Turns a raw GitHub PR markdown body into a concise single-paragraph plain-text
 * summary suitable for card display.
 */
export function summarizePrBody(body: string | null | undefined, maxLength = 210): string {
  if (!body) return "No description provided.";

  const cleaned = body
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, " ")
    // Remove fenced code blocks
    .replace(/```[\s\S]*?```/g, " ")
    // Remove images ![alt](url)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // Convert links [label](url) -> label
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Strip heading markers, list bullets, blockquotes, checkboxes
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+\[[ xX]\]\s+|[-*+]\s+|\d+\.\s+)/gm, "")
    // Remove inline code backticks & emphasis markers
    .replace(/[`*_~]+/g, "")
    // Remove leftover HTML tags
    .replace(/<[^>]+>/g, " ")
    // Collapse whitespace
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "No description provided.";
  if (cleaned.length <= maxLength) return cleaned;

  const truncated = cleaned.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${(lastSpace > 80 ? truncated.slice(0, lastSpace) : truncated).trim()}…`;
}
