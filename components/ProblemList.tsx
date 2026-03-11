import prisma from "@/lib/db";
import ProblemItem from "./ProblemItem";
import { Check, ArrowUpRight, Trash2 } from "lucide-react";
import DeleteButton from "./DeleteButton";

export default async function ProblemList({ selectedDate, limit = 4 }: { selectedDate: string, limit?: number }) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const activityDate = new Date(selectedDate);
  const activityStart = new Date(activityDate.getFullYear(), activityDate.getMonth(), activityDate.getDate());
  const activityEnd = new Date(activityDate.getFullYear(), activityDate.getMonth(), activityDate.getDate() + 1);

  // --- QUERIES ---

  // 1. Due Today (Pending + Completed)
  const pendingProblems = await prisma.problem.findMany({
    where: { nextReviewDate: { lte: now }, lastReviewed: { lt: todayStart }, isArchived: false },
    orderBy: { personalRating: 'desc' },
  });

  const completedDueProblems = await prisma.problem.findMany({
    where: { lastReviewed: { gte: todayStart, lt: todayEnd }, reviewCount: { gt: 0 }, isArchived: false }
  });

  const displayedPending = pendingProblems.slice(0, limit);
  const allDueToday = [...displayedPending, ...completedDueProblems];

  // 2. Activity Log (Selected Date)
  const activityLog = await prisma.problem.findMany({
    where: { OR: [{ createdAt: { gte: activityStart, lt: activityEnd } }, { lastReviewed: { gte: activityStart, lt: activityEnd } }] },
    orderBy: { lastReviewed: 'desc' }
  });

  // 3. Upcoming (Simple List, Max 4)
  const upcomingProblems = await prisma.problem.findMany({
    where: { nextReviewDate: { gt: now }, isArchived: false },
    orderBy: { nextReviewDate: 'asc' },
    take: 2,
  });

  return (
    <div className="flex flex-col gap-16 text-white">

      {/* --- ROW 1: ACTIVITY (Full Width) --- */}
      <section>
        <h3 className="text-2xl font-light tracking-tight text-white mb-6 border-b border-gray-900 pb-4">
          Activity · {activityDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </h3>

        {activityLog.length === 0 ? (
          <p className="text-gray-600 text-sm font-mono pl-1">No activity recorded.</p>
        ) : (
          <div className="space-y-4">
            {activityLog.map((p) => {
              const wasAdded = p.createdAt >= activityStart && p.createdAt < activityEnd;
              return (
                <div key={p.id} className="flex justify-between items-start group">
                  <div>
                    <p className="text-sm text-gray-400 group-hover:text-white transition-colors cursor-default">{p.name}</p>
                    <p className="text-[10px] text-gray-700 font-mono mt-0.5 uppercase tracking-wider">
                      {wasAdded ? "ADDED" : `REVIEWED (${p.personalRating})`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <DeleteButton id={p.id} />
                    <a href={p.url} target="_blank" className="text-gray-600 hover:text-white transition-colors">
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* --- ROW 2: TWO COLUMNS (Due Today | Upcoming) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">

        {/* COLUMN 1: DUE TODAY */}
        <section>
          <div className="flex items-baseline gap-3 mb-6">
            <h2 className="text-2xl font-light tracking-tight text-white">Due Today</h2>
            <span className="text-sm font-mono text-gray-500">
              {pendingProblems.length} pending
            </span>
          </div>

          {allDueToday.length === 0 ? (
            <p className="text-gray-600 text-sm font-mono border-l border-gray-800 pl-4 py-2">No tasks remaining.</p>
          ) : (
            <div className="space-y-1">
              {allDueToday.map((p) => {
                const isDone = p.lastReviewed >= todayStart && p.reviewCount > 0;
                return (
                  <div key={p.id} className={isDone ? "opacity-30 pointer-events-none" : ""}>
                    {isDone ? (
                      <div className="group flex justify-between items-center py-4 border-b border-gray-900">
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-mono text-gray-700 uppercase tracking-wider w-16">{p.platform}</span>
                          <h3 className="font-medium text-gray-400 line-through">{p.name}</h3>
                        </div>
                        <Check size={14} className="text-gray-600" />
                      </div>
                    ) : (
                      <ProblemItem
                        id={p.id}
                        name={p.name}
                        url={p.url}
                        platform={p.platform}
                        rating={p.personalRating}
                        interval={p.intervalDays}
                        notes={p.notes}
                        nextReviewDate={p.nextReviewDate}
                        todayStart={todayStart}
                      />
                    )}
                  </div>
                );
              })}
              {pendingProblems.length > limit && (
                <div className="pt-4">
                  <a href={`?limit=${limit + 4}`} className="text-xs font-mono text-gray-500 hover:text-white transition-colors">
                    [LOAD MORE]
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        {/* COLUMN 2: UPCOMING */}
        <section>
          <h3 className="text-2xl font-light tracking-tight text-white mb-8">Upcoming</h3>

          {upcomingProblems.length === 0 ? (
            <p className="text-gray-600 text-sm font-mono pl-1">No upcoming reviews.</p>
          ) : (
            <div className="space-y-4">
              {upcomingProblems.map((p) => (
                <div key={p.id} className="flex justify-between items-baseline group border-b border-gray-900 pb-3 hover:border-gray-800 transition-colors">
                  {/* Left: Problem Name */}
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="text-[10px] font-mono text-gray-700 uppercase tracking-wider min-w-[3rem]">{p.platform}</span>
                    <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors truncate">{p.name}</span>
                  </div>

                  {/* Right: Date */}
                  <span className="text-xs font-mono text-gray-600 group-hover:text-gray-400 transition-colors whitespace-nowrap ml-4">
                    {new Date(p.nextReviewDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

    </div>
  );
}