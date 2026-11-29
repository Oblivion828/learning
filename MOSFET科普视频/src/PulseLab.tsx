import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FieldLab} from './FieldLab';
import {InvertLab} from './InvertLab';
import {RingLab} from './RingLab';
import {PulseOpening, WaferCoda} from './PulseBookends';
import rawCues from './pulse-cues.json';

const cues = rawCues as [number, number, string][];
const scenes = [
  {start: 0, duration: 27, View: PulseOpening},
  {start: 27, duration: 64, View: FieldLab},
  {start: 91, duration: 58, View: InvertLab},
  {start: 149, duration: 47, View: RingLab},
  {start: 196, duration: 22, View: WaferCoda},
];
export const pulseLabFrames = 218 * 30;
const dissolve = 0.32;

export function PulseLab() {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const cue=cues.find(([start,end])=>t>=start && t<end);
  return <AbsoluteFill style={{background:'#FBF7ED'}}>
    {scenes.map(({start,duration,View})=>{
      const local=t-start;
      if(local<0||local>=duration+dissolve) return null;
      const opacity=start===0 ? 1 : Math.min(1,local/dissolve);
      return <AbsoluteFill key={start} style={{opacity,overflow:'hidden'}}><View t={Math.min(local,duration-1/fps)}/></AbsoluteFill>;
    })}
    {cue&&<div style={{
      position:'absolute', left:26, right:26, bottom:24, display:'flex', justifyContent:'center',
      fontFamily:'"Microsoft YaHei","Noto Sans CJK SC",sans-serif', textAlign:'center',
    }}><div style={{
      background:'#13262C', color:'#FFFFFF', padding:'10px 24px 11px', borderRadius:9,
      fontSize:28, letterSpacing:0.2, lineHeight:1.36, fontWeight:500, whiteSpace:'nowrap',
    }}>{cue[2]}</div></div>}
  </AbsoluteFill>;
}
