"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";

import { cn } from "@/lib/utils";

type ChatMessage = {
  id: number;
  role: "bot" | "user";
  text: string;
  contextId?: string;
};

type AIChatbotProps = {
  open: boolean;
  onClose: () => void;
};

const STORAGE_KEY = "portfolio-chat";

const INITIAL_MESSAGE: ChatMessage = {
  id: 1,
  role: "bot",
  text: "Hi! I'm Aarya's AI portfolio assistant. Ask me anything about Aarya's skills, projects, education, GitHub, LeetCode, or contact details.",
};

const quickQuestions = [
  "Tell me about Aarya",
  "What projects has Aarya built?",
  "What AI/ML skills does Aarya have?",
  "Show education details",
  "How can I contact Aarya?",
  "What's Aarya's LeetCode profile?",
];

export function AIChatbot({ open, onClose }: AIChatbotProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as ChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {
          return [INITIAL_MESSAGE];
        }
      }
    }
    return [INITIAL_MESSAGE];
  });
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageIdRef = useRef(2);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, reduceMotion]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const target = e.currentTarget;
    const isAtTop = target.scrollTop === 0;
    const isAtBottom = Math.ceil(target.scrollHeight - target.scrollTop) <= target.clientHeight;
    if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
      e.preventDefault();
    }
  };

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    const userMessageId = messageIdRef.current;
    const botMessageId = messageIdRef.current + 1;
    messageIdRef.current += 2;

    const history = [
      ...messages
        .filter((m) => m.text.trim())
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.text.slice(0, 2000) })),
      { role: "user" as const, content: trimmed },
    ];

    setMessages((current) => [
      ...current,
      { id: userMessageId, role: "user", text: trimmed },
      { id: botMessageId, role: "bot", text: "" },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, contextId: messages.at(-1)?.contextId }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        response?: string;
        contextId?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      setMessages((current) =>
        current.map((m) =>
          m.id === botMessageId
            ? { ...m, contextId: data.contextId, text: data.response || "I'm sorry, I couldn't generate a response." }
            : m,
        ),
      );
    } catch (error) {
      const detail = error instanceof Error && error.message ? error.message : null;
      setMessages((current) =>
        current.map((m) =>
          m.id === botMessageId
            ? {
                ...m,
                text: detail
                  ? `Something went wrong: ${detail}`
                  : "Sorry, I couldn't get a response. Please try again.",
              }
            : m,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Aarya's AI Assistant"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-[90] flex justify-end bg-black/55 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[440px] flex-col border-l border-gold/20 bg-maroon-deep text-gold shadow-[-24px_0_60px_rgba(0,0,0,0.45)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-gold/15 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-maroon">
                  <Bot aria-hidden className="size-5" strokeWidth={2} />
                </div>
                <div>
                  <h2 className="font-display text-[15px] font-extrabold uppercase leading-tight tracking-[-0.01em] text-gold-bright">
                    Aarya&apos;s AI Assistant
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-gold-bright" aria-hidden />
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold/75">
                      Online
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/25 text-gold/80 transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <X aria-hidden className="size-4" strokeWidth={2.2} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              onWheel={handleWheel}
              className="flex-1 space-y-4 overflow-y-auto p-4 [scrollbar-width:none]"
            >
              {messages.map((message, idx) => (
                <div
                  key={message.id}
                  className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-3 text-[13.5px] leading-[1.65]",
                      message.role === "user"
                        ? "bg-gold font-medium text-maroon"
                        : "border border-gold/15 bg-maroon-card text-gold/90",
                    )}
                  >
                    {message.text}
                    {message.role === "bot" && isLoading && idx === messages.length - 1 ? (
                      <span className="inline-block animate-pulse text-gold-bright">▌</span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick questions + input */}
            <div className="border-t border-gold/15 p-4">
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void sendQuestion(question)}
                    disabled={isLoading}
                    className="shrink-0 cursor-pointer rounded-full border border-gold/20 bg-maroon-card px-3.5 py-2 font-mono text-[10.5px] tracking-[0.04em] text-gold/80 transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-maroon disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {question}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
                <input
                  ref={inputRef}
                  value={input}
                  maxLength={2000}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about skills, projects, education..."
                  disabled={isLoading}
                  className="h-12 min-w-0 flex-1 rounded-2xl border border-gold/20 bg-maroon-card px-4 text-[14px] text-cream outline-none transition-colors placeholder:text-gold/40 focus:border-gold disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-gold text-maroon transition-colors duration-200 hover:bg-gold-bright disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send aria-hidden className="size-4" strokeWidth={2.2} />
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}


