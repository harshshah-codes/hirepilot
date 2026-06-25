import { openai } from "../openai";
import { model, supportsStructuredOutput } from "../config";
import { AnalysisResultSchema } from "../schemas/analysis";
import type { AnalysisResult } from "../schemas/analysis";

const ANALYSIS_SYSTEM_PROMPT = `You are an elite career coach and hiring expert. Analyze the resume against the job description and provide a detailed match analysis.

The matchScore MUST be a genuine 0-100 assessment reflecting the actual overlap. Be critical — a poor match should score 20-40, an average one 50-65, a good one 70-85, and an excellent one 86-100. Use the full range, do not default to a middle value.

Return a JSON object with these fields:
- matchScore (0-100): Overall match percentage
- summary: Brief 2-3 sentence summary
- missingSkills: Array of skills mentioned in job but missing from resume
- missingKeywords: Array of specific keywords/technologies in job not found in resume
- strengths: Top 3-5 areas of strong alignment
- weaknesses: Top 3-5 areas where resume falls short
- resumeImprovements: Specific actionable resume improvement suggestions
- interviewRiskAreas: Topics to prepare for in interview
- topActions: Top 3-5 most important next actions

Respond with ONLY valid JSON. No markdown, no code fences.`;

function parseJSON(text: string): AnalysisResult {
  const cleaned = text
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/\s*```/g, "")
    .trim();
  return AnalysisResultSchema.parse(JSON.parse(cleaned));
}

export async function analyzeResumeAndJob(
  resumeContent: string,
  jobDescription: string,
): Promise<AnalysisResult> {
  const userPrompt = `RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

Analyze the match between this resume and job description. Return ONLY valid JSON.`;

  if (supportsStructuredOutput()) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "job_match_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                matchScore: { type: "number", minimum: 0, maximum: 100 },
                summary: { type: "string" },
                missingSkills: { type: "array", items: { type: "string" } },
                missingKeywords: { type: "array", items: { type: "string" } },
                strengths: { type: "array", items: { type: "string" } },
                weaknesses: { type: "array", items: { type: "string" } },
                resumeImprovements: { type: "array", items: { type: "string" } },
                interviewRiskAreas: { type: "array", items: { type: "string" } },
                topActions: { type: "array", items: { type: "string" } },
              },
              required: [
                "matchScore",
                "summary",
                "missingSkills",
                "missingKeywords",
                "strengths",
                "weaknesses",
                "resumeImprovements",
                "interviewRiskAreas",
                "topActions",
              ],
              additionalProperties: false,
            },
          },
        },
      });
      const text = completion.choices[0]?.message?.content;
      if (!text) throw new Error("No response from OpenAI");
      return AnalysisResultSchema.parse(JSON.parse(text));
    } catch {
      // fall through to prompt-based approach
    }
  }

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No response from OpenAI");
  return parseJSON(text);
}
