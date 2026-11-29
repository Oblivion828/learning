import {Composition} from 'remotion';
import {MyComposition} from './Composition';
import {MyComposition as AnimatedComposition} from './CompositionV2';
import {ScienceComposition} from './CompositionV3';
import {OpeningTitle, ScienceWithOpening, openingFrames, applicationsFrames} from './OpeningTitle';
import {StoryComposition, storyFrames} from './StoryComposition';
import {LampStory, lampStoryFrames} from './LampStory';
import {PulseLab, pulseLabFrames} from './PulseLab';
import {ArtFilm} from './ArtFilm';
import {CinemaFilm, cinemaFrames, guidedCinemaFrames} from './CinemaFilm';
import {BenchFilm,benchFrames} from './BenchFilm';
import {BenchLifeFilm,benchLifeFrames} from './BenchLifeFilm';
import {BenchCodaClean,BenchCodaFilm,benchCodaFrames,BenchDiscoveryFilm,benchDiscoveryFrames} from './BenchDiscoveryFilm';
import timing from './timing.json';

export const RemotionRoot = () => <>
  <Composition id="MOSFET" component={MyComposition} durationInFrames={timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Animated" component={AnimatedComposition} durationInFrames={timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Science" component={ScienceComposition} durationInFrames={timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Science-Observations" component={ScienceComposition} defaultProps={{observations:true}} durationInFrames={timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Opening" component={OpeningTitle} durationInFrames={openingFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-With-Opening" component={ScienceWithOpening} durationInFrames={openingFrames+timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Soft-Transitions" component={ScienceWithOpening} defaultProps={{softTransitions:true}} durationInFrames={openingFrames+timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Subtitled" component={ScienceWithOpening} defaultProps={{softTransitions:true,captions:true}} durationInFrames={openingFrames+timing.durationFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Life-Applications" component={ScienceWithOpening} defaultProps={{softTransitions:true,captions:true,applications:true}} durationInFrames={openingFrames+timing.durationFrames+applicationsFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Life-Footage" component={ScienceWithOpening} defaultProps={{softTransitions:true,captions:true,applications:true,liveAction:true}} durationInFrames={openingFrames+timing.durationFrames+applicationsFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Story" component={StoryComposition} durationInFrames={storyFrames} fps={timing.fps} width={1280} height={720}/>
  <Composition id="MOSFET-Lamp-Story" component={LampStory} durationInFrames={lampStoryFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Pulse-Lab" component={PulseLab} durationInFrames={pulseLabFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Pulse-Art" component={ArtFilm} durationInFrames={pulseLabFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Cinema" component={CinemaFilm} durationInFrames={cinemaFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Guided" component={CinemaFilm} defaultProps={{guided:true}} durationInFrames={guidedCinemaFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Bench" component={BenchFilm} durationInFrames={benchFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Bench-Life" component={BenchLifeFilm} durationInFrames={benchLifeFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Bench-Discovery" component={BenchDiscoveryFilm} durationInFrames={benchDiscoveryFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Bench-Coda" component={BenchCodaFilm} durationInFrames={benchCodaFrames} fps={30} width={1280} height={720}/>
  <Composition id="MOSFET-Bench-Coda-Clean" component={BenchCodaClean} durationInFrames={benchCodaFrames} fps={30} width={1280} height={720}/>
</>;
