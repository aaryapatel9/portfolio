"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Bot, ChevronLeft, ChevronRight, Plus, Send } from "lucide-react";

import { markChatVisit } from "@/components/ui/intro";
import { ChatMarkdown } from "@/components/ui/chat-markdown";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: number;
  role: "bot" | "user";
  text: string;
  contextId?: string;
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

export default function ChatPage() {
  useEffect(markChatVisit, []);

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const confirmRef = useRef<HTMLDialogElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasStarted = messages.some((message) => message.role === "user");
  const promptsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  function scrollPromptsBy(direction: number) {
    const strip = promptsRef.current;
    if (!strip) return;
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.8,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const messageIdRef = useRef(2);
  const [firstLiveId, setFirstLiveId] = useState(Infinity);
  const hasLoadedStorageRef = useRef(false);
  const reduceMotion = useReducedMotion();

  // Load persisted messages strictly on the client after hydration to avoid
  // SSR/client hydration mismatches, and normalize IDs so keys are always unique.
  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed.map((message, index) => ({
            ...message,
            id: index + 1,
          }));
          messageIdRef.current = normalized.length + 1;
          queueMicrotask(() => {
            hasLoadedStorageRef.current = true;
            setMessages(normalized);
          });
          return;
        }
      } catch {
        // Ignore corrupted sessionStorage entry
      }
    }
    hasLoadedStorageRef.current = true;
  }, []);

  useEffect(() => {
    if (!hasLoadedStorageRef.current) return;
    try {
      if (messages.length === 1) sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const strip = promptsRef.current;
    if (!strip) return;

    // Leave horizontal swipes and their momentum to the browser. Map vertical
    // gestures directly, retaining fractional pixels on high-resolution pads.
    let remainder = 0;
    const scrollPrompts = (event: WheelEvent) => {
      if (event.ctrlKey || event.shiftKey || !event.cancelable) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
        remainder = 0;
        return;
      }

      const max = strip.scrollWidth - strip.clientWidth;
      if (max <= 0) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? strip.clientWidth : 1;
      const start = strip.scrollLeft;
      const next = Math.max(0, Math.min(max, start + event.deltaY * unit + remainder));
      event.preventDefault();
      strip.scrollLeft = next;
      remainder = next - strip.scrollLeft;
    };

    const updateArrows = () => {
      setCanScrollLeft(strip.scrollLeft > 1);
      setCanScrollRight(strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 1);
    };
    const observer = new ResizeObserver(updateArrows);
    observer.observe(strip);
    for (const chip of strip.children) observer.observe(chip);
    updateArrows();
    strip.addEventListener("scroll", updateArrows, { passive: true });
    strip.addEventListener("wheel", scrollPrompts, { passive: false });
    return () => {
      observer.disconnect();
      strip.removeEventListener("scroll", updateArrows);
      strip.removeEventListener("wheel", scrollPrompts);
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, reduceMotion]);

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;

    const userMessageId = messageIdRef.current;
    setFirstLiveId((first) => Math.min(first, userMessageId));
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
    const controller = new AbortController();
    activeRequest.current = controller;
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, contextId: messages.at(-1)?.contextId }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        response?: string;
        contextId?: string;
        error?: string;
      };

      if (controller.signal.aborted) return;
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
      if (controller.signal.aborted) return;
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
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setIsLoading(false);
      }
    }
  }

  function startNewChat() {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setIsLoading(false);
    setMessages([INITIAL_MESSAGE]);
    setInput("");
    promptsRef.current?.scrollTo({ left: 0, behavior: "instant" });
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  return (
    <main data-chat-page className="flex h-[100dvh] flex-col bg-maroon text-gold">
      {/* Minimal top bar: Back on left, Assistant title dead-center */}
      <header className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 border-b border-gold/15 bg-maroon-deep/80 px-4 py-3.5 sm:px-8">
        <Link
          href="/"
          aria-label="Back to portfolio"
          data-cursor="corners"
          className="group inline-flex w-fit items-center gap-2 justify-self-start rounded-full border border-gold/25 px-4 py-2 font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ArrowLeft
            aria-hidden
            strokeWidth={2.2}
            className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          <span className="hidden sm:inline">Back</span>
        </Link>

        <div className="flex items-center justify-self-center gap-3">
          <div className="hidden min-[400px]:grid size-10 shrink-0 place-items-center rounded-full bg-gold text-maroon">
            <Bot aria-hidden className="size-5" strokeWidth={2} />
          </div>
          <h1 className="font-display text-center text-[15px] min-[400px]:text-[17px] font-extrabold uppercase leading-none tracking-[-0.01em] text-gold-bright sm:text-[20px]">
            Aarya&apos;s AI Assistant
          </h1>
        </div>

        <div className="flex items-center justify-self-end gap-3">
          <AnimatePresence initial={false}>
              {hasStarted && (
              <motion.button
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
                type="button"
                onClick={() => confirmRef.current?.showModal()}
                aria-haspopup="dialog"
                aria-label="New chat"
                title="New chat"
                className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-gold px-3 text-xs font-bold text-maroon transition-colors hover:bg-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <Plus aria-hidden className="size-4" />
                <span className="hidden sm:inline">New chat</span>
            </motion.button>
            )}
          </AnimatePresence>

          <div className="hidden lg:flex items-center gap-2 rounded-full border border-gold/20 bg-maroon-card px-3.5 py-1.5">
          <span className="size-2 rounded-full bg-gold-bright" aria-hidden />
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-copy/85">
            Online
          </p>
        </div>
        </div>
      </header>

      {/* Full-height centered chatbot interface */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden px-4 sm:px-6">
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto py-6 [scrollbar-width:none]"
        >
          {messages.map((message, idx) => {
            const pending = isLoading && idx === messages.length - 1 && !message.text;
            const animateEntry = !reduceMotion && message.id >= firstLiveId;
            return (
              <motion.div
                key={`${message.id}-${pending ? "typing" : "message"}`}
                initial={animateEntry ? { opacity: 0, y: pending ? 4 : 10 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[92%] min-w-0 [overflow-wrap:anywhere] rounded-2xl px-4 py-3 text-[14px] leading-[1.68] sm:max-w-[85%]",
                    message.role === "user"
                      ? "whitespace-pre-line bg-gold font-medium text-maroon"
                      : "border border-gold/15 bg-maroon-card text-copy/90",
                  )}
                >
                  {message.role === "bot" ? (
                    <>
                      {message.text ? <ChatMarkdown content={message.text} /> : null}
                      {pending ? (
                        <span className="inline-block animate-pulse text-gold-bright">▌</span>
                      ) : null}
                    </>
                  ) : (
                    message.text
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Quick questions + input */}
        <div className="shrink-0 border-t border-gold/15 py-4">
          <motion.div
            initial={false}
            animate={{ height: hasStarted ? 0 : "auto", opacity: hasStarted ? 0 : 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            inert={hasStarted}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 pb-3">
            <div className="size-9 shrink-0">
              {canScrollLeft && (
                <button type="button" aria-label="Scroll prompts left" onClick={() => scrollPromptsBy(-1)}
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-maroon">
                    <ChevronLeft aria-hidden className="size-4" />
                  </button>
                )}
              </div>
              <div
                ref={promptsRef}
                data-lenis-prevent
                className="flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain scroll-auto [scrollbar-width:none]"
              >
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void sendQuestion(question)}
                    disabled={isLoading}
                    className="shrink-0 cursor-pointer rounded-full border border-gold/20 bg-maroon-card px-3.5 py-2 font-mono text-[10.5px] tracking-[0.04em] text-copy/80 transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-maroon disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
  
              <div className="size-9 shrink-0">
                {canScrollRight && (
                  <button type="button" aria-label="Scroll prompts right" onClick={() => scrollPromptsBy(1)}
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-maroon">
                    <ChevronRight aria-hidden className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <input
              ref={inputRef}
              value={input}
              maxLength={2000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about skills, projects, education..."
              disabled={isLoading}
              className="h-12 min-w-0 flex-1 rounded-2xl border border-gold/20 bg-maroon-card px-4 text-base sm:text-[14px] text-cream outline-none transition-colors placeholder:text-gold/40 focus:border-gold disabled:opacity-50"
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
      </div>
      <dialog
        ref={confirmRef}
        aria-labelledby="new-chat-title"
        aria-describedby="new-chat-description"
        className="chat-confirm fixed inset-0 m-auto w-[min(26rem,90vw)] overflow-visible rounded-[28px] bg-transparent text-gold backdrop:bg-maroon-deep/75 backdrop:backdrop-blur-sm"
      >
        <div className="chat-confirm-card rounded-[28px] border border-gold/25 bg-maroon-card p-6 shadow-2xl sm:p-8">
          <h2 id="new-chat-title" className="font-display text-2xl font-black uppercase tracking-tight text-gold-bright">
            Start a new chat?
          </h2>
          <p id="new-chat-description" className="mt-3 text-sm leading-relaxed text-cream/85">
            This will permanently clear the current conversation from this tab.
          </p>
          <div className="mt-7 flex flex-wrap justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => confirmRef.current?.close()}
              className="cursor-pointer rounded-full border border-gold/35 px-3 sm:px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors hover:border-gold focus-visible:outline-gold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                confirmRef.current?.close();
                startNewChat();
              }}
              className="cursor-pointer rounded-full bg-gold px-3 sm:px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-maroon transition-colors hover:bg-gold-bright focus-visible:outline-gold"
            >
              Clear chat
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}







