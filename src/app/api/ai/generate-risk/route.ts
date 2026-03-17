import { NextResponse } from "next/server";

const SYSTEM_PROMPT =
  "You are a cybersecurity GRC analyst. When given a risk title, respond ONLY with a JSON object with exactly two fields: 'description' (2-3 sentence professional description of the risk) and 'mitigation' (3 concise bullet-point mitigation strategies). No preamble, no markdown fences, just raw JSON.";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Anthropic API key not configured" },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { error: "Missing or empty title" },
        { status: 400 }
      );
    }

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Risk title: ${title}`,
          },
        ],
      }),
    });

    if (!anthropicRes.ok) {
      // Bubble up Anthropic's error so it's visible in the UI.
      let errText = await anthropicRes.text();
      if (errText.length > 300) {
        errText = errText.slice(0, 300) + "...";
      }
      return NextResponse.json(
        {
          error: `Anthropic API request failed (status ${anthropicRes.status}): ${errText}`,
        },
        { status: 500 }
      );
    }

    const anthropicJson: any = await anthropicRes.json();

    // Try to be resilient to slight variations in Anthropic's response shape.
    let rawText: string | undefined;
    const content = anthropicJson?.content;
    if (Array.isArray(content) && content.length > 0) {
      if (typeof content[0]?.text === "string") {
        rawText = content[0].text;
      } else if (typeof content[0]?.content === "string") {
        rawText = content[0].content;
      }
    }

    if (!rawText) {
      return NextResponse.json(
        { error: "Anthropic response missing text content" },
        { status: 500 }
      );
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          error:
            "Failed to parse Anthropic JSON. Make sure the model returns raw JSON as instructed.",
        },
        { status: 500 }
      );
    }

    const description =
      typeof parsed.description === "string" ? parsed.description : "";
    const mitigation =
      typeof parsed.mitigation === "string" ? parsed.mitigation : "";

    return NextResponse.json({ description, mitigation });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error during AI generation" },
      { status: 500 }
    );
  }
}

