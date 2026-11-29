import {AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ArtFilm,guidedBodyFrames} from './ArtFilm';
import {CinemaHead} from './CinemaHead';
import {CinemaTail} from './CinemaTail';
import {pulseLabFrames} from './PulseLab';

const bookendFrames = 180;
export const cinemaFrames = pulseLabFrames + 2*bookendFrames;
export const guidedCinemaFrames = guidedBodyFrames + 2*bookendFrames;

function ease(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x*x*(3-2*x);
}

export function CinemaFilm({guided=false}:{guided?:boolean}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bodyFrames=guided?guidedBodyFrames:pulseLabFrames;
  const codaStart=bookendFrames+bodyFrames;
  if (frame >= bookendFrames && frame < codaStart) {
    return <Sequence from={bookendFrames} durationInFrames={bodyFrames}><ArtFilm guided={guided}/></Sequence>;
  }

  const opening = frame < bookendFrames;
  const local = opening ? frame : frame-codaStart;
  const join = opening ? ease((local-169)/10) : 1-ease(local/14);
  const Artwork = opening ? CinemaHead : CinemaTail;
  return <AbsoluteFill style={{background:'#071819', overflow:'hidden'}}>
    <Artwork t={local/fps} plate={staticFile('pulse-cinema/die-macro.png')}/>
    {join>0 && <AbsoluteFill style={{opacity:join}}>
      <Freeze frame={opening ? 0 : bodyFrames-1}><ArtFilm guided={guided}/></Freeze>
    </AbsoluteFill>}
  </AbsoluteFill>;
}
