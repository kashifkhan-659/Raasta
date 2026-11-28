import { describe, expect, it } from "vitest";
import { getScholarship } from "./data";
import { liveCheck, type FetchPage } from "./live-check";

const s = getScholarship("lums-nop")!;
const html = `<html><head><script>evil()</script></head><body><nav>menu</nav>
<p>Applications for the NOP Summer Coaching Session are now open.</p>
<p>Last date to apply: 15 March 2027.</p><p>Students need 80% marks in Matric.</p></body></html>`;
const page: FetchPage = async () => ({ status: 200, contentType: "text/html; charset=utf-8", body: html });
const now = () => new Date("2026-11-28T10:00:00+05:00");
const groqReturning = (v: unknown) => async () => v;

describe("liveCheck", () => {
  it("future deadline with real evidence ⇒ open", async () => {
    const r = await liveCheck(s, {
      fetchPage: page,
      now,
      groq: groqReturning({ deadlineText: "15 March 2027", deadlineISO: "2027-03-15", statusWords: "open", eligibility: ["80% in Matric"], evidence: ["Last date to apply: 15 March 2027."] }),
    });
    expect(r.status).toBe("open");
    expect(r.evidence).toHaveLength(1);
  });

  it("past deadline ⇒ deadline-passed (server decides, not the model)", async () => {
    const r = await liveCheck(s, {
      fetchPage: page,
      now: () => new Date("2027-04-01T00:00:00Z"),
      groq: groqReturning({ deadlineText: "15 March 2027", deadlineISO: "2027-03-15", statusWords: "open", eligibility: [], evidence: ["last date to apply:  15 March 2027"] }),
    });
    expect(r.status).toBe("deadline-passed");
  });

  it("evidence not on the page ⇒ unverified", async () => {
    const r = await liveCheck(s, {
      fetchPage: page,
      now,
      groq: groqReturning({ deadlineText: "1 Jan 2030", deadlineISO: "2030-01-01", statusWords: "open", eligibility: ["anyone"], evidence: ["Deadline is 1 January 2030"] }),
    });
    expect(r.status).toBe("unverified");
    expect(r.eligibility).toEqual([]);
  });

  it("script text is not evidence", async () => {
    const r = await liveCheck(s, { fetchPage: page, now, groq: groqReturning({ deadlineText: null, deadlineISO: null, statusWords: "open", eligibility: [], evidence: ["evil() menu"] }) });
    expect(r.status).toBe("unverified");
  });

  it("status words with evidence and no date", async () => {
    const r = await liveCheck(s, { fetchPage: page, now, groq: groqReturning({ deadlineText: null, deadlineISO: null, statusWords: "open", eligibility: [], evidence: ["are now open"] }) });
    expect(r.status).toBe("open");
  });

  it("invalid ISO date falls back to status words", async () => {
    const r = await liveCheck(s, { fetchPage: page, now, groq: groqReturning({ deadlineText: "x", deadlineISO: "2027-02-31", statusWords: "not-stated", eligibility: [], evidence: ["are now open"] }) });
    expect(r.status).toBe("not-stated");
  });

  it("fetch timeout ⇒ unverified", async () => {
    const r = await liveCheck(s, { fetchPage: async () => { throw new Error("timeout"); }, now, groq: groqReturning({}) });
    expect(r.status).toBe("unverified");
  });

  it("non-200 / non-HTML ⇒ unverified", async () => {
    expect((await liveCheck(s, { fetchPage: async () => ({ status: 403, contentType: "text/html", body: "" }), now, groq: groqReturning({}) })).status).toBe("unverified");
    expect((await liveCheck(s, { fetchPage: async () => ({ status: 200, contentType: "application/pdf", body: "x" }), now, groq: groqReturning({}) })).status).toBe("unverified");
  });

  it("Groq failure ⇒ unverified", async () => {
    const r = await liveCheck(s, { fetchPage: page, now, groq: async () => { throw new Error("groq-not-configured"); } });
    expect(r.status).toBe("unverified");
    expect(r.sourceUrl).toBe(s.checkUrl);
  });

  it("not checkable ⇒ unverified", async () => {
    const r = await liveCheck(getScholarship("peef-undergraduate")!, { fetchPage: page, now, groq: groqReturning({}) });
    expect(r.reason).toBe("not-checkable");
  });
});
