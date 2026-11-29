import type {ReactNode} from 'react';
import {AbsoluteFill,Easing,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import {BurnedCaptions} from './BurnedCaptions';
import {Circuit,Device} from './CompositionV3';
import {LifeApplicationsFootage} from './LifeApplicationsFootage';
import plan from './story-plan.json';
import timing from './timing.json';

const fps = timing.fps;
const ink = '#edf7ff';
const dim = '#a7becf';
const cyan = '#73e9db';
const amber = '#ffd08b';
const violet = '#c2a5ff';
const base = '#0b192a';
const fontFamily = '"Microsoft YaHei", "Segoe UI", sans-serif';
const clamp = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const range = (t:number,start:number,end:number) => interpolate(t,[start,end],[0,1],clamp);
const smooth = (t:number,start:number,end:number) =>
  interpolate(t,[start,end],[0,1],{...clamp,easing:Easing.inOut(Easing.cubic)});
const oldBeat = (index:number) => timing.items[index].startFrame;

let timelineEnd = 0;
const timeline = plan.map(scene => {
  const start = timelineEnd;
  timelineEnd += Math.round(scene.duration*fps);
  return {...scene,start,frames:timelineEnd-start};
});
export const storyFrames = timelineEnd;

const cues = timeline.flatMap(scene=>scene.cues.map(([inTime,outTime,line])=>({
  startMs: Math.round(1000*(scene.start/fps+Number(inTime))),
  endMs: Math.round(1000*(scene.start/fps+Number(outTime))),
  text: String(line),
})));

function Stage({tone = '#18394e',children}:{tone?:string;children:ReactNode}) {
  return <AbsoluteFill style={{background:`radial-gradient(ellipse at 52% 49%, ${tone}, ${base} 72%)`,color:ink,fontFamily}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(#7ca1bd0e 1px,transparent 1px),linear-gradient(90deg,#7ca1bd0e 1px,transparent 1px)',backgroundSize:'40px 40px'}}/>
    {children}
  </AbsoluteFill>;
}

function Header({title,section}:{title:string;section?:string}) {
  return <div style={{position:'absolute',left:74,top:56,right:74}}>
    {section&&<div style={{fontSize:17,fontWeight:750,color:cyan,marginBottom:9}}>{section}</div>}
    <div style={{fontSize:47,lineHeight:1.22,fontWeight:800,letterSpacing:.2}}>{title}</div>
  </div>;
}

function Note({children}:{children:ReactNode}) {
  return <div style={{position:'absolute',left:74,bottom:100,color:dim,fontSize:17}}>{children}</div>;
}

function Hook({t}:{t:number}) {
  const question = smooth(t,4.68,5.25);
  const pullBack = smooth(t,3.9,5.75);
  return <Stage tone="#193843">
    <div style={{position:'absolute',left:74,top:137}}>
      <div style={{fontSize:21,fontWeight:750,color:cyan}}>Apple M1 Ultra · 2022 年</div>
      <div style={{fontSize:126,lineHeight:1.18,fontWeight:800,marginTop:16,letterSpacing:-3,color:amber}}>1140<span style={{fontSize:59,marginLeft:13}}>亿</span></div>
      <div style={{fontSize:31,fontWeight:650}}>个晶体管</div>
      <div style={{fontSize:30,fontWeight:750,color:ink,marginTop:32,opacity:question,transform:`translateY(${8*(1-question)}px)`}}>它们靠什么控制？</div>
    </div>
    <svg viewBox="0 0 550 520" style={{position:'absolute',left:648,top:63,width:550,height:520}} fontFamily={fontFamily}>
      <defs>
        <pattern id="transistor-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="2.85" fill={cyan}/>
        </pattern>
      </defs>
      <g transform={`translate(275 242) scale(${1.06-.34*pullBack}) translate(-275 -242)`}>
        <g opacity={pullBack}>
          {Array.from({length:12},(_,i)=>{
            const p = 100+i*31.8;
            return <path key={i} d={`M45 ${p}h39m382 0h39M${p} 15v37m0 381v37`} stroke="#d5b782" strokeWidth="8" strokeLinecap="round"/>;
          })}
          <rect x="81" y="52" width="388" height="381" rx="32" fill="#112a3d" stroke="#608d9a" strokeWidth="3"/>
          <rect x="110" y="79" width="330" height="326" rx="17" fill="#0a1d2b" stroke="#447883"/>
        </g>
        <g transform="translate(125 92)">
          {Array.from({length:30},(_,row)=>{
            const fill=smooth(t,.27+row*.037,1.47+row*.047);
            return <rect key={row} y={row*10} width={10*Math.floor(30*fill)} height="10" fill="url(#transistor-dots)"/>;
          })}
        </g>
      </g>
    </svg>
  </Stage>;
}

function Lamp({t,recap=false}:{t:number;recap?:boolean}) {
  const lampFrame = recap
    ? oldBeat(24)+interpolate(t,[0,5,7,15],[0,68,109,350],clamp)
    : interpolate(t,[0,4.7,6.05,10],[0,75,110,222],clamp);
  return <Stage tone="#24394a">
    <Header title={recap?'回到这盏小灯':'隔着绝缘层，灯怎么亮？'}/>
    <div style={{position:'absolute',left:recap?68:105,right:recap?160:105,top:recap?162:130,bottom:recap?150:126}}>
      <Circuit frame={lampFrame} closing={recap} showNote={!recap}/>
    </div>
    {recap&&<>
      <div style={{position:'absolute',left:0,right:0,top:550,textAlign:'center',color:dim,fontSize:17}}>简化演示电路</div>
      <div style={{position:'absolute',left:0,right:0,top:588,textAlign:'center',color:amber,fontSize:31,fontWeight:800,opacity:smooth(t,8.35,9.0)}}>栅压 → 沟道 → 源漏电流</div>
    </>}
  </Stage>;
}

type DiagramBeat = {title:string;section?:string;frame:number;index:number;viewBox?:string;gateLabel?:string;note?:string;zoom?:number};
function DiagramStage({title,section,frame,index,viewBox,gateLabel,note,zoom=1}:DiagramBeat) {
  return <Stage>
    <Header title={title} section={section}/>
    <div style={{position:'absolute',left:75,right:75,top:151,bottom:107,transform:`scale(${zoom})`,transformOrigin:'50% 58%'}}>
      <Device frame={frame} index={index} viewBox={viewBox} gateLabel={gateLabel}/>
    </div>
    {note&&<Note>{note}</Note>}
  </Stage>;
}

function OxideScale({t}:{t:number}) {
  const zoom = smooth(t,4.0,5.35);
  return <Stage tone="#272944">
    <Header title="栅氧有多薄？"/>
    {[
      {title:'头发丝',detail:'用微米量厚度',at:0},
      {title:'纳米',detail:'1 微米 = 1000 纳米',at:1.2},
      {title:'原子尺度',detail:'1.2 nm ≈ 五个原子层',at:2.7},
    ].map(({title,detail,at},i)=><div key={title} style={{position:'absolute',left:74+i*381,top:134,width:370,height:153,
      border:`1px solid ${i===2?'#9b784c':'#445674'}`,borderRadius:16,background:'#111f34',padding:'18px 20px',
      boxSizing:'border-box',opacity:smooth(t,at,at+.52)}}>
      <div style={{fontSize:24,fontWeight:800,color:i===2?amber:ink}}>{title}</div>
      <svg viewBox="0 0 320 47" width="320" height="47" aria-hidden>
        {i===0&&<path d="M19 32Q157-2 303 19" fill="none" stroke="#daaf80" strokeWidth="12" strokeLinecap="round"/>}
        {i===1&&<><path d="M23 23h273" stroke={cyan} strokeWidth="3"/>
          {Array.from({length:11},(_,j)=><path key={j} d={`M${23+j*27.3} 16v${j%5===0?17:11}`} stroke={cyan} strokeWidth="2"/>)}</>}
        {i===2&&Array.from({length:5},(_,row)=>Array.from({length:11},(_,col)=><circle key={row*11+col}
          cx={58+col*18+(row%2)*8} cy={7+row*8} r="2.8" fill={row%2===0?cyan:amber}/>))}
      </svg>
      <div style={{fontSize:18,color:i===2?amber:dim}}>{detail}</div>
    </div>)}
    <div style={{position:'absolute',left:74,top:333,width:492,height:260}}>
      <Device frame={oldBeat(7)+70} index={7}/>
      <div style={{position:'absolute',left:172,top:99,width:148,height:26,border:`2px solid ${amber}`,borderRadius:5,opacity:zoom}}/>
    </div>
    <svg width="150" height="95" style={{position:'absolute',left:395,top:385,opacity:zoom}}>
      <path d="M0 57h59l60-36h31" fill="none" stroke={amber} strokeWidth="2" strokeDasharray="6 6"/>
    </svg>
    <div style={{position:'absolute',left:545,top:326,width:661,height:253,opacity:zoom,background:'#14223a',
      border:`1px solid ${amber}`,borderRadius:16,padding:'19px 23px',boxSizing:'border-box'}}>
      <div style={{color:amber,fontSize:19,fontWeight:750}}>局部放大 · 英特尔 65 纳米工艺实例</div>
      <svg width="600" height="130" viewBox="0 0 600 130" fontFamily={fontFamily}>
        <rect x="10" y="13" width="272" height="35" rx="5" fill="#31435e"/>
        <rect x="10" y="48" width="272" height="19" fill="#c99e64"/>
        <rect x="10" y="67" width="272" height="44" rx="5" fill="#234963"/>
        <text x="315" y="38" fontSize="18" fill={ink}>栅极</text>
        <text x="315" y="63" fontSize="20" fill={amber}>二氧化硅栅氧层 · 1.2 nm</text>
        <text x="315" y="98" fontSize="18" fill={ink}>硅</text>
      </svg>
      <div style={{fontSize:17,color:dim,opacity:smooth(t,7.5,8.05)}}>氧化层太薄，隧穿漏电会增加。</div>
    </div>
  </Stage>;
}

function WaferBridge({t}:{t:number}) {
  return <AbsoluteFill style={{background:'#fff',fontFamily,color:'#122938'}}>
    <Img src={staticFile('life-footage/wafer.jpg')} style={{position:'absolute',left:610,top:40,width:610,height:617,
      objectFit:'contain',transform:`translateX(${-18*range(t,0,3.8)}px) scale(${1+.09*range(t,0,3.8)})`}}/>
    <div style={{position:'absolute',left:72,top:207}}>
      <div style={{color:'#00796f',fontSize:21,fontWeight:750}}>硅晶圆实物</div>
      <div style={{fontSize:44,fontWeight:800,lineHeight:1.34,marginTop:12}}>剖面里的小开关<br/>成批做在晶圆上</div>
    </div>
    <div style={{position:'absolute',left:72,bottom:104,color:'#3b586b',fontSize:16}}>摄影 Inductiveload · 公有领域</div>
  </AbsoluteFill>;
}

function Lattice({t}:{t:number}) {
  return <Stage tone="#28314b">
    <Header title="受主离子留在晶格里" section="从上方看硅表面"/>
    <svg viewBox="0 0 960 360" width="960" height="360" style={{position:'absolute',left:160,top:200}} fontFamily={fontFamily}>
      <defs><pattern id="lattice" width="70" height="49" patternUnits="userSpaceOnUse">
        <path d="M35 24h70m-70 0v49" stroke="#648aa05e" strokeWidth="1.4"/>
        <circle cx="35" cy="24" r="9" fill="#54949d" stroke="#88c3cb"/>
      </pattern></defs>
      <rect x="54" y="12" width="854" height="294" rx="14" fill="#112a3b"/>
      <rect x="61" y="12" width="840" height="294" fill="url(#lattice)"/>
      {[[245,73],[455,122],[665,220],[385,220]].map(([x,y],i)=><g key={x} opacity={smooth(t,.3+i*.27,.8+i*.27)}>
        <circle cx={x} cy={y} r="15" fill="#c3cbdc" stroke="#081623" strokeWidth="2"/>
        <path d={`M${x-5} ${y}h10`} stroke="#1b293a" strokeWidth="2.5" strokeLinecap="round"/>
      </g>)}
      <text x="480" y="347" textAnchor="middle" fill={dim} fontSize="20">局部俯视示意 · 灰色负号为受主离子</text>
    </svg>
  </Stage>;
}

function Comparison({t}:{t:number}) {
  const after = smooth(t,4.0,5.18);
  return <Stage tone="#183a43">
    <Header title="同一个器件，只改栅压"/>
    <div style={{position:'absolute',left:74,top:153,color:dim,fontSize:19}}>两边的源漏电压相同</div>
    {[false,true].map((on,i)=><div key={String(on)} style={{position:'absolute',left:74+i*584,top:200,width:548,height:360,border:`1px solid ${on?'#459d95':'#466076'}`,borderRadius:18,background:'#0a2030',opacity:on?.35+.65*after:1}}>
      <div style={{position:'absolute',top:18,left:24,fontSize:29,fontWeight:750,color:on?cyan:dim}}>{on?<>V<sub>GS</sub> &gt; V<sub>T</sub></>:<>V<sub>GS</sub> = 0</>}</div>
      <div style={{position:'absolute',left:16,right:16,top:63,bottom:45}}>
        <Device frame={on?oldBeat(16)+112+t*fps:oldBeat(10)+t*fps} index={on?16:10} gateLabel={on?'较高栅压':'零栅压'}/>
      </div>
      <div style={{position:'absolute',bottom:18,left:24,color:on?cyan:dim,fontSize:20,fontWeight:650}}>{on?'形成导电沟道':'未形成电子沟道'}</div>
    </div>)}
  </Stage>;
}

function Curve({t}:{t:number}) {
  const threshold = smooth(t,7.9,8.5);
  const marker = smooth(t,12.1,13.4);
  return <Stage tone="#223049">
    <Header title="电流会突然跳起来吗？"/>
    <svg viewBox="0 0 860 420" style={{position:'absolute',left:201,top:151,width:878,height:416}} fontFamily={fontFamily}>
      <path d="M102 45v305h657" stroke="#91adbf" strokeWidth="2.5" fill="none"/>
      <path d="M102 45l-7 14h14Z M759 350l-14-7v14Z" fill="#91adbf"/>
      <path d="M106 338 C220 338 330 337 417 314 C523 285 631 192 743 79" pathLength={1}
        stroke={cyan} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="1"
        strokeDashoffset={1-smooth(t,2.4,6.75)}/>
      <g opacity={threshold}>
        <path d="M447 79v271" stroke={amber} strokeWidth="2.5" strokeDasharray="9 7"/>
        <text x="447" y="388" textAnchor="middle" fill={amber} fontSize="23">阈值参考 Vₜ</text>
      </g>
      <g opacity={marker}>
        <circle cx="352" cy="327" r="11" stroke={cyan} strokeWidth="2.5" fill="none"/>
        <path d="M345 315l-31-37h-138" stroke={cyan} strokeWidth="1.5" fill="none"/>
        <text x="176" y="261" fill={cyan} fontSize="23">阈值以下也有微弱电流</text>
      </g>
      <text x="105" y="28" fill={ink} fontSize="23">漏极电流 I<tspan baselineShift="sub" fontSize="16">D</tspan></text>
      <text x="754" y="388" textAnchor="end" fill={ink} fontSize="23">栅源电压 V<tspan baselineShift="sub" fontSize="16">GS</tspan></text>
    </svg>
    <Note>示意曲线 · 源漏电压固定</Note>
  </Stage>;
}

function ShortChannel({t}:{t:number}) {
  const mechanism = smooth(t,9.96,10.32);
  return <Stage tone="#26314a">
    <Header title="沟道缩短，关断更难"/>
    <svg viewBox="0 0 1160 412" style={{position:'absolute',left:60,top:144,width:1160,height:412}} fontFamily={fontFamily}>
      {[285,110].map((length,i)=>{
        const left=282-length/2;
        const right=282+length/2;
        return <g key={length} transform={`translate(${i*590} 0)`}>
          <rect x="1" y="19" width="568" height="375" rx="20" fill="#102538" stroke={i?'#6b7894':'#445d76'}/>
          <text x="282" y="76" textAnchor="middle" fontSize="28" fill={ink}>{i?'较短沟道':'较长沟道'}</text>
          <rect x="63" y="177" width="438" height="141" rx="12" fill="#20354b" stroke="#516b86"/>
          <rect x={left} y="120" width={length} height="50" rx="4" fill={violet}/>
          <rect x={left} y="170" width={length} height="7" fill={amber}/>
          <text x="282" y="152" fill="#152236" fontSize="20" textAnchor="middle">栅</text>
          <rect x="73" y="177" width={left-73} height="56" rx="5" fill="#326783"/>
          <rect x={right} y="177" width={491-right} height="56" rx="5" fill="#326783"/>
          <text x="101" y="211" fill={ink} fontSize="19">源</text>
          <text x="445" y="211" fill={ink} fontSize="19">漏</text>
          <path d={`M${left+4} 186H${right-4}`} stroke={cyan} strokeWidth="4" strokeDasharray="7 5"/>
          {i===1&&[0,1,2].map(j=><path key={j}
            d={`M${right+75-j*17} ${233+j*5} C${right+29-j*7} ${241+j*14} ${right-20-j*27} ${226+j*18} ${left+37-j*17} ${197+j*23}`}
            fill="none" stroke={amber} strokeWidth="2.7" opacity={mechanism*(1-.18*j)}
            pathLength={1} strokeDasharray="1" strokeDashoffset={1-smooth(t,10.0+j*.13,10.58+j*.17)}/>)}
          <text x="282" y="366" fill={i?amber:dim} fontSize="23" textAnchor="middle"
            opacity={i?1-smooth(t,9.96,10.18):smooth(t,3.4,4.25)}>{i?'关断漏电更难压低':'栅极对沟道的控制较强'}</text>
          {i===1&&<text x="282" y="366" fill={amber} fontSize="24" textAnchor="middle"
            opacity={smooth(t,10.18,10.48)}>漏极的影响伸到沟道下方</text>}
        </g>;
      })}
    </svg>
    <Note>{t<10?'短沟道效应 · 虚线标示沟道位置':'琥珀色线示意漏极的电势影响'}</Note>
  </Stage>;
}

function Evolution({t}:{t:number}) {
  const active=t<4.3?0:t<8.65?1:2;
  return <Stage tone="#23314e">
    <Header title="让栅极包住更多沟道"/>
    <svg viewBox="0 0 1160 390" style={{position:'absolute',left:60,top:169,width:1160,height:390}} fontFamily={fontFamily}>
      {['平面 MOSFET','鳍式晶体管 FinFET','全环绕栅 GAA'].map((name,i)=><g key={name} transform={`translate(${i*395} 0)`}>
        <rect x="1" y="15" width="368" height="351" rx="20" fill={i===active?'#142d43':'#102538'}
          stroke={i===active?cyan:'#3e5974'} strokeWidth={i===active?2.5:1.3}/>
        <text x="185" y="70" textAnchor="middle" fontSize="28" fill={i===active?ink:dim}>{name}</text>
        {i===0&&<>
          <rect x="83" y="210" width="204" height="74" rx="8" fill="#244257"/>
          <rect x="119" y="149" width="132" height="46" rx="5" fill={violet}/>
          <rect x="119" y="201" width="132" height="12" rx="3" fill={cyan}/>
        </>}
        {i===1&&<>
          <path d="M71 284h229" stroke="#546e84" strokeWidth="4"/>
          <path d="M131 282V160q0-20 20-20h68q20 0 20 20v122" fill="none" stroke={violet} strokeWidth="19"/>
          <path d="M151 284V160h68v124" fill={cyan}/>
        </>}
        {i===2&&[146,201,256].map(y=><g key={y}>
          <rect x="79" y={y-18} width="212" height="36" rx="18" fill={violet}/>
          <rect x="90" y={y-9} width="190" height="18" rx="9" fill="#152338"/>
          <rect x="95" y={y-5} width="180" height="10" rx="5" fill={cyan}/>
        </g>)}
        <text x="185" y="331" textAnchor="middle" fontSize="21" fill={i===active?cyan:dim}>
          {['栅极位于沟道上方','栅极从三面控制沟道','栅极环绕每层沟道'][i]}
        </text>
      </g>)}
      {[383,778].map(x=><path key={x} d={`M${x-8} 185h16m-5-5 5 5-5 5`} fill="none" stroke={amber} strokeWidth="2.5"/>)}
    </svg>
    <Note><span style={{color:cyan}}>●</span> 沟道 <span style={{color:violet,marginLeft:14}}>●</span> 栅极 <span style={{marginLeft:14}}>剖面简图</span></Note>
  </Stage>;
}

const mediaOffsets: Record<string,number> = {charger:0,fan:10.5,ev:21,wafer:33};

function StoryScene({id,frames}:{id:string;frames:number}) {
  const f = useCurrentFrame();
  const t = f/fps;
  const offset = mediaOffsets[id];
  if (offset!==undefined) {
    return <Sequence trimBefore={Math.round(offset*fps)} durationInFrames={frames}>
      <LifeApplicationsFootage useFrames/>
    </Sequence>;
  }
  switch (id) {
    case 'hook': return <Hook t={t}/>;
    case 'lamp': return <Lamp t={t}/>;
    case 'recap': return <Lamp t={t} recap/>;
    case 'name': return <Stage tone="#173542">
      <div style={{position:'absolute',left:74,top:205,zIndex:1}}>
        <div style={{fontSize:98,fontWeight:800,color:cyan}}>MOSFET</div>
        <div style={{fontSize:25,fontWeight:650,marginTop:4}}>金属氧化物半导体场效应晶体管</div>
      </div>
      <div style={{position:'absolute',left:548,top:177,width:670,height:360,opacity:smooth(t,.2,1.4)}}>
        <Device frame={oldBeat(3)+f*.6} index={3}/>
      </div>
    </Stage>;
    case 'device': {
      const index = t<8.2?5:4;
      return <DiagramStage title="一个增强型 N 沟道器件" section="器件剖面" index={index}
        frame={oldBeat(index)+f*.6} zoom={1+.045*smooth(t,5,16)} note="结构与粒子不按比例"/>;
    }
    case 'wafer-bridge': return <WaferBridge t={t}/>;
    case 'oxide': return <DiagramStage title="栅极与硅之间" index={6} frame={oldBeat(6)+f}
      viewBox="143 28 564 255" zoom={.96+.07*smooth(t,0,4.4)}/>;
    case 'scale': return <OxideScale t={t}/>;
    case 'off': return <DiagramStage title="漏极有电压，为什么电流很小？" section="固定源漏偏置"
      frame={oldBeat(9)+f*.6} index={t<7.4?8:9}/>;
    case 'field': return <DiagramStage title="提高栅压，空穴退开" section="观察硅表面"
      frame={interpolate(t,[0,6.9,12],[oldBeat(11),oldBeat(12),oldBeat(13)+26],clamp)} index={t<6.9?11:12}
      zoom={1+.05*smooth(t,2,10)}/>;
    case 'depletion': return t<4.35 ? <Lattice t={t}/> : <DiagramStage title="耗尽区" section="回到器件剖面"
      frame={oldBeat(13)+35+f*.65} index={13} viewBox="83 68 634 270" gateLabel="较小正栅压"/>;
    case 'channel': return <DiagramStage title="电子沟道形成" section="观察硅表面"
      frame={interpolate(t,[0,7.7,14],[oldBeat(15),oldBeat(16),oldBeat(17)-10],clamp)}
      index={t<7.7?15:16} zoom={1+.06*smooth(t,3,12)}/>;
    case 'compare': return <Comparison t={t}/>;
    case 'curve': return <Curve t={t}/>;
    case 'direction': {
      const index = t<8.8?19:t<13.13?20:21;
      const oldFrame = interpolate(t,[0,8.8,13.13,18],[oldBeat(19),oldBeat(20),oldBeat(21),oldBeat(22)-1],clamp);
      return <DiagramStage title="电子与传统电流的方向" index={index} frame={oldFrame}
        gateLabel={index===21?'再提高栅压':'保持导通'} zoom={1.035}/>;
    }
    case 'short': return <ShortChannel t={t}/>;
    case 'evolution': return <Evolution t={t}/>;
    default: throw new Error(`Unknown story scene: ${id}`);
  }
}

const dipScenes = new Set(['lamp','wafer-bridge','oxide','scale','charger','curve','fan','ev','short','wafer','recap']);
const dipCuts = timeline.filter(scene=>dipScenes.has(scene.id)).map(scene=>scene.start);

export function StoryComposition() {
  const frame = useCurrentFrame();
  const distance = Math.min(...dipCuts.map(cut=>Math.abs(cut-frame)));
  const dip = distance<8 ? 1-smooth(distance,0,8) : 0;
  return <AbsoluteFill style={{background:base}}>
    {timeline.map(({id,name,start,frames})=><Sequence key={id} name={name} from={start} durationInFrames={frames}>
      <StoryScene id={id} frames={frames}/>
    </Sequence>)}
    {dip>0&&<AbsoluteFill style={{background:base,opacity:dip}}/>}
    <BurnedCaptions cues={cues}/>
  </AbsoluteFill>;
}
