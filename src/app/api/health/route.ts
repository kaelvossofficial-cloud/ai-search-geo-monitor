import { NextResponse } from "next/server";


export async function GET() {
  return NextResponse.json({
    ok: true,
    engines: {
      chatgpt: Boolean(process.env.OPENAI_API_KEY?.trim()),
      perplexity: Boolean(process.env.PERPLEXITY_API_KEY?.trim()),
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
      claude: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
      aio: Boolean(process.env.SERPAPI_API_KEY?.trim()),
    },
  });
}
