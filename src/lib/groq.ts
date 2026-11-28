// Server-only Groq client (OpenAI-compatible endpoint, plain fetch).
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
// ponytail: fallback model if GROQ_MODEL is unset; confirm it's still a Production model on console.groq.com/docs/models.
const DEFAULT_MODEL = "openai/gpt-oss-120b";

export type ChatMessage = { role: "system" | "user"; content: string };
export type GroqFn = (messages: ChatMessage[], opts?: { temperature?: number }) => Promise<unknown>;

export const groqConfigured = () => Boolean(process.env.GROQ_API_KEY);

/** Returns the parsed JSON object from the model, or throws. Never logs the key. */
export const callGroq: GroqFn = async (messages, { temperature = 0 } = {}) => {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("groq-not-configured");
  const send = () =>
    fetch(ENDPOINT, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || DEFAULT_MODEL,
        messages,
        temperature,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(20_000),
    });
  let res = await send();
  // Free tier rate-limits bursts (429). Retry once if Groq asks for a short wait.
  if (res.status === 429) {
    const wait = Number(res.headers.get("retry-after"));
    if (wait > 0 && wait <= 5) {
      await new Promise((r) => setTimeout(r, wait * 1000));
      res = await send();
    }
  }
  if (!res.ok) throw new Error(`groq-http-${res.status}`);
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = body.choices?.[0]?.message?.content;
  if (!content) throw new Error("groq-empty");
  return JSON.parse(content) as unknown;
};
