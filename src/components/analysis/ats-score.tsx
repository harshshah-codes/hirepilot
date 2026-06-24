"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FileText } from "lucide-react";

interface AtsScoreProps {
  matchScore: number;
  missingKeywords: string[];
}

export function AtsScore({ matchScore, missingKeywords }: AtsScoreProps) {
  const atsScore = Math.max(0, Math.min(100, matchScore - missingKeywords.length * 3));

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-blue-500" />
          ATS Readiness
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Score</span>
          <span className="text-2xl font-bold">{atsScore}%</span>
        </div>
        <Progress value={atsScore} className="h-2" />
        <p className="text-xs text-muted-foreground">
          {atsScore >= 70
            ? "Your resume is likely to pass most ATS filters."
            : missingKeywords.length > 0
              ? `Add ${missingKeywords.slice(0, 3).join(", ")} to improve ATS compatibility.`
              : "Consider adding more job-specific keywords."}
        </p>
      </CardContent>
    </Card>
  );
}
