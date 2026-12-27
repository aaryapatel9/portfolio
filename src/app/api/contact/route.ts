import { NextResponse } from "next/server";
import { Resend } from "resend";

import { clientKey, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/schemas";

const CONTACT_LIMIT = 3;
const CONTACT_WINDOW_MS = 10 * 60_000;

/**
 * Where contact form submissions are delivered.
 *
 * Deliberately NOT `portfolio.personal.email`. That one is the address shown
 * publicly on the site; this is the inbox that actually receives form mail.
 * Override with CONTACT_INBOX if the destination ever changes.
 */
const CONTACT_INBOX = process.env.CONTACT_INBOX ?? "aarya.patel12475@gmail.com";

/** Visitor input lands inside an HTML email, so it must be escaped before interpolation. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  const { allowed, retryAfterSeconds } = rateLimit(
    `contact:${clientKey(request)}`,
    CONTACT_LIMIT,
    CONTACT_WINDOW_MS,
  );
  if (!allowed) {
    return tooManyRequests(retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." },
      { status: 400 },
    );
  }

  const { name, email, message } = parsed.data;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Avoid leaking internal env details to the UI.
    return NextResponse.json(
      { error: "Email service is not configured. Please try again later." },
      { status: 503 },
    );
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  const subjectLine = `Portfolio message from ${name}`;
  const safeSubject = subjectLine.replace(/[\r\n]+/g, " ");

  try {
    const resend = new Resend(apiKey);

    await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: CONTACT_INBOX,
      replyTo: email,
      subject: safeSubject,
      html: `<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:0;background:#E7ECEB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#E7ECEB;padding:40px 20px;">
      <tr>
        <td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background:#103D32;border-radius:24px;overflow:hidden;">
            <tr>
              <td style="padding:34px 36px 0;">
                <p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.24em;color:#E7ECEB;">New Contact Message</p>
                <h1 style="margin:12px 0 0;font-size:26px;line-height:1.2;font-weight:800;color:#E7ECEB;">${safeName}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 36px 34px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(231, 236, 235,0.22);">
                  <tr>
                    <td style="padding:20px 0 14px;">
                      <p style="margin:0;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:#E7ECEB;opacity:0.65;">Email</p>
                      <a href="mailto:${safeEmail}" style="margin:6px 0 0;font-size:15px;color:#E7ECEB;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 0 0;border-top:1px solid rgba(231, 236, 235,0.14);">
                      <p style="margin:0;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:#E7ECEB;opacity:0.65;">Message</p>
                      <p style="margin:10px 0 0;font-size:15px;line-height:1.75;color:#E7ECEB;">${safeMessage}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;font-size:11px;letter-spacing:0.08em;color:#103D32;opacity:0.7;">Sent from the portfolio contact form</p>
        </td>
      </tr>
    </table>
  </body>
</html>`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
