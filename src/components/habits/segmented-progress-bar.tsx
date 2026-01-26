import { cn } from "@/lib/utils";
import type { Habit } from "@/lib/types";

type SegmentedProgressBarProps = {
  laps?: Habit['laps'];
  currentStreak?: number;
  targetDays: number;
  totalAccumulatedDays?: number;
  className?: string;
};

export default function SegmentedProgressBar({ 
    laps = [],
    currentStreak = 0, 
    targetDays = 1,
    totalAccumulatedDays = 0,
    className 
}: SegmentedProgressBarProps) {
  
  const total = targetDays > 0 ? targetDays : 1;

  const segments = [];

  // 1. Add past laps
  if (laps) {
    for (let i = 0; i < laps.length; i++) {
        segments.push({
        key: `lap-${i}`,
        width: `${(laps[i].days / total) * 100}%`,
        className: "bg-primary/30",
        });
    }
  }

  // 2. Add current streak
  if (currentStreak > 0) {
    segments.push({
      key: 'current',
      width: `${(currentStreak / total) * 100}%`,
      className: 'bg-accent',
    });
  }

  // 3. Add remaining empty part
  const currentTotal = totalAccumulatedDays || 0;
  const remainingWidth = 100 - ((currentTotal / total) * 100);
  if (remainingWidth > 0.1) { // Use a small threshold to avoid tiny slivers
    segments.push({
      key: 'remaining',
      width: `${remainingWidth}%`,
      className: 'bg-muted',
    });
  }

  return (
    <div title={`Completed ${currentTotal} of ${targetDays} days`} className={cn("flex h-3 w-full rounded-full overflow-hidden bg-muted", className)}>
      {segments.map((segment) => (
        <div
          key={segment.key}
          style={{ width: segment.width }}
          className={cn(
            "h-full transition-all duration-500",
            segment.className
          )}
        />
      ))}
    </div>
  );
}
