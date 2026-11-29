import {AbsoluteFill, Easing, Freeze, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ScienceComposition} from './CompositionV3';
import {BurnedCaptions} from './BurnedCaptions';
import {EverydayApplications, applicationSeconds} from './EverydayApplications';
import {LifeApplicationsFootage} from './LifeApplicationsFootage';
import applicationsCues from './captions-with-applications.json';
import timing from './timing.json';

export const openingFrames = 4 * timing.fps;
const recapIndex = 24;
const recapAt = timing.items[recapIndex].startFrame;
const applicationsStart = openingFrames + recapAt;
export const applicationsFrames = applicationSeconds * timing.fps;
const applicationsEnd = applicationsStart + applicationsFrames;
const cyan = '#67e6dd';
const amber = '#ffd28a';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';

function animate(frame: number, start: number, end: number) {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
}

export function OpeningTitle({transitionText = 1}: {transitionText?: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const trace = animate(frame, .06*fps, 1.28*fps);
  const headline = animate(frame, .20*fps, .97*fps);
  const question = animate(frame, .67*fps, 1.42*fps);
  const lamp = animate(frame, 1.07*fps, 1.52*fps);
  return <AbsoluteFill style={{fontFamily:font,color:'#eff8ff',
    background:'radial-gradient(ellipse at 68% 53%, #19384b 0%, #0d1e30 49%, #081320 100%)'}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(#48617a20 1px,transparent 1px),linear-gradient(90deg,#48617a20 1px,transparent 1px)',backgroundSize:'32px 32px'}}/>
    <div style={{position:'absolute',left:68,right:68,top:78,borderTop:'1px solid #35566a'}}/>
    <div style={{position:'absolute',left:90,top:176,opacity:headline*transitionText,translate:'0 '+(17*(1-headline))+'px'}}>
      <div style={{fontSize:19,fontWeight:700,color:cyan,letterSpacing:3}}>半导体器件</div>
      <div style={{fontSize:113,fontWeight:800,letterSpacing:-3,lineHeight:1.13,marginTop:12}}>MOSFET</div>
      <div style={{width:72*headline,height:4,borderRadius:4,background:amber,marginTop:21}}/>
      <div style={{fontSize:36,fontWeight:700,marginTop:28,opacity:question,translate:'0 '+(9*(1-question))+'px'}}>一个电压，怎样控制电流？</div>
    </div>
    <svg width="485" height="398" viewBox="0 0 485 398" style={{position:'absolute',left:710,top:148}}>
      <defs>
        <radialGradient id="opening-lamp-glow">
          <stop stopColor={amber} stopOpacity=".34"/>
          <stop offset="1" stopColor={amber} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect x="24" y="40" width="437" height="322" rx="30" fill="#0c2435" stroke="#3e6479" strokeWidth="2" opacity={headline}/>
      <path d="M55 170h93l43-46h166l33 33h43 M55 266h81l49 48h160l34-34h54"
        fill="none" stroke="#457b8f" strokeWidth="2.5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}/>
      <path d="M55 170h93l43-46h166l33 33h43 M55 266h81l49 48h160l34-34h54"
        fill="none" stroke={cyan} strokeWidth="3" strokeLinecap="round" strokeDasharray="8 26" strokeDashoffset={-frame*.9} opacity={lamp*.68}/>
      <path d="M81 216h105 M300 216h104" fill="none" stroke={lamp>.5?amber:'#526d81'} strokeWidth="3" opacity={headline}/>
      <circle cx="242" cy="216" r="112" fill="url(#opening-lamp-glow)" opacity={lamp}/>
      <circle cx="242" cy="216" r="56" fill={lamp>.5?'#453c2a':'#172e41'} stroke={lamp>.5?amber:'#81a2b5'}
        strokeWidth="3" opacity={headline}/>
      <path d="M213 187l58 58m0-58-58 58" fill="none" stroke={lamp>.5?amber:'#81a2b5'} strokeWidth="3.5" strokeLinecap="round" opacity={headline}/>
      <circle cx="81" cy="216" r="4" fill={cyan} opacity={headline}/>
      <circle cx="404" cy="216" r="4" fill={amber} opacity={lamp}/>
    </svg>
  </AbsoluteFill>;
}

export function ScienceWithOpening({softTransitions = false, captions = false, applications = false, liveAction = false}: {softTransitions?: boolean; captions?: boolean; applications?: boolean; liveAction?: boolean}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const elapsed = frame-openingFrames;
  const blendFrames = Math.round(.55*fps);
  const entryText = softTransitions ? animate(elapsed, .36*blendFrames, blendFrames) : 1;
  const joinFrames = Math.round(.26*fps);
  const nearJoin = Math.min(Math.abs(frame-applicationsStart), Math.abs(frame-applicationsEnd));
  const joinFade = 1 - interpolate(nearJoin,[0,joinFrames],[0,1],{
    easing:Easing.inOut(Easing.quad),extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  return <>
    <Sequence name="片头" durationInFrames={openingFrames}>
      <OpeningTitle/>
    </Sequence>
    <Sequence name={applications?'原理讲解':'正文'} from={openingFrames} durationInFrames={applications?recapAt:timing.durationFrames}>
      <ScienceComposition observations softTransitions={softTransitions} entryText={entryText} captionLayout={captions}/>
    </Sequence>
    {applications&&<>
      <Sequence name="生活应用" from={applicationsStart} durationInFrames={applicationsFrames}>
        {liveAction ? <LifeApplicationsFootage/> : <EverydayApplications/>}
      </Sequence>
      <Sequence name="结尾回顾" from={applicationsEnd} trimBefore={recapAt} durationInFrames={timing.durationFrames-recapAt}>
        <ScienceComposition observations softTransitions={softTransitions} captionLayout={captions}
          entryText={animate(frame-applicationsEnd, .36*blendFrames, blendFrames)} skipDissolveAt={recapIndex}/>
      </Sequence>
      {softTransitions&&nearJoin<joinFrames&&
        <AbsoluteFill style={{opacity:joinFade,background:'#0b1c2c',pointerEvents:'none'}}/>}
    </>}
    {softTransitions&&elapsed>=0&&elapsed<blendFrames&&
      <AbsoluteFill style={{opacity:1-interpolate(elapsed,[0,blendFrames],[0,1],{easing:Easing.inOut(Easing.cubic)}),pointerEvents:'none'}}>
        <Freeze frame={openingFrames-1}><OpeningTitle transitionText={1-animate(elapsed,0,.56*blendFrames)}/></Freeze>
      </AbsoluteFill>}
    {captions&&<BurnedCaptions cues={applications?applicationsCues:undefined}/>}
  </>;
}
