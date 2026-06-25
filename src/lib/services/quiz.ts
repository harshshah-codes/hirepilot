import { openai } from "../openai";
import { model } from "../config";

const QUIZ_SYSTEM_PROMPT = `You are an interview coach generating multiple-choice questions. 
Given a resume, job description, and interview risk areas, create challenging questions that test the candidate's readiness.

Each question must test:
1. Job-specific technical or domain knowledge from the JD
2. How the candidate's experience maps to role requirements
3. Behavioral or situational judgment relevant to the role
4. Gaps between the resume and what the job demands

Return a JSON array of objects, each with:
- question: string
- options: array of 4 strings (only one correct)
- correctIndex: number 0-3
- explanation: string (why the correct answer is right and what it reveals about readiness)

Generate exactly the requested number of questions. No markdown, no code fences.`;

export async function generateQuizQuestions(
  resumeContent: string,
  jobDescription: string,
  interviewRiskAreas: string[],
  count: number,
): Promise<{ question: string; options: string[]; correctIndex: number; explanation: string }[]> {
  const userPrompt = `RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

INTERVIEW RISK AREAS:
${interviewRiskAreas.map((r, i) => `${i + 1}. ${r}`).join("\n")}

Generate ${count} multiple-choice interview questions. Return ONLY valid JSON.`;

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: QUIZ_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.8,
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No response from OpenAI");

  const cleaned = text
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/\s*```/g, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  const questions = Array.isArray(parsed) ? parsed : parsed.questions;

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Invalid quiz response format");
  }

  return questions.map((q: { question: string; options: string[]; correctIndex: number; explanation: string }) => {
    if (!q.options || q.options.length !== 4) {
      throw new Error("Each question must have exactly 4 options");
    }
    return {
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  });
}
