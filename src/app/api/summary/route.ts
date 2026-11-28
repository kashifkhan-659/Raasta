import { fail, readBody } from "@/lib/api";
import { callGroq } from "@/lib/groq";
import { clientKey, rateLimiter } from "@/lib/rate-limit";
import { SummaryBodySchema } from "@/lib/schemas";
import { SUMMARY_SYSTEM, buildFacts, standardSummary, validateAiSummary } from "@/lib/summary";

export const maxDuration = 30;

const limit = rateLimiter(10, 60 * 60 * 1000);

export async function POST(req: Request) {
  const body = await readBody(req, SummaryBodySchema, 8_000);
  if ("res" in body) return body.res;

  // Server recomputes everything from the profile; the client never sends facts.
  let facts;
  try {
    facts = buildFacts(body.data.profile);
  } catch {
    return fail("could-not-build-plan", 400);
  }
  const standard = () => Response.json({ ok: true, source: "standard", summary: standardSummary(facts), facts });

  if (!limit(clientKey(req))) return standard();
  try {
    const raw = await callGroq(
      [
        { role: "system", content: SUMMARY_SYSTEM },
        { role: "user", content: `FACTS:\n${JSON.stringify(facts)}` },
      ],
      { temperature: 0.2 },
    );
    const ai = validateAiSummary(raw, facts);
    if (!ai) return standard();
    return Response.json({ ok: true, source: "ai", summary: ai, facts });
  } catch (e) {
    console.warn("summary ai failed", e instanceof Error ? e.message : "unknown");
    return standard();
  }
}
