import prisma from "@/lib/db";
import Link from "next/link";

export default async function Calendar({ selectedDate }: { selectedDate: string }) {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);

  const scheduledReviews = await prisma.problem.findMany({
    where: {
      isArchived: false,
      nextReviewDate: { gte: firstDay, lte: lastDay },
    },
    select: { nextReviewDate: true },
  });

  const workloadMap: Record<number, number> = {};
  scheduledReviews.forEach((p) => {
    const day = new Date(p.nextReviewDate).getDate();
    workloadMap[day] = (workloadMap[day] || 0) + 1;
  });

  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); 
  const paddingDays = Array.from({ length: startDayOfWeek });
  const actualDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-baseline mb-8 px-1">
        <h2 className="text-2xl font-light tracking-tight text-white">
          {today.toLocaleString('default', { month: 'long' })} <span className="text-gray-600 ml-1">{currentYear}</span>
        </h2>
        {/* Minimal 'Reset' link */}
        <Link href="/" className="text-[10px] uppercase tracking-widest text-gray-600 hover:text-white transition-colors">
           Reset
        </Link>
      </div>

      <div className="grid grid-cols-7 mb-4 text-center">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
          <div key={d} className="text-[10px] font-medium text-gray-700 uppercase tracking-widest">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-3">
        {paddingDays.map((_, i) => <div key={`pad-${i}`} className="aspect-square" />)}

        {actualDays.map((day) => {
          const count = workloadMap[day] || 0;
          const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = dateStr === selectedDate;
          const isToday = day === today.getDate();

          // Monochromatic Logic
          // Default: Dark gray border, transparent bg
          let bgClass = "border border-gray-900 text-gray-600 hover:border-gray-700";
          
          // Workload: Lighter grays based on density
          if (count > 0) bgClass = "bg-gray-900 border-gray-800 text-gray-400";
          if (count > 3) bgClass = "bg-gray-800 border-gray-700 text-gray-200";
          
          // Today: Pure white text, distinct border
          if (isToday) bgClass = "border border-white text-white font-medium";
          
          // Selected: Solid white fill (Inverted)
          if (isSelected) bgClass = "bg-white text-black border-white font-bold";

          return (
            <Link 
              key={day} 
              href={`/?date=${dateStr}`}
              className={`aspect-square rounded-md flex flex-col items-center justify-center relative transition-all duration-200 ${bgClass}`}
            >
              <span className="text-sm font-mono">{day}</span>
              {/* Minimal Dot */}
              {count > 0 && !isSelected && (
                <span className={`absolute bottom-1.5 w-0.5 h-0.5 rounded-full ${isToday ? 'bg-white' : 'bg-gray-500'}`}></span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}