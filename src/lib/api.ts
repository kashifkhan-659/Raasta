import type { z } from "zod";

export const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status });

/** Parse a JSON body with a size cap and a zod schema. Returns data or a ready error Response. */
export async function readBody<T extends z.ZodType>(req: Request, schema: T, maxBytes: number): Promise<{ data: z.infer<T> } | { res: Response }> {
  let text: string;
  try {
    text = await req.text();
  } catch {
    return { res: fail("bad-body", 400) };
  }
  if (text.length > maxBytes) return { res: fail("body-too-large", 413) };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { res: fail("invalid-json", 400) };
  }
  const r = schema.safeParse(json);
  return r.success ? { data: r.data } : { res: fail("invalid-body", 400) };
}
