// app/actions/problems.ts
'use server'

import { addProblem } from "@/lib/addProblem";
import prisma from "@/lib/db";
import { Difficulty } from "@/app/generated/prisma/enums";
import { revalidatePath } from "next/cache";

// --- 1. EXISTING ADD ACTION ---
export async function addProblemAction(url: string, difficulty: Difficulty, manualName?: string) {
  try {
    await addProblem(url, difficulty, manualName);
    revalidatePath("/");
    revalidatePath("/db");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to add problem" };
  }
}

// --- 2. NEW: REVIEW ACTION (Smarter SRS Logic) ---
const MULTIPLIERS = {
  [Difficulty.HARD]: 0.75, // Grow slower if hard
  [Difficulty.MEDIUM]: 1.0, // Same interval
  [Difficulty.EASY]: 1.25,  // Fast growth (7d -> 9d)
};

export async function reviewProblemAction(id: number, rating: Difficulty) {
  try {
    const problem = await prisma.problem.findUnique({ where: { id } });

    if (!problem) throw new Error("Problem not found");

    // Logic: Calculate new interval
    let newInterval = Math.ceil(problem.intervalDays * MULTIPLIERS[rating]);

    // Safety: Minimum is always 1 day
    if (newInterval < 1) newInterval = 1;

    // Update prisma
    await prisma.problem.update({
      where: { id },
      data: {
        intervalDays: newInterval,
        nextReviewDate: calculateFutureDate(newInterval),
        lastReviewed: new Date(),
        personalRating: rating,
        reviewCount: { increment: 1 }, // Track that we reviewed it again
      },
    });

    revalidatePath("/");
    revalidatePath("/db");
    return { success: true };
  } catch (error) {
    console.error("Failed to review problem:", error);
    return { success: false, error: "Failed to update review" };
  }
}

// --- 3. NEW: ARCHIVE ACTION (Stop Reviews) ---
export async function archiveProblemAction(id: number) {
  try {
    await prisma.problem.update({
      where: { id },
      data: {
        isArchived: true, // This flag hides it from the "Due" list queries
      },
    });
    revalidatePath("/");
    revalidatePath("/db");
    return { success: true };
  } catch (error) {
    console.error("Failed to archive problem:", error);
    return { success: false, error: "Failed to archive problem" };
  }
}

// --- 4. NEW: DELETE ACTION ---
export async function deleteProblemAction(id: number) {
  try {
    await prisma.problem.delete({
      where: { id },
    });
    revalidatePath("/");
    revalidatePath("/db");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete problem:", error);
    return { success: false, error: "Failed to delete problem" };
  }
}

// --- HELPER FUNCTION ---
export async function updateNotesAction(id: number, notes: string) {
  try {
    await prisma.problem.update({
      where: { id },
      data: { notes },
    });
    revalidatePath("/");
    revalidatePath("/db");
    return { success: true };
  } catch (error) {
    console.error("Failed to update notes:", error);
    return { success: false, error: "Failed to update notes" };
  }
}

// --- HELPER FUNCTION ---
function calculateFutureDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}