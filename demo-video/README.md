# Raasta demo video (Remotion)

A ~1:54 walkthrough of Raasta for the hackathon judges, built with [Remotion](https://remotion.dev) from real screenshots of the live app (sample student, made-up marks) plus motion graphics. All numbers come from the app's data and calculator fixtures.

```bash
npm i
npm run dev                                   # Remotion Studio preview
npx remotion render RaastaDemo out/raasta-demo.mp4
```

- Scenes: `src/scenes.tsx` · timeline and transitions: `src/RaastaDemo.tsx` · shared parts: `src/ui.tsx`
- Sound effects: Remotion's hosted SFX (`src/theme.ts`), so rendering needs an internet connection.
- Screenshots in `public/shots/` were captured from https://raasta-topaz-rho.vercel.app with headless Chrome. Logos and campus photos are the same credited files the app uses.
