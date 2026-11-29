import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Calculator, Hood, Hook, Mobile, Outro, Plan, Quiz, Scholarships, Start, Summary, Tests, Title, Trust, Universities } from "./scenes";

// 3600 frames of scenes minus 13 transitions of 15 frames = 3405 frames (1:53.5 at 30 fps).
export const RaastaDemo = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Problem" durationInFrames={210}>
      <Hook name="Problem" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Title" durationInFrames={150}>
      <Title name="Title" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Start where you are" durationInFrames={300}>
      <Start name="Start where you are" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Quiz" durationInFrames={210}>
      <Quiz name="Quiz" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="My plan" durationInFrames={330}>
      <Plan name="My plan" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Calculator" durationInFrames={330}>
      <Calculator name="Calculator" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Trust layer" durationInFrames={270}>
      <Trust name="Trust layer" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Universities" durationInFrames={240}>
      <Universities name="Universities" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Entry tests" durationInFrames={270}>
      <Tests name="Entry tests" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Scholarships" durationInFrames={330}>
      <Scholarships name="Scholarships" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Summary" durationInFrames={240}>
      <Summary name="Summary" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Phones and dark mode" durationInFrames={240}>
      <Mobile name="Phones and dark mode" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Under the hood" durationInFrames={270}>
      <Hood name="Under the hood" />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence name="Call to action" durationInFrames={210}>
      <Outro name="Call to action" />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
