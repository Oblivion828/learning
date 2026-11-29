import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ArtOpening, ArtCoda} from './ArtBookends';
import {ArtField} from './ArtField';
import {ArtInvert} from './ArtInvert';
import {ArtRing} from './ArtRing';
import cueList from './pulse-cues.json';
import guidedPlan from './guided-plan.json';
import {GuideOpening} from './GuideOpening';
import {GuidePullup, GuideFeedback} from './GuideBridges';
import type {ComponentType} from 'react';

const scenes = [
  {start: 0, end: 27, View: ArtOpening},
  {start: 27, end: 91, View: ArtField},
  {start: 91, end: 149, View: ArtInvert},
  {start: 149, end: 196, View: ArtRing},
  {start: 196, end: 218, View: ArtCoda},
];
const cues = cueList as [number, number, string][];
const guidedViews:Record<string,ComponentType<{t:number;waferImage?:string;guided?:boolean}>> = {
  opening:GuideOpening,field:ArtField,pullup:GuidePullup,inverter:ArtInvert,
  feedback:GuideFeedback,ring:ArtRing,wafer:ArtCoda,
};
let elapsed=0;
const guidedCues:[number,number,string][]=[];
const guidedScenes=guidedPlan.map(section=>{
  const start=elapsed;
  elapsed+=section.duration;
  for(const [a,b,line] of section.cues as [number,number,string][]) guidedCues.push([start+a,start+b,line]);
  return {start,end:elapsed,View:guidedViews[section.scene]};
});
export const guidedBodyFrames=elapsed*30;
const transition = .46;
const smooth = (v:number) => {
  const x = Math.max(0, Math.min(1, v));
  return x*x*(3-2*x);
};

function Caption({t,script,night}:{t:number;script:typeof cues;night:boolean}) {
  const cue = script.find(([a,b])=>t>=a && t<b);
  const opacity = cue ? .6+.4*smooth((t-cue[0])/.1) : 0;
  return <div style={{
    position:'absolute', left:78, right:78, bottom:22, height:63, borderTop:'1px solid',
    borderColor:night?'rgba(191,222,204,.27)':'rgba(56,75,68,.22)',
    display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none',
  }}>
    <div style={{
      textAlign:'center', whiteSpace:'nowrap', opacity,
      color:night?'#FBFAEF':'#142E33', fontFamily:'"Microsoft YaHei","DengXian",sans-serif',
      fontSize:29, lineHeight:1.35, letterSpacing:.5, fontWeight:500,
    }}>{cue?.[2]}</div>
  </div>;
}

export function ArtFilm({useWaferPhoto=true,guided=false}:{useWaferPhoto?:boolean;guided?:boolean}) {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const timeline=guided?guidedScenes:scenes;
  const last=timeline.length-1;
  const wafer=useWaferPhoto?staticFile('pulse-art/silicon-wafer.png'):undefined;
  return <AbsoluteFill style={{background:'#F6F3E9'}}>
    {timeline.map(({start,end,View},index)=>{
      if(t<start||t>=end+transition) return null;
      const local=t-start;
      const blend=smooth(local/transition);
      const wipe=index>0 && index<last && blend<1;
      const edge=-18+136*blend;
      const mask=wipe?`linear-gradient(99deg,#000 ${edge-9}%,transparent ${edge+9}%)`:undefined;
      return <AbsoluteFill key={start} style={{
        overflow:'hidden', maskImage:mask, WebkitMaskImage:mask,
        opacity:index===last?blend:1,
      }}>
        <View t={Math.min(local,end-start-1/fps)} waferImage={wafer} guided={guided}/>
      </AbsoluteFill>;
    })}
    <Caption t={t} script={guided?guidedCues:cues} night={t<9.9 || t>=timeline[last].start+.17}/>
  </AbsoluteFill>;
}
