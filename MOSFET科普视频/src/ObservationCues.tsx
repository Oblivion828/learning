import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import timing from './timing.json';

const aqua = '#67e6dd';
const amber = '#ffd28a';
const purple = '#d4b2ff';
const quiet = '#a9bfd1';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';

type Box = readonly [x: number, y: number, width: number, height: number];
const boxes = {
  lamp: [461, 49, 102, 100],
  drive: [281, 196, 137, 70],
  switch: [575, 180, 150, 111],
  battery: [211, 181, 70, 76],
  board: [129, 50, 542, 305],
  chip: [310, 112, 181, 180],
  cell: [394, 196, 43, 41],
  gateLead: [389, 32, 22, 58],
  gate: [279, 80, 242, 75],
  oxide: [280, 146, 240, 29],
  body: [71, 254, 658, 109],
  source: [97, 164, 197, 93],
  drain: [507, 164, 197, 93],
  sourcePin: [164, 90, 64, 81],
  drainPin: [570, 90, 68, 81],
  surface: [281, 168, 238, 32],
  field: [302, 167, 197, 51],
  holes: [287, 173, 226, 85],
  ions: [295, 208, 212, 31],
  electrons: [114, 169, 572, 27],
  electronArrow: [296, 244, 207, 31],
  currentArrow: [296, 289, 207, 38],
  valve: [343, 65, 112, 210],
  water: [430, 198, 257, 69],
} as const satisfies Record<string, Box>;

type Target = keyof typeof boxes;
type Detail = 'layers' | 'oxide' | 'field' | 'channel' | 'direction' | 'sequence';
type Cue = readonly [label: string, target?: Target, detail?: Detail];

const groups: readonly (readonly Cue[])[] = [
  [['先看小灯', 'lamp'], ['我们改变的是栅压', 'drive'], ['小灯亮起，源漏通路接通了', 'switch']],
  [['从芯片表面看进去', 'board'], ['找到密集的开关阵列', 'chip'], ['把视线移到其中一个开关', 'cell']],
  [['每一小格代表一个晶体管', 'chip'], ['挑一个来观察', 'cell'], ['下一步看它的剖面', 'cell', 'layers']],
  [['先认出上方的栅极', 'gate'], ['对照中间那层氧化物', 'oxide', 'layers'], ['底部是半导体衬底', 'body']],
  [['底部整块区域都是 P 型衬底', 'body'], ['橙色空心圆代表空穴', 'holes'], ['靠近栅极的表面也有空穴', 'surface']],
  [['左侧 N⁺ 区接源极', 'source'], ['右侧 N⁺ 区接漏极', 'drain'], ['中间这一段是接下来要观察的位置', 'surface']],
  [['上方是控制用的栅极', 'gate'], ['下面的薄层是栅氧化层', 'oxide', 'oxide'], ['半导体表面就在薄层下方', 'surface']],
  [['电压加在栅极与源极之间', 'gateLead'], ['绝缘层把栅极与硅隔开', 'oxide', 'oxide'], ['电场可以改变下方的载流子分布', 'surface']],
  [['源极接地', 'sourcePin'], ['漏极保持较小的正电压', 'drainPin'], ['此后只改变栅源电压', 'gateLead']],
  [['先把栅源电压设为零', 'gateLead'], ['从左边的源区往中间看', 'source'], ['栅下还没有明显的电子沟道', 'surface']],
  [['漏极已经带正电压', 'drainPin'], ['源漏之间仍缺少易导电的通路', 'surface'], ['关断时源漏电流仍可能很小但非零', 'drain']],
  [['在栅极上加正电压', 'gateLead'], ['正电荷聚集在栅极一侧', 'gate'], ['紫色箭头画出栅下电场方向', 'field', 'field']],
  [['先看橙色的空穴', 'holes'], ['沿紫色箭头看空穴向下退开', 'field', 'field'], ['氧化层下方的空穴变少', 'surface']],
  [['空穴退开后，灰色负号显露', 'ions'], ['这些负电荷是固定受主离子', 'ions', 'field'], ['它们所在的浅层区域称为耗尽区', 'holes']],
  [['再看灰色负号的位置', 'ions'], ['固定离子留在晶格位置', 'ions', 'field'], ['源漏之间还没有强导电沟道', 'surface']],
  [['继续提高栅压', 'gateLead'], ['青色电子在表面逐渐聚集', 'surface', 'channel'], ['电子聚集在氧化层下方', 'surface']],
  [['先找青色电子层的左端', 'source'], ['沿着薄薄的电子层向右看', 'surface', 'channel'], ['这一层把源区和漏区连起来', 'drain']],
  [['右侧虚线标出阈值参考'], ['在剖面上找已经形成的沟道', 'surface'], ['再看右侧电流曲线如何上升']],
  [['先看曲线左端的微小电流'], ['再看经过虚线时曲线的变化'], ['栅压越过阈值时，电流连续变化', 'surface']],
  [['电子从左侧源区出发', 'source'], ['沿表面沟道向右移动', 'electrons', 'direction'], ['电子向右进入漏区', 'drain']],
  [['青色箭头指向电子净运动的方向', 'electronArrow'], ['橙色箭头标出传统电流方向', 'currentArrow', 'direction'], ['两种箭头刚好相反', 'electronArrow']],
  [['比较时保持源漏电压较小且不变', 'drainPin'], ['提高栅压，观察青色电子通路', 'surface', 'channel'], ['较高栅压通常让沟道更易导电', 'electrons']],
  [['先看控制水路的阀门', 'valve'], ['阀门开度渐渐变大', 'valve'], ['阀门下游的水流增大', 'water']],
  [['回到真实器件的栅极', 'gate'], ['栅极与表面之间隔着绝缘层', 'oxide', 'oxide'], ['真正的通路是栅下电子沟道', 'surface']],
  [['回到小灯电路的控制端', 'drive'], ['栅压改变源漏通路的导电能力', 'switch'], ['主回路有电流时，小灯点亮', 'lamp']],
  [['第一步，给栅极加电压', 'drive'], ['第二步，栅下形成电子沟道', 'switch', 'sequence'], ['第三步，源漏电压驱动电流', 'lamp']],
  [['栅压是控制量', 'drive'], ['沟道导电能力随栅压变化', 'switch', 'sequence'], ['灯是主回路状态的可见结果', 'lamp']],
];

