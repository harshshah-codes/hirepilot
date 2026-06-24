"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Upload, FileText, Plus, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { uploadResume, getResumes } from "@/actions/resume";
import { createAnalysis, getAnalyses } from "@/actions/analysis";
import { cn } from "@/lib/utils";
import type { ResumeInfo, AnalysisWithResume } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeInfo[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisWithResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function load() {
      const [r, a] = await Promise.all([getResumes(), getAnalyses()]);
      setResumes(r.map((res) => ({ id: res.id, filename: res.filename, content: res.content })));
      setAnalyses(a as unknown as AnalysisWithResume[]);
      setLoading(false);
    }
    load();
  }, []);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const resume = await uploadResume(formData);
      setResumes((prev) => [
        { id: resume.id, filename: resume.filename, content: resume.content },
        ...prev,
      ]);
      setSelectedResumeId(resume.id);
      toast.success("Resume uploaded successfully");
    } catch (err) {
      console.error("Upload error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to upload resume");
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedResumeId || !jobDescription.trim()) {
      toast.error("Please select a resume and enter a job description");
      return;
    }
    setAnalyzing(true);
    try {
      const { id } = await createAnalysis(selectedResumeId, jobDescription, jobTitle, company);
      toast.success("Analysis complete!");
      router.replace(`/dashboard/${id}`);
    } catch {
      toast.error("Analysis failed. Please check your OpenAI API key.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="mb-8 h-8 w-48" />
        <Skeleton className="mb-4 h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Upload a resume, paste a job description, and get instant match analysis.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Upload className="h-5 w-5 text-primary" />
              Upload Resume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="flex items-center gap-2">
                <Input type="file" name="file" accept=".pdf" required className="flex-1" />
                <Button type="submit" disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  Upload
                </Button>
              </div>
            </form>
            {resumes.length > 0 && (
              <div className="mt-4 space-y-2">
                <Label>Select Resume</Label>
                <div className="space-y-1">
                  {resumes.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedResumeId(r.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                        selectedResumeId === r.id && "border-primary bg-primary/5",
                      )}
                    >
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{r.filename}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="h-5 w-5 text-primary" />
              New Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title (optional)</Label>
                <Input
                  id="jobTitle"
                  placeholder="e.g. Senior Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company (optional)</Label>
                <Input
                  id="company"
                  placeholder="e.g. Acme Corp"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="jd">Job Description</Label>
              <Textarea
                id="jd"
                placeholder="Paste the full job description here..."
                className="min-h-[160px]"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleAnalyze}
              disabled={analyzing || !selectedResumeId || !jobDescription.trim()}
            >
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze Match
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {analyses.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Previous Analyses</h2>
          <div className="space-y-3">
            {analyses.map((a) => (
              <button
                key={a.id}
                onClick={() => router.push(`/dashboard/${a.id}`)}
                className="flex w-full items-center justify-between rounded-xl border bg-card p-5 text-left shadow-sm transition-all hover:shadow-md hover:border-foreground/20"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold",
                      a.matchScore >= 80
                        ? "bg-emerald-500/10 text-emerald-500"
                        : a.matchScore >= 60
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-red-500/10 text-red-500",
                    )}
                  >
                    {a.matchScore}%
                  </div>
                  <div>
                    <p className="font-medium">{a.jobTitle || "Job Analysis"}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.company && `${a.company} · `}
                      {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {analyses.length === 0 && !loading && (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <FileText className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <div>
            <p className="text-lg font-medium">No analyses yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload a resume and paste a job description to get started.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
