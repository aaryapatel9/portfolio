import { NextResponse } from "next/server";

import { portfolio } from "@/data/portfolio";
import {
  normalizePrKey,
  parsePrIdentifier,
  summarizePrBody,
  type OpenSourcePr,
  type OpenSourceResponse,
  type PrStatus,
} from "@/lib/open-source";

export const revalidate = 1800;

const CACHE_TTL_MS = revalidate * 1000;
const MAX_SEARCH_PAGES = 10; // GitHub Search API caps results at 1000 items (10 × 100).
const MAX_DISPLAYED_PRS = 10;
const PER_PAGE = 100;

type CacheEntry = {
  data: OpenSourceResponse;
  expiresAt: number;
};

let memoryCache: CacheEntry | null = null;
const languageCache = new Map<string, { value: string | null; expiresAt: number }>();

type GitHubSearchItem = {
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  repository_url: string;
  created_at: string;
  updated_at: string;
  user?: { login?: string };
  pull_request?: { merged_at?: string | null };
};

type GitHubSearchResponse = {
  total_count: number;
  items: GitHubSearchItem[];
};

type GitHubPullResponse = {
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  merged_at: string | null;
  user?: { login?: string };
  base?: { repo?: { full_name?: string; language?: string | null } };
};

function getGithubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "aarya-portfolio-app",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  // Strictly server-side token (optional). Never returned to the client.
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function repoFromRepositoryUrl(repositoryUrl: string): string {
  const match = repositoryUrl.match(/\/repos\/([^/]+\/[^/]+)$/);
  return match ? match[1] : "";
}

function getEligibleStatus(state: string, mergedAt: string | null | undefined): PrStatus | null {
  if (mergedAt) return "merged";
  if (state === "open") return "open";
  return null;
}

async function fetchRepoLanguage(repo: string, headers: HeadersInit): Promise<string | null> {
  const key = repo.toLowerCase();
  const cached = languageCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers,
      next: { revalidate },
    });
    if (!res.ok) {
      return cached?.value ?? null;
    }
    const data = (await res.json()) as { language?: string | null };
    const value = typeof data.language === "string" && data.language.trim() ? data.language : null;
    languageCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
    return value;
  } catch {
    return cached?.value ?? null;
  }
}

async function fetchFeaturedFallback(
  repo: string,
  number: number,
  usernameLower: string,
  excluded: Set<string>,
  headers: HeadersInit,
): Promise<OpenSourcePr | null> {
  if (excluded.has(repo.toLowerCase())) return null;

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/pulls/${number}`, {
      headers,
      next: { revalidate },
    });
    if (!res.ok) return null;

    const pr = (await res.json()) as GitHubPullResponse;
    if (pr.user?.login?.toLowerCase() !== usernameLower) return null;

    const status = getEligibleStatus(pr.state, pr.merged_at);
    if (!status) return null;

    const canonicalRepo = pr.base?.repo?.full_name ?? repo;
    if (excluded.has(canonicalRepo.toLowerCase())) return null;

    const language = pr.base?.repo?.language ?? null;
    if (language) {
      languageCache.set(canonicalRepo.toLowerCase(), {
        value: language,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
    }

    return {
      id: `${canonicalRepo}#${pr.number}`,
      repo: canonicalRepo,
      number: pr.number,
      title: pr.title,
      summary: summarizePrBody(pr.body),
      status,
      language,
      createdAt: pr.created_at,
      mergedAt: pr.merged_at ?? null,
      updatedAt: pr.updated_at,
      url: pr.html_url,
      featured: true,
    };
  } catch {
    return null;
  }
}

