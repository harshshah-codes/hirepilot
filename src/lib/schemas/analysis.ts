import { z } from "zod";

export const AnalysisResultSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe("Overall match percentage between resume and job description"),
  summary: z
    .string()
    .describe("Brief 2-3 sentence summary of how well the candidate fits"),
  missingSkills: z
    .array(z.string())
    .describe("Hard and soft skills mentioned in the job but missing from the resume"),
  missingKeywords: z
    .array(z.string())
    .describe("Specific keywords, tools, or technologies in the job description not found in the resume"),
  strengths: z
    .array(z.string())
    .describe("Top 3-5 areas where the resume strongly aligns with the job requirements"),
  weaknesses: z
    .array(z.string())
    .describe("Top 3-5 areas where the resume falls short relative to the job requirements"),
  resumeImprovements: z
    .array(z.string())
    .describe("Specific actionable suggestions to improve the resume for this job"),
  interviewRiskAreas: z
    .array(z.string())
    .describe("Topics the candidate should be prepared to address or defend in an interview"),
  topActions: z
    .array(z.string())
    .describe("Top 3-5 most important actions the candidate should take to improve their chances"),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
