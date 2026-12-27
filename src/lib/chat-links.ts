import { portfolio } from "@/data/portfolio";

const { personal, projects, openSource } = portfolio;

export const chatLinks: Record<string, string> = {
  ...Object.fromEntries(projects.map((project) => [project.title, project.links.github])),
  AutoML: projects.find((project) => project.title === "AutoML Framework")!.links.github,
  GitHub: personal.github,
  LinkedIn: personal.linkedin,
  LeetCode: personal.leetcodeUrl,
  Instagram: personal.instagram,
  [personal.email]: `mailto:${personal.email}`,
  Email: `mailto:${personal.email}`,
  Resume: personal.resumeUrl,
  [personal.resumeUrl]: personal.resumeUrl,
  "Open Source": "/#open-source",
  "Pull requests": openSource.githubSearchUrl,
  "Public repositories": `${personal.github}?tab=repositories`,
  "Social profiles": "/#contact",
  Projects: "/#projects",
  Skills: "/#skills",
  Education: "/#education",
  Contact: "/#contact",
  "Developer activity": "/#activity",
  About: "/#about",
};

for (const entry of openSource.featured) {
  const [repo, number] = entry.split("#");
  chatLinks[entry] = `https://github.com/${repo}/pull/${number}`;
  chatLinks[repo] = `https://github.com/${repo}`;
}

const byLabel = new Map(Object.entries(chatLinks).map(([label, url]) => [label.toLowerCase(), url]));
const approved = new Set(byLabel.values());

export function normalizeChatLinks(text: string) {
  return text.replace(
    /!?\[([^\]]+)\]\(([^)]+)\)|https?:\/\/[^\s<>()]+/gi,
    (raw, label?: string, url?: string) => {
      if (label && url) {
        const href = byLabel.get(label.toLowerCase()) ?? url;
        return approved.has(href) ? `[${label}](${href})` : label;
      }
      const clean = raw.replace(/[.,;:!?]+$/, "");
      return approved.has(clean) ? raw : "[unverified link removed]" + raw.slice(clean.length);
    },
  );
}
