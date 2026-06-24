import { NextRequest } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";

const openai = new OpenAI({
  baseURL: process.env.OPENAI_BASE_URL || undefined,
  apiKey: process.env.OPENAI_API_KEY,
});

const model = process.env.OPENAI_MODEL || "gpt-4o";

const SYSTEM_PROMPT = `You are an elite career coach and recruiter. Your job is to help candidates maximize their chances of getting hired.

Rules:
- Never provide generic advice. Always use the user's resume, job description, and analysis results.
- Provide actionable next steps, resume suggestions, skill recommendations, learning roadmaps, and interview preparation advice.
- Ask follow-up questions when information is missing.
- Be direct, honest, and specific.
- Reference specific content from the resume and job description in your advice.
- Format responses with clear sections using markdown.`;

export async function POST(req: NextRequest) {
  const { analysisId, conversationId: existingConvId, messages: clientMessages } = await req.json() as {
    analysisId: string;
    conversationId?: string;
    messages?: { role: string; content: string }[];
  };
  const lastMsg = clientMessages?.[clientMessages.length - 1];

  if (!analysisId || !lastMsg?.content) {
    return new Response("Missing analysisId or message content", { status: 400 });
  }

  const analysis = await prisma.analysis.findUnique({
    where: { id: analysisId },
    include: { resume: true },
  });

  if (!analysis) return new Response("Analysis not found", { status: 404 });

  const userId = analysis.userId;
  let convId = existingConvId;

  if (!convId) {
    const conv = await prisma.conversation.create({
      data: { analysisId, userId, title: `Chat - ${analysis.jobTitle || "Career Coaching"}` },
    });
    convId = conv.id;
  }

  await prisma.message.create({
    data: { conversationId: convId, role: "user", content: lastMsg.content },
  });

  const systemContent = `${SYSTEM_PROMPT}

CONTEXT - RESUME:
${analysis.resume.content}

CONTEXT - JOB DESCRIPTION:
${analysis.jobDescription}

CONTEXT - ANALYSIS RESULTS:
${JSON.stringify({
  matchScore: analysis.matchScore,
  summary: analysis.summary,
  missingSkills: analysis.missingSkills,
  missingKeywords: analysis.missingKeywords,
  strengths: analysis.strengths,
  weaknesses: analysis.weaknesses,
  resumeImprovements: analysis.resumeImprovements,
  interviewRiskAreas: analysis.interviewRiskAreas,
  topActions: analysis.topActions,
}, null, 2)}`;

  const stream = await openai.chat.completions.create({
    model,
    stream: true,
    messages: [
      { role: "system", content: systemContent },
      { role: "user", content: lastMsg.content },
    ],
    temperature: 0.7,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      let fullText = "";
      for await (const chunk of stream) {
        const text = chunk.choices?.[0]?.delta?.content || "";
        if (text) {
          fullText += text;
          controller.enqueue(encoder.encode(text));
        }
      }
      controller.close();

      await prisma.message.create({
        data: { conversationId: convId, role: "assistant", content: fullText },
      });
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Conversation-Id": convId,
    },
  });
}
