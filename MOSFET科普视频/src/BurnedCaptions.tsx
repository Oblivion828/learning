import {useCurrentFrame, useVideoConfig} from 'remotion';
import defaultCues from './captions-with-opening.json';

export function BurnedCaptions({cues = defaultCues}: {cues?: typeof defaultCues}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timeMs = Math.round(frame*1000/fps);
  const cue = cues.find(({startMs,endMs})=>startMs<=timeMs&&timeMs<endMs);
  if(!cue)return null;
  return <div style={{position:'absolute',left:64,right:64,bottom:29,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{
      maxWidth:'100%',padding:'6px 21px',boxSizing:'border-box',
      color:'#f8fbff',background:'rgba(4, 12, 20, .92)',borderRadius:8,
      fontFamily:'"Microsoft YaHei", "Segoe UI", sans-serif',fontSize:32,fontWeight:600,
      lineHeight:1.18,textAlign:'center',whiteSpace:'pre-wrap',
    }}>{cue.text}</div>
  </div>;
}
