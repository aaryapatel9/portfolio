import { NextResponse } from "next/server";

import { portfolio } from "@/data/portfolio";

export const revalidate = 900;

type GithubCell = {
  date: string;
  count: number;
  level: number;
};

type GithubRow = {
  cells: GithubCell[];
};

function getGithubUsername() {
  return new URL(portfolio.personal.github).pathname.split("/").filter(Boolean).pop() ?? "aaryapatel9";
}

function parseContributionCount(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();

  if (/No contributions/i.test(normalized)) {
    return 0;
  }

  return Number(normalized.match(/(\d+)\s+contribution/i)?.[1] ?? 0);
}

function parseGithubCalendar(html: string) {
  const totalContributions = Number(html.match(/(\d+)\s+contributions?\s+in the last year/i)?.[1] ?? 0);
  const tooltipById = Object.fromEntries(
    [...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g)].map((m) => [m[1], m[2]]),
  );

  const rows: GithubRow[] = [];
  const trMatches = html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g);
  for (const trMatch of trMatches) {
    const rowHtml = trMatch[1];
    const cells: GithubCell[] = [];
    const tdMatches = rowHtml.matchAll(/<td[\s\S]*?>/g);
    for (const tdMatch of tdMatches) {
      const td = tdMatch[0];
      const date = td.match(/data-date="([^"]+)"/)?.[1];
      const level = td.match(/data-level="(\d+)"/)?.[1];
      const id = td.match(/id="([^"]+)"/)?.[1];
      if (!date || level === undefined) continue;
      const tooltipText = id ? tooltipById[id] ?? "" : "";
      cells.push({ date, level: Number(level), count: parseContributionCount(tooltipText) });
    }
    if (cells.length > 0) rows.push({ cells });
  }

  return { totalContributions, rows };
}

function parseCount(raw: string | undefined) {
  if (!raw) return undefined;
  const value = Number(raw.replace(/,/g, ""));
  return Number.isFinite(value) ? value : undefined;
}

/** Pulls a headline stat from the server-rendered GitHub profile page. */
function parseProfileCounter(html: string, label: string) {
  const pattern = new RegExp(
    `${label}\\s*<span[^>]*class="Counter"[^>]*>([\\d,]+)</span>`,
    "i",
  );
  return parseCount(html.match(pattern)?.[1]);
}

function parseProfileStats(html: string) {
  const followers = html.match(/([\d,]+)\s*<\/span>\s*followers/i)?.[1];
  const following = html.match(/([\d,]+)\s*<\/span>\s*following/i)?.[1];
  return {
    publicRepos: parseProfileCounter(html, "Repositories"),
    followers: parseCount(followers),
    following: parseCount(following),
    stars: parseProfileCounter(html, "Stars"),
  };
}

export async function GET() {
  try {
    const username = getGithubUsername();
    const [contribRes, userRes, reposRes, profileRes] = await Promise.all([
      fetch(`https://github.com/users/${username}/contributions`, {
        headers: { "user-agent": "Mozilla/5.0" },
        next: { revalidate },
      }),
      fetch(`https://api.github.com/users/${username}`, {
        headers: { "user-agent": "Mozilla/5.0", accept: "application/vnd.github.v3+json" },
        next: { revalidate },
      }),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
        headers: { "user-agent": "Mozilla/5.0", accept: "application/vnd.github.v3+json" },
        next: { revalidate },
      }),
      fetch(`https://github.com/${username}`, {
        headers: { "user-agent": "Mozilla/5.0" },
        next: { revalidate },
      }),
    ]);

    if (!contribRes.ok) {
      throw new Error(`GitHub contributions returned ${contribRes.status}`);
    }

    const html = await contribRes.text();
    const calendar = parseGithubCalendar(html);

    // The REST API is rate-limited on shared IPs, so fall back to the
    // server-rendered profile page for repos / followers / stars.
    const profileHtml = profileRes.ok ? await profileRes.text() : "";
    const htmlStats = profileHtml ? parseProfileStats(profileHtml) : null;

    let apiProfile: {
      publicRepos?: number;
      followers?: number;
      following?: number;
    } = {};
    if (userRes.ok) {
      const userData = await userRes.json();
      apiProfile = {
        publicRepos: userData.public_repos,
        followers: userData.followers,
        following: userData.following,
      };
    }

    let apiStars: number | undefined;
    if (reposRes.ok) {
      const repos = await reposRes.json();
      if (Array.isArray(repos)) {
        apiStars = repos.reduce(
          (acc: number, repo: { stargazers_count?: number }) => acc + (repo.stargazers_count ?? 0),
          0,
        );
      }
    }

    const profile = {
      publicRepos: apiProfile.publicRepos ?? htmlStats?.publicRepos,
      followers: apiProfile.followers ?? htmlStats?.followers,
      following: apiProfile.following ?? htmlStats?.following,
    };
    const stars = htmlStats?.stars ?? apiStars ?? 0;

    return NextResponse.json({
      username,
      ...calendar,
      ...profile,
      stars,
    });
  } catch (error) {
    console.error("GitHub route error:", error);
    return NextResponse.json({ error: "Failed to load GitHub contributions" }, { status: 502 });
  }
}
