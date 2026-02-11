
import prisma from "./db";
import { Difficulty,Platform } from "@/app/generated/prisma/enums";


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

  // 1. Detect Platform & Fetch Metadata
  if (url.includes("codeforces.com")) {
    platform = Platform.CODEFORCES;
    // Extract Contest ID and Index (e.g., 1234/A)
    const match = url.match(/contest\/(\d+)\/problem\/(\w+)/);
    if (match && !manualName) {
      const [_, contestId, index] = match;
      try {
        const res = await fetch(`https://codeforces.com/api/problemset.problems?tags=`);
        const data = await res.json();
        const problem = data.result.problems.find(
          (p: any) => p.contestId == contestId && p.index == index
        );
        if (problem) name = problem.name;
        console.log(name);
      } catch (e) {
        console.error("CF API Failed, using fallback name");
      }
    }
  } else if (url.includes("leetcode.com")) {
    platform = Platform.LEETCODE;
    // Fallback: Try to grab slug from URL if no name provided
    if (!manualName) {
      const match = url.match(/problems\/([^/]+)/);
      if (match) name = match[1].replace(/-/g, " "); // "two-sum" -> "two sum"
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