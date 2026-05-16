import { NextRequest, NextResponse } from "next/server";
import { ReviewContextSchema, reviewPresentation } from "@/lib/review";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const contextRaw = form.get("context");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing 'file' field." },
        { status: 400 },
      );
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "File must be a PDF." },
        { status: 400 },
      );
    }

    let parsedContext = {};
    if (typeof contextRaw === "string" && contextRaw.length > 0) {
      try {
        parsedContext = JSON.parse(contextRaw);
      } catch {
        return NextResponse.json(
          { error: "Invalid 'context' JSON." },
          { status: 400 },
        );
      }
    }

    const context = ReviewContextSchema.parse(parsedContext);
    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await reviewPresentation(buffer, context);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[review] failed:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
