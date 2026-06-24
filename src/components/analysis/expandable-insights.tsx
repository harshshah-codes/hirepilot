"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Target, ListChecks, Swords } from "lucide-react";

interface ExpandableInsightsProps {
  interviewRiskAreas: string[];
  topActions: string[];
}

export function ExpandableInsights({ interviewRiskAreas, topActions }: ExpandableInsightsProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="interview-risks">
        <AccordionTrigger className="text-base font-medium">
          <span className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-orange-500" />
            Interview Risk Areas
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-2">
            {interviewRiskAreas.map((area, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg bg-orange-500/5 p-3 text-sm">
                <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="top-actions">
        <AccordionTrigger className="text-base font-medium">
          <span className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-blue-500" />
            Top Actions
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-2">
            {topActions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg bg-blue-500/5 p-3 text-sm">
                <Badge variant="secondary" className="mt-0.5 shrink-0">
                  {i + 1}
                </Badge>
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
