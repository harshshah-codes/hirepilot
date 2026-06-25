"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ResultsDashboard } from "@/components/analysis/results-dashboard";
import { ChatInterface } from "@/components/chat/chat-interface";
import { QuizTab } from "@/components/analysis/quiz-tab";
import { getAnalysisById } from "@/actions/analysis";
import { getConversation, getConversationMessages } from "@/actions/chat";
import { ArrowLeft, MessageSquare, BarChart3, Brain } from "lucide-react";
import type { AnalysisWithResume } from "@/types";

export default function AnalysisDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<AnalysisWithResume | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [initialMsgs, setInitialMsgs] = useState<{ id: string; role: "user" | "assistant"; content: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const a = await getAnalysisById(id);
      if (!a) {
        router.push("/dashboard");
        return;
      }
      setAnalysis(a as unknown as AnalysisWithResume);
      const conv = await getConversation(id);
      if (conv) {
        setConversationId(conv.id);
        const msgs = await getConversationMessages(conv.id);
        setInitialMsgs(msgs.map((m) => ({ id: m.id, role: m.role as "user" | "assistant", content: m.content })));
      }
      setLoading(false);
    }
    load();
  }, [id, router]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div>
            <Skeleton className="mb-1 h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-8 w-48 rounded-lg" />
        <div className="mt-6 space-y-6">
          <Skeleton className="h-32 w-32 rounded-full mx-auto" />
          <Skeleton className="h-20 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const result = {
    matchScore: analysis.matchScore,
    summary: analysis.summary,
    missingSkills: analysis.missingSkills,
    missingKeywords: analysis.missingKeywords,
    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    resumeImprovements: analysis.resumeImprovements,
    interviewRiskAreas: analysis.interviewRiskAreas,
    topActions: analysis.topActions,
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {analysis.jobTitle || "Job Analysis"}
          </h1>
          {analysis.company && (
            <p className="text-sm text-muted-foreground">{analysis.company}</p>
          )}
        </div>
      </div>

      <Tabs defaultValue="analysis">
        <TabsList className="mb-6">
          <TabsTrigger value="analysis">
            <BarChart3 className="mr-2 h-4 w-4" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="chat">
            <MessageSquare className="mr-2 h-4 w-4" />
            Career Coach
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <Brain className="mr-2 h-4 w-4" />
            Quiz
          </TabsTrigger>
        </TabsList>
        <TabsContent value="analysis" className="mt-0">
          <ResultsDashboard result={result} />
        </TabsContent>
        <TabsContent value="chat" className="mt-0">
          <ChatInterface analysisId={id} initialConversationId={conversationId} initialMessages={initialMsgs} jobTitle={analysis.jobTitle} />
        </TabsContent>
        <TabsContent value="quiz" className="mt-0">
          <QuizTab analysisId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
