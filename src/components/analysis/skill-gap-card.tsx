"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

interface SkillGapCardProps {
  missingSkills: string[];
  missingKeywords: string[];
}

export function SkillGapCard({ missingSkills, missingKeywords }: SkillGapCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Skill Gaps
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {missingSkills.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-muted-foreground">Missing Skills</h4>
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill, i) => (
                <Badge key={i} variant="secondary" className="bg-red-500/10 text-red-500 hover:bg-red-500/20">
                  <XCircle className="mr-1 h-3 w-3" />
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {missingKeywords.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-muted-foreground">Missing Keywords</h4>
            <div className="flex flex-wrap gap-1.5">
              {missingKeywords.map((kw, i) => (
                <Badge key={i} variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20">
                  <AlertTriangle className="mr-1 h-3 w-3" />
                  {kw}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {missingSkills.length === 0 && missingKeywords.length === 0 && (
          <div className="flex items-center gap-2 text-sm text-emerald-500">
            <CheckCircle2 className="h-4 w-4" />
            No significant gaps found
          </div>
        )}
      </CardContent>
    </Card>
  );
}
