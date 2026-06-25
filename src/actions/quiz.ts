"use server";

import { prisma } from "@/lib/prisma";
import { getDemoUserId } from "@/lib/demo-user";
import { generateQuizQuestions } from "@/lib/services/quiz";
import type { QuizSessionData } from "@/types";

export async function createQuizSession(
  analysisId: string,
  count: number = 5,
): Promise<QuizSessionData> {
  const userId = await getDemoUserId();

  const analysis = await prisma.analysis.findUnique({
    where: { id: analysisId },
    include: { resume: true },
  });
  if (!analysis || !analysis.resume) throw new Error("Analysis not found");

  const questions = await generateQuizQuestions(
    analysis.resume.content,
    analysis.jobDescription,
    analysis.interviewRiskAreas,
    count,
  );

  const session = await prisma.quizSession.create({
    data: {
      analysisId,
      userId,
      total: count,
      questions: {
        create: questions.map((q) => ({
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        })),
      },
    },
    include: { questions: true },
  });

  return {
    id: session.id,
    score: session.score,
    total: session.total,
    completed: session.completed,
    questions: session.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      userAnswer: q.userAnswer,
      correct: q.correct,
    })),
  };
}

export async function answerQuestion(
  questionId: string,
  answerIndex: number,
): Promise<{ correct: boolean; correctIndex: number; explanation: string }> {
  const question = await prisma.quizQuestion.findUnique({
    where: { id: questionId },
  });
  if (!question) throw new Error("Question not found");
  if (question.userAnswer !== null) throw new Error("Question already answered");

  const correct = answerIndex === question.correctIndex;

  await prisma.quizQuestion.update({
    where: { id: questionId },
    data: { userAnswer: answerIndex, correct },
  });

  if (correct) {
    await prisma.quizSession.update({
      where: { id: question.sessionId },
      data: { score: { increment: 1 } },
    });
  }

  return { correct, correctIndex: question.correctIndex, explanation: question.explanation };
}

export async function completeQuiz(sessionId: string): Promise<void> {
  await prisma.quizSession.update({
    where: { id: sessionId },
    data: { completed: true },
  });
}

export async function getQuizSession(sessionId: string): Promise<QuizSessionData | null> {
  const session = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: { questions: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) return null;

  return {
    id: session.id,
    score: session.score,
    total: session.total,
    completed: session.completed,
    questions: session.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      userAnswer: q.userAnswer,
      correct: q.correct,
    })),
  };
}

export async function getLatestQuizSession(analysisId: string): Promise<QuizSessionData | null> {
  const session = await prisma.quizSession.findFirst({
    where: { analysisId },
    orderBy: { createdAt: "desc" },
    include: { questions: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) return null;

  return {
    id: session.id,
    score: session.score,
    total: session.total,
    completed: session.completed,
    questions: session.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      userAnswer: q.userAnswer,
      correct: q.correct,
    })),
  };
}
