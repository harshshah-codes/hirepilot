import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, BarChart3, MessageSquare, Upload } from "lucide-react";

export function LandingHero() {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm">
        <Sparkles className="h-4 w-4 text-primary" />
        <span>AI-Powered Job Match Analysis</span>
      </div>
      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
        Know exactly how you <span className="text-primary">fit</span> before you apply
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        Upload your resume, paste a job description, and get a detailed AI analysis of your
        match score, skill gaps, and actionable steps to improve your chances.
      </p>
      <div className="mt-8 flex gap-4">
        <Button size="lg" asChild>
          <Link href="/dashboard">
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/dashboard">View Dashboard</Link>
        </Button>
      </div>

      <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
        {[
          { icon: Upload, title: "Upload Resume", desc: "Upload your PDF resume. We extract and analyze every detail." },
          { icon: BarChart3, title: "Match Analysis", desc: "Get a match score, skill gaps, ATS readiness, and more." },
          { icon: MessageSquare, title: "Career Coach", desc: "Chat with AI that knows your resume and the job you want." },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border bg-card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="mb-1 font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
