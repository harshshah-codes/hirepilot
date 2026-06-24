"use server";

import { prisma } from "@/lib/prisma";
import { analyzeResumeAndJob } from "@/lib/services/analysis";
import { getDemoUserId } from "@/lib/demo-user";
import type { AnalysisResult } from "@/lib/schemas/analysis";

export async function createAnalysis(
  resumeId: string,
  jobDescription: string,
  jobTitle?: string,
  company?: string,
): Promise<{ id: string; result: AnalysisResult }> {
  const userId = await getDemoUserId();
  const resume = await prisma.resume.findUnique({
    where: { id: resumeId },
  });

  if (!resume) throw new Error("Resume not found");

  const result = await analyzeResumeAndJob(resume.content, jobDescription);

  const analysis = await prisma.analysis.create({
    data: {
      userId,
      resumeId,
      jobDescription,
      jobTitle: jobTitle || null,
      company: company || null,
      matchScore: result.matchScore,
      summary: result.summary,
      missingSkills: result.missingSkills,
      missingKeywords: result.missingKeywords,
      strengths: result.strengths,
      weaknesses: result.weaknesses,
      resumeImprovements: result.resumeImprovements,
      interviewRiskAreas: result.interviewRiskAreas,
      topActions: result.topActions,
      rawResponse: result,
    },
  });

  return { id: analysis.id, result };
}

export async function getAnalyses() {
  const userId = await getDemoUserId();
  return prisma.analysis.findMany({
    where: { userId },
    include: { resume: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAnalysisById(id: string) {
  return prisma.analysis.findUnique({
    where: { id },
    include: { resume: true },
  });
}