function useCue(index: number) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = index===0 ? 0 : timing.items[index].startFrame;
  const end = timing.items[index+1]?.startFrame ?? timing.durationFrames;
  const cues = groups[index];
  const length = (end-start)/cues.length;
  const slot = Math.min(cues.length-1,Math.floor(Math.max(0,frame-start)/length));
  const elapsed = (frame-start-slot*length)/fps;
  const progress = interpolate(elapsed,[0,.52],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic),
  });
  const remaining = length/fps-elapsed;
  const fadeOut = interpolate(remaining,[0,.18],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return {cue:cues[slot], elapsed, frame, progress, fadeOut, slot, count:cues.length, fraction:elapsed*fps/length};
}

const accentFor = (target: Target | undefined) => {
  if(target==='field'||target==='ions')return purple;
  if(target==='lamp'||target==='oxide'||target==='currentArrow'||target==='valve')return amber;
  return aqua;
};

function targetBox(target: Target, frame: number): Box {
  const [x,y,w,h] = boxes[target];
  if(target!=='board'&&target!=='chip'&&target!=='cell')return [x,y,w,h];
  const zoom = interpolate(frame,[timing.items[1].startFrame,timing.items[2].startFrame+60],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic),
  });
  const scale = .88+zoom*.49;
  const left = Math.max(9,400+(x-400)*scale);
  const top = Math.max(9,202+(y-202)*scale);
  const right = Math.min(791,400+(x+w-400)*scale);
  const bottom = Math.min(396,202+(y+h-202)*scale);
  return [left,top,right-left,bottom-top];
}

