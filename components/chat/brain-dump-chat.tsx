"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquareText, Send, Sparkles, Bot, User, RefreshCw } from "lucide-react";
import type { ChatMessage, PlanSnapshot } from "@/types/plan";

interface BrainDumpChatProps {
  onPlanGenerated: (plan: PlanSnapshot) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

function formatMessageContent(content: string) {
  // Bold **text**
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function MessageBubble({
  message,
  onViewPlan,
}: {
  message: ChatMessage;
  onViewPlan?: (plan: PlanSnapshot) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${
          isUser
            ? "border-primary/20 bg-primary/10 text-primary"
            : "border-border/60 bg-muted text-muted-foreground"
        }`}
      >
        {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "rounded-tr-sm bg-primary text-primary-foreground"
            : "rounded-tl-sm border border-border/60 bg-card text-foreground"
        }`}
      >
        <p className="whitespace-pre-line">
          {formatMessageContent(message.content)}
        </p>

        {!isUser && message.planSnapshot && onViewPlan && (
          <button
            onClick={() => onViewPlan(message.planSnapshot!)}
            className="mt-2 flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
          >
            <Sparkles className="size-3" />
            View updated plan
          </button>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted text-muted-foreground">
        <Bot className="size-3.5" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border/60 bg-card px-4 py-3">
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
      </div>
    </div>
  );
}

export function BrainDumpChat({
  onPlanGenerated,
  isLoading,
  setIsLoading,
}: BrainDumpChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load history on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch("/api/agent/chat");
        const data = await res.json();
        if (data.success && data.messages) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("[Finisieve] Failed to load chat history:", err);
      } finally {
        setHistoryLoading(false);
      }
    }
    loadHistory();
  }, []);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: message.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setIsLoading(true);
    setError(null);

    // Auto-grow textarea reset
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.content }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate plan");
      }

      setMessages((prev) => [...prev, data.assistantMessage]);
      onPlanGenerated(data.plan);
    } catch (err) {
      const errorObject = err as Error;
      console.error("[Finisieve] Chat submission error:", errorObject);
      setError(errorObject.message || "Failed to contact FlowPilot. Please try again.");
      // Remove the optimistic user message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    // Auto-grow
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
  };

  const handleStarterClick = (starterText: string) => {
    setMessage(starterText);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const isEmpty = messages.length === 0 && !historyLoading;

  return (
    <div className="flex flex-col rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="size-4 text-primary" />
          <h3 className="text-sm font-medium">FlowPilot Chat</h3>
        </div>
        {historyLoading && (
          <RefreshCw className="size-3.5 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 min-h-[260px] max-h-[420px]">
        {isEmpty && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-sm text-muted-foreground py-8">
            <div className="flex flex-col items-center gap-2">
              <Bot className="size-8 text-muted-foreground/50" />
              <p className="font-medium text-foreground">Tell me what&apos;s on your plate</p>
              <p className="text-xs max-w-[220px] leading-relaxed">
                Tasks, deadlines, energy level — dump it all and I&apos;ll build your day.
              </p>
            </div>
            
            <div className="mt-4 flex flex-col gap-2 w-full max-w-[260px] animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
              <button
                onClick={() => handleStarterClick("I have a report due Friday and low energy today")}
                className="text-left text-xs bg-muted/40 hover:bg-muted/80 transition-colors border border-border/40 rounded-lg px-3 py-2 text-foreground/80 hover:text-foreground"
              >
                &quot;I have a report due Friday and low energy today&quot;
              </button>
              <button
                onClick={() => handleStarterClick("Too many meetings today, how do I fit in deep work?")}
                className="text-left text-xs bg-muted/40 hover:bg-muted/80 transition-colors border border-border/40 rounded-lg px-3 py-2 text-foreground/80 hover:text-foreground"
              >
                &quot;Too many meetings today, how do I fit in deep work?&quot;
              </button>
              <button
                onClick={() => handleStarterClick("I'm overwhelmed. Build me a triage plan.")}
                className="text-left text-xs bg-muted/40 hover:bg-muted/80 transition-colors border border-border/40 rounded-lg px-3 py-2 text-foreground/80 hover:text-foreground"
              >
                &quot;I&apos;m overwhelmed. Build me a triage plan.&quot;
              </button>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble
            key={msg.id ?? `${msg.timestamp}-${i}`}
            message={msg}
            onViewPlan={msg.planSnapshot ? onPlanGenerated : undefined}
          />
        ))}

        {isLoading && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border/60 p-3">
        {error && (
          <p className="mb-2 text-xs text-destructive">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            autoFocus
            value={message}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={
              messages.length === 0
                ? "Dump everything on your plate..."
                : "Follow up, update me, or replan..."
            }
            disabled={isLoading}
            rows={1}
            className="flex-1 resize-none rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30 disabled:opacity-60 overflow-hidden"
          />
          <Button
            type="submit"
            size="icon"
            className="size-9 shrink-0"
            disabled={!message.trim() || isLoading}
            title="Send"
          >
            <Send className="size-4" />
          </Button>
        </form>
        <p className="mt-1.5 text-[10px] text-muted-foreground">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
