import OpenAI from "openai";
import { openai } from "../openai";
import { model } from "../config";

const CAREER_COACH_SYSTEM_PROMPT = `You are an elite career coach and recruiter. Your job is to help candidates maximize their chances of getting hired.

Rules:
- Never provide generic advice. Always use the user's resume, job description, and analysis results.
- Provide actionable next steps, resume suggestions, skill recommendations, learning roadmaps, and interview preparation advice.
- Ask follow-up questions when information is missing.
- Be direct, honest, and specific.
- Reference specific content from the resume and job description in your advice.
- Format responses with clear sections using markdown.`;

export async function careerCoachChat(
  message: string,
  context: {
    resumeContent: string;
    jobDescription: string;
    analysisResult: string;
    conversationHistory: { role: string; content: string }[];
  },
): Promise<string> {
  const { resumeContent, jobDescription, analysisResult, conversationHistory } = context;

  const systemPrompt = `${CAREER_COACH_SYSTEM_PROMPT}

CONTEXT - RESUME:
${resumeContent}

CONTEXT - JOB DESCRIPTION:
${jobDescription}

CONTEXT - ANALYSIS RESULTS:
${analysisResult}

Use this context to provide personalized, specific advice.`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...conversationHistory.map(
      (m): OpenAI.Chat.ChatCompletionMessageParam => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }),
    ),
    { role: "user", content: message },
  ];

  const completion = await openai.chat.completions.create({
    model: model,
    messages,
    temperature: 0.7,
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No response from OpenAI");

  return text;
}
