import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { CarouselStills } from "./Carousel";
import { LandscapePromo } from "./LandscapePromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <CarouselStills />
      <Composition id="Promo" component={LandscapePromo} durationInFrames={1050} fps={30} width={1920} height={1080} />
    </>
  );
};
