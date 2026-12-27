import { z } from "zod";

/** Shared by the contact form and the /api/contact route so validation cannot drift. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100, "Name is too long"),
  email: z.email("Enter a valid email").max(254, "Email is too long"),
  message: z.string().trim().min(10, "Write a short message").max(5000, "Message is too long"),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const chatRequestSchema = z.strictObject({
  contextId: z.string().uuid().optional(),
  messages: z.array(
    z.strictObject({
      role: z.enum(["bot", "user"]),
      content: z.string().trim().min(1).max(2000),
    }),
  ).min(1).max(30).refine((messages) => messages.at(-1)?.role === "user"),
});
