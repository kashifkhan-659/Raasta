import { fail, readBody } from "@/lib/api";
import { ttlCache } from "@/lib/cache";
import { getScholarship } from "@/lib/data";
import { callGroq } from "@/lib/groq";
import { defaultFetchPage, liveCheck, type LiveResult } from "@/lib/live-check";
import { clientKey, rateLimiter } from "@/lib/rate-limit";
import { ScholarshipCheckBodySchema } from "@/lib/schemas";

export const maxDuration = 30;

const cache = ttlCache<LiveResult>(12 * 60 * 60 * 1000);
const limit = rateLimiter(30, 60 * 60 * 1000);

export async function POST(req: Request) {
  if (!limit(clientKey(req))) return fail("rate-limited", 429);
  const body = await readBody(req, ScholarshipCheckBodySchema, 1_000);
  if ("res" in body) return body.res;

  const s = getScholarship(body.data.id);
  if (!s) return fail("not-found", 404);
  if (!s.checkUrl) return fail("not-checkable", 400);

  const hit = cache.get(s.id);
  if (hit) return Response.json({ ...hit, cached: true });

  // Only the allowlisted checkUrl from our data is ever fetched (never a client URL).
  const result = await liveCheck(s, { fetchPage: defaultFetchPage, groq: callGroq });
  // Don't cache transient failures for long: only cache verified answers.
  if (result.status !== "unverified") cache.set(s.id, result);
  return Response.json(result);
}
