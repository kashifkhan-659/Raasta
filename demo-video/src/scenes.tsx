import { Easing, Img, interpolate, Interactive, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SFX, fontFamily } from "./theme";
import { Body, BrowserFrame, Headline, Kicker, Logo, Paper, Phone, Pill, Points, Road, Sfx, Tap, useEnter } from "./ui";

// Every number below comes from the app's data files or its calculator test fixtures.
const LEFT = { position: "absolute", left: 100, top: 150, width: 600, display: "flex", flexDirection: "column", gap: 26 } as const;
const FRAME = { position: "absolute", left: 760, top: 190 } as const;

/* 1. The problem */
const HookInner = () => {
  const frame = useCurrentFrame();
  const q = ["Which field?", "Which group?", "Which entry test?", "How is merit calculated?", "Any scholarship?"];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 120, top: 130, display: "flex", flexDirection: "column", gap: 30 }}>
        <Kicker>After Matric or O-levels</Kicker>
        <Headline size={96}>Every student asks the same questions.</Headline>
      </div>
      <div style={{ position: "absolute", left: 120, top: 470, display: "flex", flexWrap: "wrap", gap: 22, width: 1680 }}>
        {q.map((t, i) => (
          <Pill key={t} bg={i % 2 ? C.primarySoft : C.surface} color={C.ink} delay={20 + i * 9} size={40}>
            {t}
          </Pill>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 690,
          width: 1680,
          fontFamily,
          fontSize: 44,
          lineHeight: 1.35,
          color: C.ink,
          opacity: interpolate(frame, [80, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        The answers are spread across dozens of sites, and they <b style={{ color: C.danger }}>contradict each other</b>. We found UET&apos;s merit formula
        listed <b>four different ways</b>, and a look-alike site showing a <b>200-MCQ</b> MDCAT when the official PMDC 2026 notice says <b>180</b>.
      </div>
      <Sfx name="Pop in" src={SFX.pageTurn} at={20} volume={0.25} />
    </>
  );
};
export const Hook = Interactive.create({ Component: HookInner, layout: "absolute-fill" });

/* 2. Title */
const TitleInner = () => (
  <>
    <Paper />
    <Road delay={0} frames={50} y={980} />
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
      <Logo size={1} delay={8} />
      <Headline size={64} delay={26} color={C.primary} style={{ textAlign: "center" }}>
        Matric se university tak, one clear path.
      </Headline>
      <Body delay={40} size={38}>
        Free · no signup · a source for every number
      </Body>
    </div>
    <Sfx name="Whoosh" src={SFX.whoosh} volume={0.4} />
    <Sfx name="Ding" src={SFX.ding} at={34} volume={0.3} />
  </>
);
export const Title = Interactive.create({ Component: TitleInner, layout: "absolute-fill" });

/* 3. Start where you are */
const StartInner = () => (
  <>
    <Paper />
    <div style={LEFT}>
      <Kicker>Step 1 · Start where you are</Kicker>
      <Headline size={76}>Pick your class. Four short steps.</Headline>
      <Points
        delay={30}
        gap={40}
        items={["Class 9–10, 11, 12 or finished", "FBISE, Punjab boards or O/A-levels", "Choose one or two fields", "Add marks now or later"]}
      />
    </div>
    <div style={FRAME}>
      <BrowserFrame src="shots/v-landing.jpg" width={1060} height={700} delay={4} zoomTo={1.04} panFrames={130} />
      <BrowserFrame src="shots/v-wizard-board.jpg" width={1060} height={700} delay={120} zoomTo={1.03} style={{ position: "absolute", left: 0, top: 0 }} />
      <BrowserFrame src="shots/v-wizard-fields.jpg" width={1060} height={700} delay={205} zoomTo={1.04} style={{ position: "absolute", left: 0, top: 0 }} />
    </div>
    <Tap x={912} y={727} at={95} label="Class 12" />
    <Tap x={1010} y={524} at={180} />
    <Tap x={1060} y={575} at={250} label="Engineering" />
    <Sfx name="Whoosh" src={SFX.whoosh} />
  </>
);
export const Start = Interactive.create({ Component: StartInner, layout: "absolute-fill" });

/* 4. Quiz */
const QuizInner = () => (
  <>
    <Paper />
    <div style={LEFT}>
      <Kicker>Not sure what to study?</Kicker>
      <Headline size={76}>A 2-minute interest quiz.</Headline>
      <Points delay={30} gap={34} items={["8 questions, one per screen", "Suggests fields, never decides", "Shows why: “Because you picked…”"]} />
    </div>
    <div style={FRAME}>
      <BrowserFrame src="shots/v-quiz.jpg" width={1060} height={700} delay={4} zoomTo={1.03} panFrames={100} />
      <BrowserFrame src="shots/v-quiz-result.jpg" width={1060} height={700} delay={110} zoomFrom={1} zoomTo={1.08} style={{ position: "absolute", left: 0, top: 0 }} />
    </div>
    <Tap x={1080} y={612} at={70} label="Biology" />
    <Sfx name="Whoosh" src={SFX.whoosh} />
    <Sfx name="Result" src={SFX.ding} at={118} volume={0.25} />
  </>
);
export const Quiz = Interactive.create({ Component: QuizInner, layout: "absolute-fill" });

/* 5. My plan */
const PlanInner = () => (
  <>
    <Paper />
    <div style={LEFT}>
      <Kicker>Step 2 · Your plan</Kicker>
      <Headline size={76}>One page with everything you need.</Headline>
      <Points
        delay={26}
        gap={44}
        size={34}
        items={["Roadmap with a “You are here” marker", "Group requirements checked, never blocked", "Shortlist up to 6 universities", "Tests to prepare and scholarships that fit"]}
      />
    </div>
    <div style={FRAME}>
      <BrowserFrame src="shots/v-plan-top.jpg" width={1060} height={700} delay={4} panFrom={0} panTo={260} panFrames={110} />
      <BrowserFrame src="shots/v-plan-unis.jpg" width={1060} height={700} delay={115} zoomTo={1.05} style={{ position: "absolute", left: 0, top: 0 }} />
      <BrowserFrame src="shots/v-plan-tests.jpg" width={1060} height={700} delay={220} zoomTo={1.05} style={{ position: "absolute", left: 0, top: 0 }} />
    </div>
    <Tap x={1073} y={614} at={170} label="Star" />
    <Sfx name="Whoosh" src={SFX.whoosh} />
  </>
);
export const Plan = Interactive.create({ Component: PlanInner, layout: "absolute-fill" });

/* 6. Calculator (motion graphic built from the fixture: NUST 950/1100, 480/550, NET 140/200) */
const CalculatorInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = interpolate(frame, [40, 110], [0, 74.23], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const parts = [
    { label: "Matric 10%", add: 8.64, color: C.accent },
    { label: "HSSC 15%", add: 13.09, color: C.info },
    { label: "NET 75%", add: 52.5, color: C.primary },
  ];
  const target = interpolate(frame, [170, 230], [70, 80], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const reveal = spring({ frame: frame - 235, fps, config: { damping: 14 } });
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 100, top: 110, display: "flex", flexDirection: "column", gap: 18 }}>
        <Kicker>Step 3 · Estimated aggregate</Kicker>
        <Headline size={72}>Each university&apos;s own formula.</Headline>
        <Body delay={12} size={34}>
          Sample student · Matric 950/1100 · HSSC Part-I 480/550 · NET 140/200
        </Body>
      </div>
      <div style={{ position: "absolute", left: 100, top: 400, width: 1000, padding: 48, borderRadius: 32, backgroundColor: C.primarySoft, border: `4px solid ${C.primary}` }}>
        <div style={{ fontFamily, fontSize: 32, color: C.muted, fontWeight: 500 }}>NUST · estimated aggregate</div>
        <div style={{ fontFamily, fontSize: 180, fontWeight: 700, letterSpacing: -6, color: C.primary, lineHeight: 1 }}>{count.toFixed(2)}%</div>
        <div style={{ marginTop: 30, height: 40, borderRadius: 99, backgroundColor: C.surface, overflow: "hidden", display: "flex" }}>
          {parts.map((p, i) => {
            const w = interpolate(frame, [40 + i * 18, 80 + i * 18], [0, p.add], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
            return <div key={p.label} style={{ width: `${w}%`, backgroundColor: p.color }} />;
          })}
        </div>
        <div style={{ marginTop: 22, display: "flex", gap: 34, fontFamily, fontSize: 30, color: C.ink }}>
          {parts.map((p, i) => (
            <span key={p.label} style={{ display: "flex", alignItems: "center", gap: 10, opacity: interpolate(frame, [60 + i * 18, 75 + i * 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <span style={{ width: 22, height: 22, borderRadius: 99, backgroundColor: p.color }} /> {p.label} +{p.add.toFixed(2)}
            </span>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1170, top: 400, width: 650, padding: 44, borderRadius: 32, backgroundColor: C.surface, border: `3px solid ${C.line}`, boxShadow: "0 30px 70px rgba(14,94,85,0.15)", opacity: interpolate(frame, [140, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <div style={{ fontFamily, fontSize: 38, fontWeight: 700, color: C.ink }}>What test score do I need?</div>
        <div style={{ marginTop: 26, fontFamily, fontSize: 30, color: C.muted }}>Target aggregate</div>
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 22 }}>
          <span style={{ fontFamily, fontSize: 56, fontWeight: 700, color: C.ink, width: 140 }}>{target.toFixed(0)}%</span>
          <div style={{ position: "relative", flex: 1, height: 10, borderRadius: 99, backgroundColor: C.line }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${((target - 50) / 50) * 100}%`, borderRadius: 99, backgroundColor: C.primary }} />
            <div style={{ position: "absolute", top: -13, left: `calc(${((target - 50) / 50) * 100}% - 18px)`, width: 36, height: 36, borderRadius: 99, backgroundColor: C.accent, border: `3px solid ${C.ink}` }} />
          </div>
        </div>
        <div style={{ marginTop: 34, fontFamily, fontSize: 36, lineHeight: 1.4, color: C.ink, opacity: reveal, scale: interpolate(reveal, [0, 1], [0.9, 1]) }}>
          You need <span style={{ fontSize: 64, fontWeight: 700, backgroundColor: "rgba(242,181,68,0.4)", borderRadius: 14, padding: "0 12px" }}>77.70%</span> in NET
          <div style={{ fontSize: 30, color: C.muted }}>≈155.39 of 200 marks for 80.00%</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 960, fontFamily, fontSize: 28, color: C.muted, opacity: interpolate(frame, [250, 270], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        Checked against Python-computed test vectors (tolerance 0.01). Always called an “estimated aggregate”, never a chance of admission.
      </div>
      <Sfx name="Whoosh" src={SFX.whoosh} />
      <Sfx name="Count done" src={SFX.ding} at={110} volume={0.3} />
      <Sfx name="Answer" src={SFX.ding} at={236} volume={0.3} />
    </>
  );
};
export const Calculator = Interactive.create({ Component: CalculatorInner, layout: "absolute-fill" });

/* 7. Trust layer */
const TrustInner = () => {
  const badges = [
    { label: "Verified", note: "Read on the official page", bg: C.successBg, color: C.success },
    { label: "Reported", note: "Other sites agree; official page not read yet", bg: C.infoBg, color: C.info },
    { label: "Unconfirmed", note: "Sources conflict, so we don't calculate", bg: C.warningBg, color: C.warning },
  ];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 100, top: 140, width: 640, display: "flex", flexDirection: "column", gap: 24 }}>
        <Kicker>The trust layer</Kicker>
        <Headline size={72}>Every number shows where it came from.</Headline>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 10 }}>
          {badges.map((b, i) => (
            <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Pill bg={b.bg} color={b.color} delay={30 + i * 14} size={32}>
                {b.label}
              </Pill>
              <Body delay={36 + i * 14} size={28}>
                {b.note}
              </Body>
            </div>
          ))}
        </div>
        <Body delay={80} size={30} color={C.ink}>
          Sources and a last-verified date on every fact. Unconfirmed formulas are <b>locked, with the reason</b>, instead of guessed.
        </Body>
      </div>
      <div style={FRAME}>
        <BrowserFrame src="shots/v-locked.jpg" width={1060} height={700} delay={10} zoomFrom={1.05} zoomTo={1.12} panFrames={250} />
      </div>
      <Sfx name="Whoosh" src={SFX.whoosh} />
    </>
  );
};
export const Trust = Interactive.create({ Component: TrustInner, layout: "absolute-fill" });

/* 8. Universities */
const UniversitiesInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logos = ["nust", "fast", "giki", "comsats", "uet-lahore", "pieas", "ned", "air", "lums", "iba"];
  const photos = ["nust", "giki", "comsats", "uet-lahore", "pu", "umt"];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 100, top: 110, display: "flex", flexDirection: "column", gap: 18 }}>
        <Kicker>Universities</Kicker>
        <Headline size={72}>15 universities plus MBBS/BDS.</Headline>
        <Body delay={12} size={34}>
          Official logos, credited campus photos, the tests each one accepts and a link to its official site.
        </Body>
      </div>
      <div style={{ position: "absolute", left: 100, top: 400, width: 1720, display: "flex", gap: 22, flexWrap: "wrap" }}>
        {logos.map((id, i) => {
          const p = spring({ frame: frame - 20 - i * 5, fps, config: { damping: 12 } });
          return (
            <div key={id} style={{ width: 150, height: 150, borderRadius: 34, backgroundColor: id === "uet-lahore" ? C.primary : C.surface, boxShadow: "0 16px 36px rgba(14,94,85,0.16)", display: "flex", alignItems: "center", justifyContent: "center", scale: p, rotate: `${interpolate(p, [0, 1], [-12, 0])}deg` }}>
              <Img src={staticFile(`logos/${id}.png`)} style={{ maxWidth: 120, maxHeight: 110, objectFit: "contain" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, top: 620, height: 340, display: "flex", gap: 24, translate: `${interpolate(frame, [0, 240], [60, -520])}px 0px` }}>
        {photos.map((id, i) => (
          <div key={id} style={{ width: 460, height: 320, borderRadius: 28, overflow: "hidden", opacity: interpolate(frame, [50 + i * 6, 70 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), boxShadow: "0 20px 40px rgba(14,94,85,0.18)" }}>
            <Img src={staticFile(`photos/${id}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 100, top: 990, fontFamily, fontSize: 24, color: C.muted }}>
        Campus photos: Wikimedia Commons (CC BY-SA / CC0 / public domain) and GIKI&apos;s official site, credited in the app. Logos belong to their universities.
      </div>
      <Sfx name="Whoosh" src={SFX.whoosh} />
    </>
  );
};
export const Universities = Interactive.create({ Component: UniversitiesInner, layout: "absolute-fill" });

/* 9. Entry tests + free YouTube prep */
const TestsInner = () => (
  <>
    <Paper />
    <div style={LEFT}>
      <Kicker>Entry tests</Kicker>
      <Headline size={72}>19 tests, and free prep for each.</Headline>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Pill bg={C.primarySoft} color={C.primary} delay={24} size={34}>
          70 YouTube links
        </Pill>
        <Pill bg={C.warningBg} color={C.warning} delay={32} size={34}>
          5 channels
        </Pill>
      </div>
      <Points
        delay={44}
        gap={22}
        size={30}
        items={["Past papers, marathons and mock tests", "Hashim Zia · PASS Education · Bilal Zia", "Physics In Seconds · Physics Wallah", "Every link checked to open and match its title"]}
      />
    </div>
    <div style={FRAME}>
      <BrowserFrame src="shots/v-tests.jpg" width={1060} height={700} delay={4} zoomTo={1.04} panFrames={110} />
      <BrowserFrame src="shots/v-youtube.jpg" width={1060} height={700} delay={115} zoomTo={1.06} style={{ position: "absolute", left: 0, top: 0 }} />
    </div>
    <Sfx name="Whoosh" src={SFX.whoosh} />
  </>
);
export const Tests = Interactive.create({ Component: TestsInner, layout: "absolute-fill" });

/* 10. Scholarships live-check */
const ScholarshipsInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = ["Official page from our data", "Our server fetches it", "AI reads deadline + status", "Quotes must match the page word for word", "Server code decides the status"];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 100, top: 110, display: "flex", flexDirection: "column", gap: 18, width: 1720 }}>
        <Kicker>Scholarships, live-checked</Kicker>
        <Headline size={70}>AI reads the official page, and has to prove it.</Headline>
      </div>
      <div style={{ position: "absolute", left: 100, top: 330, display: "flex", alignItems: "center", gap: 14 }}>
        {steps.map((s, i) => {
          const p = spring({ frame: frame - 20 - i * 16, fps, config: { damping: 200 } });
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 14, opacity: p, translate: `0px ${interpolate(p, [0, 1], [30, 0])}px` }}>
              <div style={{ width: 300, minHeight: 130, padding: 22, borderRadius: 24, backgroundColor: i === 3 ? C.warningBg : C.surface, border: `3px solid ${i === 3 ? C.accent : C.line}`, fontFamily, fontSize: 27, fontWeight: 700, color: C.ink, display: "flex", alignItems: "center" }}>
                {s}
              </div>
              {i < steps.length - 1 && <div style={{ fontFamily, fontSize: 44, color: C.primary }}>→</div>}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 100, top: 520 }}>
        <BrowserFrame src="shots/v-scholarships.jpg" width={1000} height={500} delay={110} zoomFrom={1.15} zoomTo={1.2} panFrom={260} panTo={300} />
      </div>
      <div style={{ position: "absolute", left: 1160, top: 560, width: 660, display: "flex", flexDirection: "column", gap: 20 }}>
        <Pill bg={C.successBg} color={C.success} delay={150} size={36}>
          Open · deadline 23 Feb 2027
        </Pill>
        <Body delay={165} size={30} color={C.ink}>
          LUMS NOP, checked live on the official page, with the exact quotes shown.
        </Body>
        <Body delay={185} size={28}>
          If the page can&apos;t be read or a quote doesn&apos;t match, it says “couldn&apos;t verify” instead of guessing.
        </Body>
      </div>
      <Tap x={360} y={640} at={128} label="Check live" />
      <Sfx name="Whoosh" src={SFX.whoosh} />
      <Sfx name="Verified" src={SFX.ding} at={152} volume={0.3} />
    </>
  );
};
export const Scholarships = Interactive.create({ Component: ScholarshipsInner, layout: "absolute-fill" });

/* 11. AI summary */
const SummaryInner = () => (
  <>
    <Paper />
    <div style={LEFT}>
      <Kicker>Step 4 · Your summary</Kicker>
      <Headline size={72}>A printable plan, written by AI from our facts.</Headline>
      <Points
        delay={30}
        gap={30}
        size={30}
        items={["AI only sees facts our code computed", "Any number not in those facts is rejected", "Standard summary if AI is unavailable", "Print or save as PDF, copy as text"]}
      />
    </div>
    <div style={FRAME}>
      <BrowserFrame src="shots/v-summary.jpg" width={1060} height={700} delay={4} panFrom={0} panTo={420} panFrames={230} />
    </div>
    <Sfx name="Whoosh" src={SFX.whoosh} />
    <Sfx name="Print" src={SFX.shutter} at={150} volume={0.25} />
  </>
);
export const Summary = Interactive.create({ Component: SummaryInner, layout: "absolute-fill" });

/* 12. Phones + dark mode */
const MobileInner = () => {
  const frame = useCurrentFrame();
  const dark = frame > 120;
  return (
    <>
      <Paper dark={dark} />
      <div style={{ position: "absolute", left: 100, top: 140, width: 640, display: "flex", flexDirection: "column", gap: 24 }}>
        <Kicker color={dark ? "#4FC1B1" : C.primary}>Built for phones</Kicker>
        <Headline size={72} color={dark ? "#E8EDF1" : C.ink}>
          Mobile first. Light or dark.
        </Headline>
        <Points
          delay={30}
          gap={26}
          size={30}
          color={dark ? "#E8EDF1" : C.ink}
          items={["Bottom tab bar, 44 px tap targets", "Dark mode that remembers your choice", "Share link carries fields, never marks", "No signup: answers stay in your browser"]}
        />
      </div>
      <Phone src="shots/m-plan.jpg" delay={10} width={330} tilt={-4} style={{ position: "absolute", left: 800, top: 170 }} />
      <Phone src="shots/m-calculator.jpg" delay={22} width={330} tilt={0} style={{ position: "absolute", left: 1170, top: 120 }} />
      <Phone src="shots/m-dark-test.jpg" delay={34} width={330} tilt={4} style={{ position: "absolute", left: 1540, top: 170 }} />
      <Tap x={1700} y={110} at={115} label="Dark mode" />
      <Sfx name="Whoosh" src={SFX.whoosh} />
      <Sfx name="Switch" src={SFX.switch} at={120} volume={0.45} />
    </>
  );
};
export const Mobile = Interactive.create({ Component: MobileInner, layout: "absolute-fill" });

/* 13. Under the hood */
const HoodInner = () => {
  const stack = ["Next.js 16", "TypeScript", "Tailwind CSS 4", "zod", "Groq (server-side)", "Vitest · 71 tests", "Vercel"];
  return (
    <>
      <Paper />
      <div style={{ position: "absolute", left: 100, top: 120, display: "flex", flexDirection: "column", gap: 24, width: 1720 }}>
        <Kicker>Under the hood</Kicker>
        <Headline size={72}>Small, tested and honest by design.</Headline>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 6 }}>
          {stack.map((s, i) => (
            <Pill key={s} bg={i % 2 ? C.primarySoft : C.surface} color={C.ink} delay={20 + i * 6} size={32}>
              {s}
            </Pill>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 520, width: 820 }}>
        <Body delay={60} size={34} color={C.primary}>
          <b>Accuracy</b>
        </Body>
        <Points delay={70} gap={16} size={30} items={["Facts in JSON with source, confidence, date", "Low confidence ⇒ never calculated", "Calculator matches Python test vectors"]} />
      </div>
      <div style={{ position: "absolute", left: 1000, top: 520, width: 820 }}>
        <Body delay={90} size={34} color={C.primary}>
          <b>Security</b>
        </Body>
        <Points delay={100} gap={16} size={30} items={["API key never reaches the browser", "Server fetches only allowlisted official URLs", "Every AI answer validated with zod"]} />
      </div>
      <Sfx name="Whoosh" src={SFX.whoosh} />
    </>
  );
};
export const Hood = Interactive.create({ Component: HoodInner, layout: "absolute-fill" });

/* 14. Call to action */
const OutroInner = () => {
  const p = useEnter(30, 14);
  return (
    <>
      <Paper />
      <Road delay={0} frames={60} y={1050} rise={110} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <Logo size={0.8} delay={4} />
        <div style={{ fontFamily, fontSize: 64, fontWeight: 700, color: C.ink, opacity: p, scale: interpolate(p, [0, 1], [0.9, 1]) }}>Try it now · no login</div>
        <div style={{ fontFamily, fontSize: 56, fontWeight: 700, color: C.surface, backgroundColor: C.primary, borderRadius: 999, padding: "18px 48px", opacity: p }}>raasta-topaz-rho.vercel.app</div>
        <Body delay={50} size={36}>
          Tap “Try with a sample student” · github.com/kashifkhan-659/Raasta
        </Body>
        <Body delay={64} size={30}>
          GDG on Campus COMSATS Lahore · Problem to Product 2026 · Theme 03: Education &amp; Future of Learning
        </Body>
      </div>
      <Sfx name="Whoosh" src={SFX.whoosh} />
      <Sfx name="Ding" src={SFX.ding} at={34} volume={0.35} />
    </>
  );
};
export const Outro = Interactive.create({ Component: OutroInner, layout: "absolute-fill" });
