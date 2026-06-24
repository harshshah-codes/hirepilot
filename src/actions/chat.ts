"use server";

import { prisma } from "@/lib/prisma";
import { careerCoachChat } from "@/lib/services/chat";
import { getDemoUserId } from "@/lib/demo-user";

export async function sendChatMessage(
  conversationId: string | null,
  analysisId: string,
  message: string,
): Promise<{ id: string; response: string }> {
  const analysis = await prisma.analysis.findUnique({
    where: { id: analysisId },
    include: { resume: true },
  });

  if (!analysis) throw new Error("Analysis not found");

  const userId = await getDemoUserId();
  let convId = conversationId;

  if (!convId) {
    const conv = await prisma.conversation.create({
      data: {
        analysisId,
        userId,
        title: `Chat - ${analysis.jobTitle || "Career Coaching"}`,
      },
    });
    convId = conv.id;
  }

  await prisma.message.create({
    data: {
      conversationId: convId,
      role: "user",
      content: message,
    },
  });

  const history = await prisma.message.findMany({
    where: { conversationId: convId },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  const response = await careerCoachChat(message, {
    resumeContent: analysis.resume.content,
    jobDescription: analysis.jobDescription,
    analysisResult: JSON.stringify(
      {
        matchScore: analysis.matchScore,
        summary: analysis.summary,
        missingSkills: analysis.missingSkills,
        missingKeywords: analysis.missingKeywords,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        resumeImprovements: analysis.resumeImprovements,
        interviewRiskAreas: analysis.interviewRiskAreas,
        topActions: analysis.topActions,
      },
      null,
      2,
    ),
    conversationHistory: history.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const assistantMsg = await prisma.message.create({
    data: {
      conversationId: convId,
      role: "assistant",
      content: response,
    },
  });

  return { id: convId, response: assistantMsg.content };
}

export async function getConversationMessages(conversationId: string) {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
}

export async function getConversation(analysisId: string) {
  return prisma.conversation.findFirst({
    where: { analysisId },
    orderBy: { createdAt: "desc" },
  });
}
