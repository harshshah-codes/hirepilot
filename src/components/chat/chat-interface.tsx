"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getConversationMessages } from "@/actions/chat";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatInterfaceProps {
  analysisId: string;
  initialConversationId?: string;
  initialMessages?: Message[];
  jobTitle?: string | null;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1">
      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:0ms]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:150ms]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:300ms]" />
    </div>
  );
}

function buildWelcome(jobTitle?: string | null): Message {
  const content = jobTitle
    ? `Hi! I'm your AI career coach for the **${jobTitle}** role. I've reviewed the job analysis and your resume. I can help you with:\n\n- **Interview preparation** — practice questions and talking points\n- **Skill gaps** — what to learn and how to frame existing experience\n- **Resume improvements** — specific tweaks for this role\n- **Salary negotiation** — how to position yourself\n\nWhat would you like to explore?`
    : `Hi! I'm your AI career coach. I've reviewed the job analysis and your resume. I can help you with:

- **Interview preparation** — practice questions and talking points
- **Skill gaps** — what to learn and how to frame existing experience
- **Resume improvements** — specific tweaks for this role
- **Salary negotiation** — how to position yourself

What would you like to explore?`;
  return { id: "welcome", role: "assistant", content };
}

export function ChatInterface({ analysisId, initialConversationId, initialMessages, jobTitle }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(() => {
    const welcome = buildWelcome(jobTitle);
    if (initialMessages && initialMessages.length > 0) {
      return [welcome, ...initialMessages];
    }
    return [welcome];
  });
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversationId || null,
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const convIdRef = useRef(conversationId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    convIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    if (loadedRef.current) return;
    if (initialConversationId) {
      loadedRef.current = true;
      getConversationMessages(initialConversationId).then((msgs) => {
        const loaded = msgs.map((m) => ({ id: m.id, role: m.role as "user" | "assistant", content: m.content }));
        if (loaded.length > 0) {
          setMessages([buildWelcome(jobTitle), ...loaded]);
        }
      });
    }
  }, [initialConversationId, jobTitle]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput("");

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    let assistantContent = "";
    const assistantId = crypto.randomUUID();
    const assistantMsg: Message = { id: assistantId, role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          conversationId: convIdRef.current,
          messages: [
            { role: "user", content: text, parts: [{ type: "text", text }] },
          ],
        }),
      });

      const newConvId = res.headers.get("X-Conversation-Id");
      if (newConvId) {
        setConversationId(newConvId);
        convIdRef.current = newConvId;
      }

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantContent += chunk;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: assistantContent } : m)),
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: "Error: Failed to get response" } : m)),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[600px] flex-col rounded-xl border bg-card">
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <span className="font-semibold">AI Career Coach</span>
        </div>
      </div>

      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  {msg.role === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </AvatarFallback>
              </Avatar>
              <div
                className={`max-w-md md:max-w-lg lg:max-w-xl rounded-lg px-5 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {msg.role === "user" ? (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                ) : msg.content ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-muted-foreground/10 [&_th]:font-semibold [&_th]:text-left [&_th]:px-3 [&_th]:py-1.5 [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_td]:border [&_th]:border-border [&_td]:border-border [&_table]:text-sm">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  isLoading && <TypingIndicator />
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="border-t p-4">
        <form onSubmit={onSubmit} className="flex gap-2">
          <Input
            placeholder="Ask your career coach..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
