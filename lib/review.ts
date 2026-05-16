import { ChatAnthropic } from "@langchain/anthropic";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";

export const ReviewContextSchema = z.object({
  audience: z.string().default(""),
  goal: z.string().default(""),
  criteria: z
    .array(
      z.object({
        name: z.string().default(""),
        description: z.string().default(""),
      }),
    )
    .default([]),
});

export type ReviewContext = z.infer<typeof ReviewContextSchema>;

const VerdictSchema = z.enum(["pass", "warn", "fail"]);

export const ReviewResultSchema = z.object({
  overall_verdict: VerdictSchema,
  overall_score: z.number().min(0).max(100),
  summary: z.string(),
  findings: z.array(
    z.object({
      name: z.string(),
      score: z.number().min(0).max(100),
      verdict: VerdictSchema,
      comment: z.string(),
    }),
  ),
  recommendations: z.array(z.string()),
});

export type ReviewResult = z.infer<typeof ReviewResultSchema>;

const SYSTEM_PROMPT = `You are a meticulous senior reviewer who evaluates business and technical presentations.
You will be given:
- A presentation as a PDF (read every slide).
- The intended audience and the goal of the review.
- A list of named criteria with descriptions of what "good" looks like.

For each criterion, judge how well the presentation meets it. Be specific: cite slide numbers or content where useful.
Return ONLY structured JSON matching the schema. Do not invent criteria that were not provided.

Scoring rubric (0-100):
- 85-100 = pass: meets the bar with minor nits at most
- 60-84  = warn: usable but has clear gaps to address
- 0-59   = fail: significant issues, not ready

The overall_verdict should reflect the weakest material criterion, not just an average.`;

function buildUserPrompt(ctx: ReviewContext): string {
  const lines: string[] = [];
  lines.push("Please review the attached presentation PDF.");
  if (ctx.audience) lines.push(`Audience: ${ctx.audience}`);
  if (ctx.goal) lines.push(`Goal of the review: ${ctx.goal}`);

  if (ctx.criteria.length > 0) {
    lines.push("");
    lines.push("Criteria to evaluate:");
    ctx.criteria.forEach((c, i) => {
      const name = c.name || `Criterion ${i + 1}`;
      const desc = c.description || "(no description provided)";
      lines.push(`${i + 1}. ${name} — ${desc}`);
    });
  } else {
    lines.push(
      "No specific criteria were provided. Use sensible defaults: clarity, storyline, data integrity, design.",
    );
  }

  lines.push("");
  lines.push(
    "Return the structured review. Make sure findings[].name matches the criterion names exactly.",
  );
  return lines.join("\n");
}

export async function reviewPresentation(
  pdfBuffer: Buffer,
  context: ReviewContext,
): Promise<ReviewResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to .env.local before running a review.",
    );
  }

  const model = new ChatAnthropic({
    apiKey,
    model: process.env.ANTHROPIC_MODEL ?? "claude-opus-4-7",
    maxTokens: 4096,
    // Newer Anthropic models (e.g. Opus 4.7) reject `temperature`, `top_p`,
    // and `top_k`. @langchain/anthropic <=0.3.34 only special-cases a few
    // model names and sends sentinel values otherwise. Force-drop them here.
    invocationKwargs: {
      temperature: undefined,
      top_p: undefined,
      top_k: undefined,
    },
  });

  const structured = model.withStructuredOutput(ReviewResultSchema, {
    name: "presentation_review",
  });

  const base64 = pdfBuffer.toString("base64");

  const messages = [
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage({
      content: [
        {
          type: "document",
          source: {
            type: "base64",
            media_type: "application/pdf",
            data: base64,
          },
        },
        {
          type: "text",
          text: buildUserPrompt(context),
        },
      ],
    }),
  ];

  const result = await structured.invoke(messages);
  return result;
}
