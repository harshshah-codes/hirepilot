"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { createQuizSession, answerQuestion, completeQuiz, getLatestQuizSession } from "@/actions/quiz";
import { Loader2, CheckCircle2, XCircle, Brain, RefreshCw } from "lucide-react";
import type { QuizSessionData } from "@/types";

interface QuizTabProps {
  analysisId: string;
}

export function QuizTab({ analysisId }: QuizTabProps) {
  const [session, setSession] = useState<QuizSessionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [questionCount, setQuestionCount] = useState(5);

  const startQuiz = async () => {
    setStarting(true);
    try {
      const s = await createQuizSession(analysisId, questionCount);
      setSession(s);
      setCurrentIdx(0);
      setSelected(null);
      setRevealed(false);
    } catch (e) {
      console.error(e);
    } finally {
      setStarting(false);
    }
  };

  const resumeQuiz = async () => {
    setLoading(true);
    try {
      const s = await getLatestQuizSession(analysisId);
      if (s && !s.completed) {
        setSession(s);
        const firstUnanswered = s.questions.findIndex((q) => q.userAnswer === null);
        setCurrentIdx(firstUnanswered >= 0 ? firstUnanswered : 0);
        setSelected(null);
        setRevealed(false);
      } else {
        await startQuiz();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (selected === null || !session) return;
    setSubmitting(true);
    try {
      const q = session.questions[currentIdx];
      await answerQuestion(q.id, selected);
      setRevealed(true);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (!session) return;
    if (currentIdx < session.questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      await completeQuiz(session.id);
      const updated = await getLatestQuizSession(analysisId);
      if (updated) setSession(updated);
    }
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center gap-6 py-16">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Brain className="h-8 w-8 text-primary" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold">Interview Prep Quiz</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate AI-powered multiple-choice questions based on this role.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {[5, 10].map((n) => (
            <button
              key={n}
              onClick={() => setQuestionCount(n)}
              className={cn(
                "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                questionCount === n
                  ? "border-primary bg-primary/5 text-primary"
                  : "hover:border-foreground/20",
              )}
            >
              {n} questions
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Button onClick={startQuiz} disabled={starting}>
            {starting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Start Quiz
          </Button>
          <Button variant="outline" onClick={resumeQuiz} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Resume Previous
          </Button>
        </div>
      </div>
    );
  }

  if (session.completed) {
    const pct = session.total > 0 ? Math.round((session.score / session.total) * 100) : 0;
    return (
      <div className="flex flex-col items-center gap-6 py-16">
        <div
          className={cn(
            "flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold",
            pct >= 80
              ? "bg-emerald-500/10 text-emerald-500"
              : pct >= 50
                ? "bg-amber-500/10 text-amber-500"
                : "bg-red-500/10 text-red-500",
          )}
        >
          {pct}%
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold">Quiz Complete</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            You scored {session.score} / {session.total}
          </p>
        </div>
        <div className="w-full max-w-md space-y-3">
          {session.questions.map((q) => (
            <div
              key={q.id}
              className="flex items-start gap-3 rounded-lg border p-3 text-sm"
            >
              {q.correct ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              )}
              <div>
                <p className="font-medium">{q.question}</p>
                <p className="mt-0.5 text-muted-foreground">{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
        <Button onClick={startQuiz}>
          <RefreshCw className="mr-2 h-4 w-4" />
          New Quiz
        </Button>
      </div>
    );
  }

  const question = session.questions[currentIdx];
  const progress = ((currentIdx + (revealed ? 1 : 0)) / session.questions.length) * 100;
  // Ensure we get the latest score from DB — but since we incremented on the server,
  // we need to track optimistically. For simplicity, recalc from questions.
  const answeredCorrect = session.questions
    .slice(0, currentIdx)
    .filter((q) => q.correct).length;

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Question {currentIdx + 1} of {session.questions.length}
          </span>
          <span>
            {answeredCorrect} / {currentIdx} correct
          </span>
        </div>
        <Progress value={progress} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{question.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {question.options.map((opt, i) => {
            return (
              <button
                key={i}
                disabled={revealed}
                onClick={() => setSelected(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all",
                  revealed && i === question.correctIndex && "border-emerald-500 bg-emerald-500/10",
                  revealed && i === selected && i !== question.correctIndex && "border-red-500 bg-red-500/10",
                  !revealed && selected === i && "border-primary bg-primary/5",
                  !revealed && "hover:border-foreground/20",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                    revealed && i === question.correctIndex && "bg-emerald-500 text-white",
                    revealed && i === selected && i !== question.correctIndex && "bg-red-500 text-white",
                    !revealed && selected === i && "bg-primary text-primary-foreground",
                    !revealed && "bg-muted text-muted-foreground",
                  )}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {revealed && i === question.correctIndex && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                )}
                {revealed && i === selected && i !== question.correctIndex && (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {revealed && (
        <Card className="border-muted-foreground/20 bg-muted/50">
          <CardContent className="pt-4 text-sm">
            <p className="font-medium text-emerald-600 dark:text-emerald-400">
              {selected === question.correctIndex ? "Correct!" : "Not quite."}
            </p>
            <p className="mt-1 text-muted-foreground">{question.explanation}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-3">
        {!revealed ? (
          <Button onClick={handleSubmit} disabled={selected === null || submitting}>
            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {currentIdx === session.questions.length - 1 ? "Finish" : "Submit Answer"}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            {currentIdx === session.questions.length - 1 ? "See Results" : "Next Question"}
          </Button>
        )}
      </div>
    </div>
  );
}
