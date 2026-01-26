import { cn } from "@/lib/utils";

type SegmentedProgressBarProps = {
  value: number;
  max: number;
  className?: string;
};

export default function SegmentedProgressBar({ value, max, className }: SegmentedProgressBarProps) {
  const segments = Array.from({ length: max }, (_, i) => i);
  const completedValue = Math.min(value, max);

  return (
    <div className={cn("flex h-3 w-full gap-1 rounded-full", className)}>
      {segments.map((_, index) => (
        <div
          key={index}
          className={cn(
            "h-full flex-1 rounded-full transition-colors duration-500",
            index < completedValue ? "bg-accent" : "bg-primary/20"
          )}
        />
      ))}
    </div>
  );
}
