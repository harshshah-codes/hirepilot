"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileEdit } from "lucide-react";

interface ResumeImprovementsProps {
  improvements: string[];
}

export function ResumeImprovements({ improvements }: ResumeImprovementsProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileEdit className="h-5 w-5 text-violet-500" />
          Resume Improvements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {improvements.map((imp, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs font-medium text-violet-500">
                {i + 1}
              </span>
              <span className="pt-0.5">{imp}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
