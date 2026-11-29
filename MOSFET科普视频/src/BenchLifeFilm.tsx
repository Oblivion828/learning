import {AbsoluteFill,Freeze,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {BenchFilm} from './BenchFilm';
import {BenchEveryday} from './BenchEveryday';
import {LifeHead,LifeTail} from './BenchLifeTitles';
import edit from './bench-life-cues.json';
import type {ComponentType} from 'react';

type Cue=[number,number,string];
function DrawingBench(){return <BenchFilm continued/>;}
const cuts=[
  {View:LifeHead,seconds:edit.head.duration,cues:edit.head.cues,lightText:true},
  {View:DrawingBench,seconds:edit.benchDuration,cues:[],lightText:false},
  {View:BenchEveryday,seconds:edit.life.duration,cues:edit.life.cues,lightText:false},
  {View:LifeTail,seconds:edit.tail.duration,cues:edit.tail.cues,lightText:true},
];
type InputCut={View:ComponentType<{t:number}>;seconds:number;cues:(number|string)[][];lightText:boolean};
const fps=30, blendFrames=15;
export function prepareCuts(shots:InputCut[]){
  let total=0;
  const timeline=shots.map(cut=>{
    const start=total;
    const frames=cut.seconds*fps;
    total+=frames;
    return {...cut,start,frames};
  });
  return {timeline,total};
}
const editTimeline=prepareCuts(cuts);
export const benchLifeFrames=editTimeline.total;

function Shot({View,frames,cues,lightText,first}:{
  View:ComponentType<{t:number}>;frames:number;cues:Cue[];lightText:boolean;first:boolean;
}){
  const frame=useCurrentFrame(), rate=useVideoConfig().fps;
  const t=Math.min(frame,frames-1)/rate;
  const u=Math.min(frame/blendFrames,1);
  const cue=cues.find(([a,b])=>a<=t&&t<b);
  return <AbsoluteFill style={{opacity:first?1:u*u*(3-2*u)}}>
    <Freeze active={frame>=frames} frame={frames-1}><View t={t}/></Freeze>
    {cue && <div style={{position:'absolute',top:625,left:40,right:40,height:79,display:'flex',
      alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',textAlign:'center',fontSize:29,
      fontWeight:500,letterSpacing:.35,fontFamily:'"Microsoft YaHei","DengXian",sans-serif',
      color:lightText?'#fffaf0':'#193636',textShadow:lightText?'0 2px 8px #071717':undefined}}>
      {cue[2]}
    </div>}
  </AbsoluteFill>;
}

export function CutTimeline({timeline}:{timeline:typeof editTimeline.timeline}){
  return <AbsoluteFill style={{background:'#102626'}}>
    {timeline.map(({View,frames,cues,lightText,start},i)=>
      <Sequence key={start} from={start} durationInFrames={frames+(i<timeline.length-1?blendFrames:0)}>
        <Shot View={View} frames={frames} cues={cues as Cue[]} lightText={lightText} first={i===0}/>
      </Sequence>
    )}
  </AbsoluteFill>;
}
export function BenchLifeFilm(){return <CutTimeline timeline={editTimeline.timeline}/>;}