export function DiagramFocus({index,soft = false}: {index: number; soft?: boolean}) {
  const {cue,frame,elapsed,progress,fadeOut} = useCue(index);
  const target = cue[1];
  if(!target)return null;
  const [x,y,w,h] = targetBox(target,frame);
  const color = accentFor(target);
  const leg = Math.min(w,h,30)*.45;
  const right = x+w;
  const bottom = y+h;
  const corners = [
    'M'+x+' '+(y+leg)+'V'+y+'h'+leg,
    'M'+(right-leg)+' '+y+'h'+leg+'v'+leg,
    'M'+right+' '+(bottom-leg)+'v'+leg+'h-'+leg,
    'M'+(x+leg)+' '+bottom+'h-'+leg+'v-'+leg,
  ].join(' ');
  const settle = 1-.30*interpolate(elapsed,[.5,1.6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const line = target==='gateLead' ? 'M400 47v40' : target==='sourcePin' ? 'M195 140v27' :
    target==='drainPin' ? 'M604 140v27' : target==='drive' ? 'M408 232h165' : undefined;
  return <svg viewBox="0 0 800 405" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none',opacity:soft?fadeOut:1}}>
    <path d={corners} pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress}
      opacity={progress*settle} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round"/>
    {line && <path d={line} fill="none" stroke={color} strokeWidth="2" pathLength="1"
      strokeDasharray="1" strokeDashoffset={1-progress} opacity={progress*settle*.85}/>}
  </svg>;
}

export function ThresholdFocus({index,soft = false}: {index: number; soft?: boolean}) {
  const {cue,progress,fadeOut,slot} = useCue(index);
  if(cue[1])return null;
  const threshold = index===17 ? slot===0 : slot===1;
  const [x,y] = threshold ? [147,73] : index===18 ? [68,83] : [207,42];
  const color = threshold ? amber : aqua;
  return <g opacity={progress*(soft?fadeOut:1)}>
    <circle cx={x} cy={y} r={7+3*(1-progress)} stroke={color} strokeWidth="1.5" fill="none"/>
    <circle cx={x} cy={y} r="2.8" fill={color}/>
    {threshold && <path d="M147 26v41" stroke={color} strokeWidth="2" strokeDasharray="3 5"/>}
  </g>;
}

function DetailGraphic({kind,progress}: {kind: Detail; progress: number}) {
  const path = {pathLength:1,strokeDasharray:1,strokeDashoffset:1-progress,fill:'none',strokeWidth:2.5,strokeLinecap:'round' as const};
  const isCrossSection = kind==='layers'||kind==='oxide'||kind==='field'||kind==='channel';
  return <svg width="100%" height="57" viewBox="0 0 290 57" style={{display:'block'}}>
    {isCrossSection && <>
      <rect x="48" y="31" width="194" height="18" rx="4" fill="#314863"/>
      <rect x="95" y="6" width="100" height="17" rx="4" fill="#536a83"/>
      <rect x="95" y="24" width={100*progress} height="7" rx="2" fill={amber}/>
      {kind==='field'&&[120,145,170].map(x=><path key={x} d={'M'+x+' 16v26m-4-4 4 4 4-4'} stroke={purple} {...path}/>)}
      {kind==='channel'&&[105,121,137,153,169,185].map((x,i)=><circle key={x} cx={x} cy="36" r="3.6" fill={aqua} opacity={Math.max(0,Math.min(1,progress*2-i/6))}/>)}
      {kind==='oxide'&&<path d="M195 27h36l10-12h22" stroke={amber} {...path}/>}
    </>}
    {kind==='direction' && <>
      <path d="M42 16h204m-10-7 10 7-10 7" stroke={aqua} {...path}/>
      <path d="M246 42H42m10-7-10 7 10 7" stroke={amber} {...path}/>
    </>}
    {kind==='sequence' && <>
      <path d="M39 29h208" stroke={aqua} {...path}/>
      {[41,145,249].map((x,i)=><circle key={x} cx={x} cy="29" r="7" fill={i===2?amber:aqua} opacity={Math.max(.25,Math.min(1,progress*2-i*.43))}/>)}
    </>}
  </svg>;
}

const detailLabels: Record<Detail,string> = {
  layers:'局部剖面',oxide:'栅氧化层的位置',field:'栅下电场示意',
  channel:'表面电子沟道',direction:'电子运动与传统电流方向',sequence:'栅压 → 沟道 → 电流',
};

export function ObservationStrip({index,soft = false,transitionText = 1,showStrip = true}: {index: number; soft?: boolean; transitionText?: number; showStrip?: boolean}) {
  const {cue,progress,fadeOut,slot,count,fraction} = useCue(index);
  const color = accentFor(cue[1]);
  const detail = cue[2];
  const textOpacity = (soft ? Math.min(1,progress*1.5)*fadeOut : .7+.3*progress)*transitionText;
  return <>
    {showStrip&&<div style={{position:'absolute',top:604,left:64,width:803,height:40,display:'flex',alignItems:'center',gap:12,
      padding:'0 13px',boxSizing:'border-box',background:'#10273a',border:'1px solid #35536b',borderRadius:8}}>
      <div style={{fontSize:14,whiteSpace:'nowrap',color,fontWeight:700}}>看这里</div>
      <div style={{fontSize:17,color:'#ecf7ff',flex:1,opacity:textOpacity,translate:'0 '+(4*(1-progress))+'px'}}>{cue[0]}</div>
      <div style={{display:'flex',gap:5}}>
        {Array.from({length:count},(_,i)=><div key={i} style={{width:15,height:3,background:'#3a5368',borderRadius:3,overflow:'hidden'}}>
          <div style={{background:color,height:3,width:(i<slot?100:i===slot?Math.max(4,Math.min(100,fraction*100)):0)+'%'}}/>
        </div>)}
      </div>
    </div>}
    {detail && <div style={{position:'absolute',top:535,left:912,width:297,height:101,boxSizing:'border-box',
      border:'1px solid #35536b',borderRadius:10,padding:'9px 11px',background:'#10273a',
      opacity:progress*(soft?fadeOut:1)*transitionText,translate:'0 '+(8*(1-progress))+'px',fontFamily:font}}>
      <div style={{fontSize:14,color:quiet}}>{detailLabels[detail]}</div>
      <DetailGraphic kind={detail} progress={progress}/>
    </div>}
  </>;
}
