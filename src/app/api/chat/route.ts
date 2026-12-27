import Groq from "groq-sdk";
import { NextResponse } from "next/server";

import { buildSystemPrompt } from "@/lib/chat-context";
import { normalizeChatLinks } from "@/lib/chat-links";
import { previousItems, rememberItems } from "@/lib/chat-followup";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { chatRequestSchema } from "@/lib/schemas";

const CHAT_LIMIT = 15;
const CHAT_WINDOW_MS = 60_000;

/**
 * Overridable via GROQ_MODEL so a model deprecation on Groq's side is a config
 * change, not a code change.
 */
const CHAT_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

export async function POST(request: Request) {
  const { allowed, retryAfterSeconds } = rateLimit(
    `chat:${clientKey(request)}`,
    CHAT_LIMIT,
    CHAT_WINDOW_MS,
  );
  if (!allowed) {
    return tooManyRequests(retryAfterSeconds);
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The assistant is not configured right now. Please try again later." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
  }

  try {
    const groq = new Groq({ apiKey, timeout: 20_000, maxRetries: 0 });
    const messages = parsed.data.messages;
    const question = messages[messages.length - 1].content;
    const previous = previousItems(parsed.data.contextId);
    const history = messages.slice(-11, -1)
      .filter((message) => message.role === "user")
      .map((message) => message.content);

    const completion = await groq.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt() + "\nPrevious displayed order (labels only): " + JSON.stringify(previous) },
        // Browser-provided history must never acquire a trusted role.
        { role: "user", content: JSON.stringify({ history, question }) },
      ],
      temperature: 0.25,
      max_tokens: 1024,
      stream: false,
    });

    const response = completion.choices[0]?.message?.content?.trim();
    if (response) {
      const reply = normalizeChatLinks(response);
      return NextResponse.json({ response: reply, contextId: rememberItems(reply, previous) });
    }
  } catch (error) {
    if (error instanceof Groq.APIError && error.status === 429) {
      const retry = Number(error.headers?.get("retry-after"));
      return tooManyRequests(retry > 0 ? Math.ceil(retry) : 60);
    }
    console.error("Chat provider error", error instanceof Groq.APIError ? error.status ?? error.name : "unavailable");
  }
  return NextResponse.json(
    { error: "The assistant is temporarily unavailable. Please try again shortly." },
    { status: 503 },
  );
}


