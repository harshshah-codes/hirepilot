"use client";

import { ScoreGauge } from "./score-gauge";
import { SkillGapCard } from "./skill-gap-card";
import { AtsScore } from "./ats-score";
import { StrengthsWeaknesses } from "./strengths-weaknesses";
import { ResumeImprovements } from "./resume-improvements";
import { ExpandableInsights } from "./expandable-insights";
import { ResultsSkeleton } from "./results-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import type { AnalysisResult } from "@/lib/schemas/analysis";

interface ResultsDashboardProps {
  result: AnalysisResult | null;
  loading?: boolean;
}

export function ResultsDashboard({ result, loading }: ResultsDashboardProps) {
  if (loading) return <ResultsSkeleton />;
  if (!result) return null;

  return (
    <div className="animate-in space-y-6">
      <div className="flex flex-col items-center gap-2">
        <ScoreGauge score={result.matchScore} />
        <p className="max-w-lg text-center text-sm text-muted-foreground">{result.summary}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SkillGapCard
          missingSkills={result.missingSkills}
          missingKeywords={result.missingKeywords}
        />
        <AtsScore
          matchScore={result.matchScore}
          missingKeywords={result.missingKeywords}
        />
      </div>

      <StrengthsWeaknesses
        strengths={result.strengths}
        weaknesses={result.weaknesses}
      />

      <ResumeImprovements improvements={result.resumeImprovements} />

      <Card>
        <CardContent className="pt-6">
          <ExpandableInsights
            interviewRiskAreas={result.interviewRiskAreas}
            topActions={result.topActions}
          />
        </CardContent>
      </Card>
    </div>
  );
}
