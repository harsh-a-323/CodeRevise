
import prisma from "./db";
import { Difficulty, Platform } from "@/app/generated/prisma/enums";


// Simple Multipliers for Spaced Repetition
const INTERVAL_MODIFIERS = {
  [Difficulty.EASY]: 4,    // Easy? See it in 4x days
  [Difficulty.MEDIUM]: 2,  // Medium? See it in 2x days
  [Difficulty.HARD]: 1,    // Hard? See it tomorrow (1x)
};

// Initial Setup Days (When you first add a problem)
const INITIAL_INTERVALS = {
  [Difficulty.EASY]: 7,
  [Difficulty.MEDIUM]: 3,
  [Difficulty.HARD]: 1,
};

function calculateNextDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export async function addProblem(url: string, difficulty: Difficulty, manualName?: string) {
  let name = manualName || "Unknown Problem";
  let platform: Platform = Platform.OTHER;

  // 1. Detect Platform
  if (url.includes("codeforces.com")) platform = Platform.CODEFORCES;
  else if (url.includes("leetcode.com")) platform = Platform.LEETCODE;

  // 2. Fetch Metadata
  if (!manualName) {
    if (platform === Platform.LEETCODE) {
      // Direct parsing out of the URL is much faster and more reliable than DOM scraping
      const match = url.match(/problems\/([^/]+)/);
      if (match) {
        name = match[1].replace(/-/g, " ");
      }
    } else if (platform === Platform.CODEFORCES) {
      const match = url.match(/(?:contest\/(\d+)\/problem\/(\w+))|(?:problemset\/problem\/(\d+)\/(\w+))/);
      if (match) {
        const contestId = parseInt(match[1] || match[3]);
        const index = match[2] || match[4];

        try {
          const res = await fetch(`https://codeforces.com/api/problemset.problems`);
          const data = await res.json();
          if (data.status === "OK") {
            const problem = data.result.problems.find(
              (p: any) => p.contestId === contestId && p.index === index
            );
            if (problem && problem.name) {
              name = problem.name;
            }
          }
        } catch (e) {
          console.error("CF API Failed", e);
        }

        // Fallback if API fails or problem is too new / hidden
        if (name === "Unknown Problem") {
          name = `CF ${contestId}-${index}`;
        }
      }
    } else {
      // Platform.OTHER logic if needed
      try {
        const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
        const html = await res.text();
        const titleMatch = html.match(/<title>(.*?)<\/title>/);
        if (titleMatch && titleMatch[1]) {
          name = titleMatch[1].trim();
        }
      } catch (e) {
        console.error("Failed to fetch text");
      }
    }
  }

  // 2. Save to Database
  const initialInterval = INITIAL_INTERVALS[difficulty];

  await prisma.problem.create({
    data: {
      url,
      name,
      platform,
      personalRating: difficulty,
      intervalDays: initialInterval,
      nextReviewDate: calculateNextDate(initialInterval),
    },
  });
}