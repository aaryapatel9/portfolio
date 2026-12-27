import { NextResponse } from "next/server";

import { portfolio } from "@/data/portfolio";

export const revalidate = 3600;

type LeetCodeBreakdown = {
  difficulty: string;
  count: number;
  submissions: number;
};

type LeetCodeCalendar = Record<string, number>;

function getCalendarStats(calendar: LeetCodeCalendar) {
  const entries = Object.entries(calendar)
    .map(([timestamp, count]) => ({
      date: new Date(Number(timestamp) * 1000),
      count,
    }))
    .sort((left, right) => left.date.getTime() - right.date.getTime());

  const submissionsPastYear = entries.reduce((sum, entry) => sum + entry.count, 0);
  const activeDays = entries.filter((entry) => entry.count > 0).length;

  let maxStreak = 0;
  let currentStreak = 0;
  let previousDay: number | null = null;

  for (const entry of entries) {
    if (entry.count > 0) {
      const day = Math.floor(entry.date.getTime() / 86400000);
      if (previousDay !== null && day === previousDay + 1) {
        currentStreak += 1;
      } else {
        currentStreak = 1;
      }

      maxStreak = Math.max(maxStreak, currentStreak);
      previousDay = day;
    }
  }

  return { submissionsPastYear, activeDays, maxStreak };
}

export async function GET() {
  try {
    const username = portfolio.personal.leetcodeUsername;
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": "Mozilla/5.0",
        referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query: `query getUser($username: String!) { matchedUser(username: $username) { username submissionCalendar submitStats { acSubmissionNum { difficulty count submissions } } } }`,
        variables: { username },
      }),
      cache: "force-cache",
      next: { revalidate },
    });

    if (!response.ok) {
      throw new Error(`LeetCode returned ${response.status}`);
    }

    const payload = await response.json();
    const breakdown: LeetCodeBreakdown[] = payload?.data?.matchedUser?.submitStats?.acSubmissionNum ?? [];
    const totalSolved = breakdown.find((item) => item.difficulty === "All")?.count ?? 0;
    const totalSubmissions = breakdown.find((item) => item.difficulty === "All")?.submissions ?? 0;
    const submissionCalendarString: string = payload?.data?.matchedUser?.submissionCalendar ?? "{}";
    const submissionCalendar: LeetCodeCalendar = JSON.parse(submissionCalendarString);
    const calendarStats = getCalendarStats(submissionCalendar);

    return NextResponse.json({
      username,
      totalSolved,
      totalSubmissions,
      breakdown,
      submissionCalendar,
      ...calendarStats,
    });
  } catch (error) {
    console.error("LeetCode route error:", error);
    return NextResponse.json({ error: "Failed to load LeetCode stats" }, { status: 502 });
  }
}
