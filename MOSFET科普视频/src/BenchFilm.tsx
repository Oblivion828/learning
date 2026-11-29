import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {BenchEnding,BenchOpening} from './BenchScope';
import {BenchSilicon} from './BenchSilicon';
import {BenchPair} from './BenchPair';
import {BenchLoop} from './BenchLoop';
import plan from './bench-plan.json';

const footage={opening:BenchOpening,field:BenchSilicon,pair:BenchPair,loop:BenchLoop,ending:BenchEnding};
type Line=[number,number,string];
const cues:Line[]=[];
let length=0;
const timeline=plan.map(({scene,duration,cues:lines})=>{
  const start=length;
  length+=duration;
  for(const [a,b,text] of lines as Line[]) cues.push([start+a,start+b,text]);
  return {start,end:length,View:footage[scene as keyof typeof footage]};
});
export const benchFrames=length*30;
const dissolve=.40;
function ease(x:number){const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);}
export function BenchFilm({continued=false,fromField=false,showCaptions=true}:
  {continued?:boolean;fromField?:boolean;showCaptions?:boolean}){
  const fieldStart=timeline[1].start;
  const t=useCurrentFrame()/useVideoConfig().fps+(fromField?fieldStart:0);
  const line=showCaptions?cues.find(([from,to])=>t>=from && t<to):undefined;
  return <AbsoluteFill style={{background:'#f4efe4'}}>
    {timeline.map(({start,end,View})=>{
      if(t<start || t>=end+dissolve || (fromField && start<fieldStart)) return null;
      return <AbsoluteFill key={start} style={{opacity:start===(fromField?fieldStart:0)?1:ease((t-start)/dissolve)}}>
        <View t={Math.min(t-start,end-start-1/30)} showTitle={!continued} holdWafer={continued}/>
      </AbsoluteFill>;
    })}
    <div style={{position:'absolute',left:0,right:0,top:625,height:79,display:'flex',alignItems:'center',justifyContent:'center',
      fontFamily:'"Microsoft YaHei","DengXian",sans-serif',fontSize:29,color:'#193636',letterSpacing:.35,
      fontWeight:500,lineHeight:1.42,textAlign:'center',whiteSpace:'nowrap'}}>
      {line?.[2]}
    </div>
  </AbsoluteFill>;
}
