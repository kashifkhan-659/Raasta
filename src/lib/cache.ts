// ponytail: in-memory per serverless instance; resets on cold start. Use Vercel KV if it must be shared.
export function ttlCache<V>(ttlMs: number, max = 200) {
  const m = new Map<string, { v: V; exp: number }>();
  return {
    get(k: string): V | undefined {
      const e = m.get(k);
      if (!e) return undefined;
      if (Date.now() > e.exp) {
        m.delete(k);
        return undefined;
      }
      return e.v;
    },
    set(k: string, v: V) {
      if (m.size >= max) m.delete(m.keys().next().value!);
      m.set(k, { v, exp: Date.now() + ttlMs });
    },
  };
}