async function fetchAllEligiblePrs(): Promise<OpenSourceResponse> {
  const username = portfolio.personal.githubHandle;
  const usernameLower = username.toLowerCase();
  const excluded = new Set(portfolio.openSource.excludedRepos.map((repo) => repo.toLowerCase()));
  const featuredIds = portfolio.openSource.featured
    .map(parsePrIdentifier)
    .filter((entry): entry is { repo: string; number: number } => entry !== null);
  const featuredKeySet = new Set(featuredIds.map((entry) => normalizePrKey(entry.repo, entry.number)));

  const headers = getGithubHeaders();
  const query = encodeURIComponent(`is:pr author:${username} is:public`);

  const byKey = new Map<string, OpenSourcePr>();
  let totalPages = 1;

  for (let page = 1; page <= totalPages && page <= MAX_SEARCH_PAGES; page += 1) {
    const res = await fetch(
      `https://api.github.com/search/issues?q=${query}&sort=created&order=desc&per_page=${PER_PAGE}&page=${page}`,
      {
        headers,
        next: { revalidate },
      },
    );

    if (!res.ok) {
      const error = new Error(`GitHub search API returned ${res.status}`);
      (error as Error & { status?: number }).status = res.status;
      throw error;
    }

    const data = (await res.json()) as GitHubSearchResponse;
    if (page === 1) {
      totalPages = Math.max(1, Math.ceil(data.total_count / PER_PAGE));
    }

    for (const item of data.items) {
      if (!item.pull_request) continue;
      if (item.user?.login?.toLowerCase() !== usernameLower) continue;

      const repo = repoFromRepositoryUrl(item.repository_url);
      if (!repo || excluded.has(repo.toLowerCase())) continue;

      const status = getEligibleStatus(item.state, item.pull_request.merged_at);
      if (!status) continue;

      const key = normalizePrKey(repo, item.number);
      if (byKey.has(key)) continue;

      byKey.set(key, {
        id: `${repo}#${item.number}`,
        repo,
        number: item.number,
        title: item.title,
        summary: summarizePrBody(item.body),
        status,
        language: null,
        createdAt: item.created_at,
        mergedAt: item.pull_request.merged_at ?? null,
        updatedAt: item.updated_at,
        url: item.html_url,
        featured: featuredKeySet.has(key),
      });
    }

    if (data.items.length < PER_PAGE) break;
  }

  // Ensure configured featured PRs are present even if search indexing lags or truncates.
  const missingFeatured = featuredIds.filter(
    (entry) => !byKey.has(normalizePrKey(entry.repo, entry.number)),
  );
  if (missingFeatured.length > 0) {
    const fallbackResults = await Promise.all(
      missingFeatured.map((entry) =>
        fetchFeaturedFallback(entry.repo, entry.number, usernameLower, excluded, headers),
      ),
    );
    for (const pr of fallbackResults) {
      if (!pr) continue;
      const key = normalizePrKey(pr.repo, pr.number);
      if (!byKey.has(key)) {
        byKey.set(key, pr);
      }
    }
  }

  const allEligible = Array.from(byKey.values());
  const featured: OpenSourcePr[] = [];
  const usedFeaturedKeys = new Set<string>();

  for (const entry of featuredIds) {
    const key = normalizePrKey(entry.repo, entry.number);
    const match = byKey.get(key);
    if (match && !usedFeaturedKeys.has(key)) {
      usedFeaturedKeys.add(key);
      featured.push({ ...match, featured: true });
    }
  }

  const remainingSorted = allEligible
    .filter((pr) => !usedFeaturedKeys.has(normalizePrKey(pr.repo, pr.number)))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const additionalLimit = Math.max(0, MAX_DISPLAYED_PRS - featured.length);
  const additional = remainingSorted.slice(0, additionalLimit).map((pr) => ({
    ...pr,
    featured: false,
  }));

  // Resolve primary repository language only for displayed unique repos (cached).
  const displayedRepos = Array.from(new Set([...featured, ...additional].map((pr) => pr.repo)));
  const languageEntries = await Promise.all(
    displayedRepos.map(async (repo) => [repo.toLowerCase(), await fetchRepoLanguage(repo, headers)] as const),
  );
  const languageByRepo = new Map<string, string | null>(languageEntries);

  const attachLanguage = (pr: OpenSourcePr): OpenSourcePr => ({
    ...pr,
    language: pr.language ?? languageByRepo.get(pr.repo.toLowerCase()) ?? null,
  });

  const featuredWithLang = featured.map(attachLanguage);
  const additionalWithLang = additional.map(attachLanguage);

  const mergedCount = allEligible.filter((pr) => pr.status === "merged").length;
  const openCount = allEligible.filter((pr) => pr.status === "open").length;
  const repoCount = new Set(allEligible.map((pr) => pr.repo.toLowerCase())).size;
  const languageCount = new Set(
    [...featuredWithLang, ...additionalWithLang]
      .map((pr) => pr.language)
      .filter((lang): lang is string => Boolean(lang)),
  ).size;

  return {
    username,
    featured: featuredWithLang,
    additional: additionalWithLang,
    totalEligible: allEligible.length,
    mergedCount,
    openCount,
    repoCount,
    languageCount,
  };
}

export async function GET() {
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return NextResponse.json(memoryCache.data, {
      headers: {
        "Cache-Control": `public, s-maxage=${revalidate}, stale-while-revalidate=${revalidate * 2}`,
      },
    });
  }

  try {
    const data = await fetchAllEligiblePrs();
    memoryCache = { data, expiresAt: now + CACHE_TTL_MS };

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": `public, s-maxage=${revalidate}, stale-while-revalidate=${revalidate * 2}`,
      },
    });
  } catch (error) {
    console.error("Open source route error:", error);

    if (memoryCache) {
      return NextResponse.json(memoryCache.data, {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      });
    }

    const upstreamStatus = (error as Error & { status?: number })?.status;
    const isRateLimited = upstreamStatus === 403 || upstreamStatus === 429;
    return NextResponse.json(
      {
        error: isRateLimited
          ? "GitHub API rate limit reached. Please try again shortly."
          : "Unable to load pull requests from GitHub right now.",
      },
      { status: isRateLimited ? 429 : 502 },
    );
  }
}
