import { randomUUID } from "node:crypto";
import { portfolio } from "@/data/portfolio";
import { chatLinks } from "@/lib/chat-links";

// Store only canonical labels, never visitor text or model instructions.
type Context = { items: string[]; expires: number };
const contexts = new Map<string, Context>();
const groups = [
  portfolio.projects.map((project) => project.title),
  portfolio.openSource.featured,
  ["GitHub", "LinkedIn", "Instagram", "LeetCode", "Resume", "Email"],
  portfolio.skillAreas.flatMap((area) => area.tools),
];

export function previousItems(id?: string) {
  const entry = id && contexts.get(id);
  return entry && entry.expires > Date.now() ? entry.items : [];
}

export function rememberItems(reply: string, previous: string[]) {
  const text = reply.replace(/https?:\/\/\S+/gi, "").replace(/[‑–]/g, "-").toLowerCase();
  const lists = groups.map((group) => {
    const matches = new Map<number, string>();
    for (const label of new Set(group)) {
      const alternatives = [label, ...Object.keys(chatLinks).filter(
        (alias) => chatLinks[label] && chatLinks[alias] === chatLinks[label] && !alias.startsWith("/"),
      )];
      for (const name of alternatives) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const index = text.search(new RegExp(`(?<![\\w])${escaped}(?![\\w])`, "i"));
        if (index >= 0) matches.set(index, label);
      }
    }
    return [...matches].sort(([a], [b]) => a - b).map(([, label]) => label);
  });

  // Prefer an explicit list over incidental technologies mentioned in a description.
  const items = lists.find((list) => list.length);
  const ordered = items?.length === 1 && previous.includes(items[0]) ? previous : items;
  if (!ordered?.length) return;

  const now = Date.now();
  for (const [key, entry] of contexts) {
    if (entry.expires <= now || contexts.size >= 1000) contexts.delete(key);
    else break;
  }
  const id = randomUUID();
  contexts.set(id, { items: ordered, expires: now + 30 * 60_000 });
  return id;
}
