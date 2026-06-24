"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  size?: "sm" | "lg";
}

export function ScoreGauge({ score, size = "lg" }: ScoreGaugeProps) {
  const getStroke = (s: number) => {
    if (s >= 80) return "stroke-emerald-500";
    if (s >= 60) return "stroke-amber-500";
    return "stroke-red-500";
  };

  const getText = (s: number) => {
    if (s >= 80) return "text-emerald-500";
    if (s >= 60) return "text-amber-500";
    return "text-red-500";
  };

  const getLabel = (s: number) => {
    if (s >= 80) return "Strong Match";
    if (s >= 60) return "Moderate Match";
    return "Weak Match";
  };

  return (
    <div className={cn("flex flex-col items-center gap-2", size === "sm" && "scale-75")}>
      <div className="relative flex items-center justify-center">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="8"
            className="stroke-muted/30"
          />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="8"
            strokeDasharray={`${(score / 100) * 339.292} 339.292`}
            strokeLinecap="round"
            className={cn("transition-all duration-1000 ease-out", getStroke(score))}
          />
        </svg>
        <span className="absolute text-3xl font-bold">{score}%</span>
      </div>
      <span className={cn("text-sm font-medium", getText(score))}>
        {getLabel(score)}
      </span>
    </div>
  );
}
