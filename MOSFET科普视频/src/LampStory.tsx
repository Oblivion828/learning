import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {LampOpen, StructureEdit, LampTest} from './LampEdit';
import {SweepEdit, DirectionEdit} from './SweepEdit';
import {LifeEdit} from './LifeEdit';
import {ScalingEdit} from './ScalingEdit';
import {BurnedCaptions} from './BurnedCaptions';
import plan from './lamp-story.json';

const fps=30;
const scenes:Record<string,React.ComponentType<{t:number}>> = {
  open:LampOpen, structure:StructureEdit, sweep:SweepEdit, direction:DirectionEdit,
  life:LifeEdit, scaling:ScalingEdit, test:LampTest,
};
let length=0;
const timeline=plan.map(scene=>{
  const start=length;
  const frames=Math.round(scene.duration*fps);
  length+=frames;
  return {...scene,start,frames};
});
export const lampStoryFrames=length;
const captions=timeline.flatMap(s=>s.cues.map(([start,end,text])=>({
  startMs:Math.round(1000*(s.start/fps+Number(start))),
  endMs:Math.round(1000*(s.start/fps+Number(end))),
  text:String(text),
})));
const dissolve=8;
function Shot({id,frames,first}:{id:string;frames:number;first:boolean}) {
  const frame=useCurrentFrame();
  const Scene=scenes[id];
  const mix=first?1:Math.min(1,frame/dissolve);
  return <AbsoluteFill style={{opacity:mix*mix*(3-2*mix),overflow:'hidden'}}><Scene t={Math.min(frames-1,frame)/fps}/></AbsoluteFill>;
}
export function LampStory() {
  return <AbsoluteFill style={{backgroundColor:'#0b1b2b'}}>
    {timeline.map(s=><Sequence key={s.id} name={s.name} from={s.start} durationInFrames={s.frames+dissolve} premountFor={0}>
      <Shot id={s.id} frames={s.frames} first={s.start===0}/>
    </Sequence>)}
    <BurnedCaptions cues={captions}/>
  </AbsoluteFill>;
}
