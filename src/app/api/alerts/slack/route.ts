import { NextResponse } from "next/server";

export const maxDuration = 30;

export async function POST(req: Request) {
  let body: { webhookUrl?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON body." }, { status: 400 });
  }

  const webhookUrl = (body.webhookUrl ?? "").trim();
  const text = (body.text ?? "").trim();

  if (!/^https:\/\/hooks\.slack\.com\//i.test(webhookUrl)) {
    return NextResponse.json(
      { ok: false, message: "Enter a valid Slack incoming webhook URL." },
      { status: 400 }
    );
  }
  if (!text) {
    return NextResponse.json({ ok: false, message: "Alert text is required." }, { status: 400 });
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        message: `Slack returned status ${res.status}.`,
      });
    }
    return NextResponse.json({ ok: true, message: "Digest sent to Slack." });
  } catch {
    return NextResponse.json({ ok: false, message: "Failed to reach Slack webhook." });
  }
}
