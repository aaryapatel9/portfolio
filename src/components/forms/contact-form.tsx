"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, Mail, RotateCw, Send, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { portfolio } from "@/data/portfolio";
import { contactSchema } from "@/lib/schemas";
import { moveMagnetic } from "@/lib/magnetic";
import { cn } from "@/lib/utils";

type ContactValues = z.infer<typeof contactSchema>;

function fieldClass(hasError: boolean, extra?: string) {
  return cn(
    "w-full rounded-[12px] bg-maroon-deep/50 px-4 py-3.5 text-base sm:text-[14px] text-cream placeholder:text-gold/35 transition-colors duration-200 hover:bg-maroon-deep/65 focus:bg-maroon-deep/80",
    hasError && "bg-[#F0A08F]/[0.14]",
    extra,
  );
}

const labelClass =
  "flex items-baseline justify-between gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-gold-bright";

export function ContactForm() {
  const { personal, contact } = portfolio;
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError("root", {
          message:
            payload?.error ?? "Something went wrong. Please try again or email me directly.",
        });
        return;
      }

      setSent(true);
      reset();
    } catch {
      setError("root", {
        message: "Network error — please try again, or email me directly.",
      });
    }
  });

  if (sent) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="contact-success flex min-h-[460px] flex-col items-start justify-center rounded-[28px] bg-maroon-card p-7 text-gold shadow-[0_36px_80px_-48px_rgba(20,3,6,0.8)] sm:p-10 lg:p-12"
      >
        <span className="relative grid size-16 place-items-center rounded-full bg-gold text-maroon ring-1 ring-gold/40 ring-offset-4 ring-offset-maroon-card">
          <svg aria-hidden viewBox="0 0 24 24" className="size-8" fill="none">
            <path d="M5 12l4 4L19 6" pathLength="1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="display mt-7 text-[clamp(2.2rem,3.6vw,3.2rem)] text-gold-bright">
          Message sent
        </h3>
        <p className="mt-4 max-w-[44ch] text-[14px] leading-[1.8] text-gold/80">
          Thanks for reaching out — your message is on its way. {contact.replyNote}; for anything
          urgent, email me at
          <a
            href={`mailto:${personal.email}`}
            className="block w-fit max-w-full [overflow-wrap:anywhere] text-gold-bright underline decoration-gold/40 underline-offset-4 transition-colors hover:decoration-gold-bright"
          >
            {personal.email}
          </a>
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          data-magnetic
          onPointerMove={moveMagnetic}
          className="group mt-9 inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse"
        >
          Send another message
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Contact form"
      className="rounded-[28px] bg-maroon-card p-6 text-gold shadow-[0_36px_80px_-48px_rgba(20,3,6,0.8)] sm:p-8 lg:p-10"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {/* name */}
        <div>
          <label htmlFor="name" className={labelClass}>
            <span>
              Full Name <span className="text-ember-soft">*</span>
            </span>
          </label>
          <div className="relative mt-2.5">
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              {...register("name")}
              className={fieldClass(Boolean(errors.name), "pr-11")}
            />
            <User
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-gold/40"
            />
          </div>
          {errors.name ? (
            <p id="name-error" role="alert" className="mt-2 text-[11.5px] font-medium text-[#FFC2B5]">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        {/* email */}
        <div>
          <label htmlFor="email" className={labelClass}>
            <span>
              Email Address <span className="text-ember-soft">*</span>
            </span>
          </label>
          <div className="relative mt-2.5">
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
              className={fieldClass(Boolean(errors.email), "pr-11")}
            />
            <Mail
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-gold/40"
            />
          </div>
          {errors.email ? (
            <p id="email-error" role="alert" className="mt-2 text-[11.5px] font-medium text-[#FFC2B5]">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        {/* message */}
        <div className="sm:col-span-2">
          <label htmlFor="message" className={labelClass}>
            <span>
              Project Details <span className="text-ember-soft">*</span>
            </span>
          </label>
          <div className="mt-2.5">
            <textarea
              id="message"
              rows={5}
              placeholder="Tell me a little about the role, project or idea…"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              {...register("message")}
              className={fieldClass(Boolean(errors.message), "min-h-[148px] resize-y leading-[1.7]")}
            />
          </div>
          {errors.message ? (
            <p id="message-error" role="alert" className="mt-2 text-[11.5px] font-medium text-[#FFC2B5]">
              {errors.message.message}
            </p>
          ) : null}
        </div>
      </div>

      {errors.root?.message ? (
        <div
          role="alert"
          className="contact-error mt-6 flex items-start gap-4 rounded-2xl border border-ember/50 bg-gradient-to-br from-ember/20 to-maroon-deep/40 p-5 text-[#FFD9C4]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ember/20">
            <CircleAlert aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-gold-bright">Message couldn’t be sent</h3>
            <p className="mt-1 text-sm leading-relaxed">{errors.root.message}</p>
            <a href={`mailto:${personal.email}`} className="mt-3 inline-block break-all text-sm text-gold underline underline-offset-4">
              {personal.email}
            </a>
          </div>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          data-magnetic
          onPointerMove={moveMagnetic}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="group relative inline-flex min-w-48 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gold px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-maroon transition-colors duration-300 hover:bg-chartreuse focus-visible:bg-chartreuse disabled:cursor-wait disabled:shadow-[0_0_24px_rgba(250,252,252,0.22)]"
        >
          {isSubmitting ? (
            <>
              <span aria-hidden className="contact-sheen absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              <span className="relative">Sending…</span>
              <Send aria-hidden className="contact-plane relative size-4" />
            </>
          ) : (
            <>
              {errors.root?.message ? "Try again" : "Send message"}
              {errors.root?.message ? (
                <RotateCw aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:rotate-45" />
              ) : (
                <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              )}
            </>
          )}
        </button>
        <span role="status" className="sr-only">{isSubmitting ? "Sending your message" : ""}</span>
      </div>
    </form>
  );
}

