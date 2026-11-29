import { Composition, Folder } from "remotion";
import { RaastaDemo } from "./RaastaDemo";
import { Calculator, Hook, Scholarships, Title } from "./scenes";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="RaastaDemo" component={RaastaDemo} durationInFrames={3405} fps={30} width={1920} height={1080} />
      <Folder name="Scenes">
        <Composition id="Problem" component={Hook} durationInFrames={210} fps={30} width={1920} height={1080} />
        <Composition id="Title" component={Title} durationInFrames={150} fps={30} width={1920} height={1080} />
        <Composition id="Calculator" component={Calculator} durationInFrames={330} fps={30} width={1920} height={1080} />
        <Composition id="Scholarships" component={Scholarships} durationInFrames={330} fps={30} width={1920} height={1080} />
      </Folder>
    </>
  );
};
