import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, Freeze, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {DiagramFocus, ObservationStrip, ThresholdFocus} from './ObservationCues';
import timing from './timing.json';

const ink = '#eff8ff';
const muted = '#a9bfd1';
const cyan = '#67e6dd';
const amber = '#ffd28a';
const violet = '#d4b2ff';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';
const limits = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {...limits, easing: Easing.inOut(Easing.cubic)});
const startAt = (index: number) => timing.items[index].startFrame;
const grid = {backgroundImage: 'linear-gradient(#48617a1b 1px,transparent 1px),linear-gradient(90deg,#48617a1b 1px,transparent 1px)', backgroundSize:'32px 32px'};

const beats = [
  ['一层绝缘体，怎么打开开关？','只改栅极电压，观察另一条支路','灯亮起来时，哪条路径接通了？'],
  ['把镜头推近芯片','许多电控开关共同工作','芯片 → 开关阵列 → 单个器件'],
  ['认识 MOSFET','金属氧化物半导体场效应晶体管','用电场控制沟道'],
  ['切开一个增强型 NMOS','把器件沿源极和漏极剖开','先认位置，再看电压如何改变表面'],
  ['从 P 型衬底开始','空穴是多数载流子','橙色空心圆代表空穴'],
  ['找到源极和漏极','两边的 N⁺ 区是电子通路的两端','源极 S  ·  漏极 D'],
  ['栅极与硅之间隔着氧化层','薄薄的氧化层把栅极与半导体分隔开','栅极 G  ·  绝缘层'],
  ['隔着绝缘层也能施加电场','电场影响氧化层下方的半导体表面','栅极与源漏通路各自承担不同作用'],
  ['先设定实验条件','源极与衬底接地，漏极保持较小的正电压','接下来只改变栅源电压 VGS'],
  ['栅压为零时，沟道在哪里？','两个 N⁺ 区之间没有明显的电子沟道','观察栅氧化层正下方'],
  ['此时近似关闭','源漏电流很小','实际器件可能有漏电流'],
  ['现在，逐渐提高栅压','栅极上的正电荷产生电场','紫色箭头表示电场方向'],
  ['空穴从表面退开','正电空穴被推离表面','栅下的空穴密度降低'],
  ['固定负离子显露出来','这一带形成耗尽区','灰色负号代表固定受主离子'],
  ['耗尽区还没有形成强导电沟道','固定受主离子留在晶格位置','源漏电流仍然很小'],
  ['继续加栅压，电子开始聚集','电子在氧化层下方越来越密集','观察青色电子和下方的电压指示'],
  ['电子沟道把两端连起来','强反型后，源区与漏区之间形成电子通路','栅极控制的是这层薄薄的表面'],
  ['阈值电压标记了什么？','它是判断进入强反型的重要参考','阈值附近的变化是连续的'],
  ['阈值以下也可能有微弱电流','示意图用平滑曲线画出过渡','电流大小还取决于器件与偏置条件'],
  ['电子从源极移向漏极','这里的漏极电位高于源极','青色粒子沿沟道向右运动'],
  ['传统电流方向相反','用正电荷运动的方向定义电流','橙色箭头指向源极'],
  ['栅压可以调节沟道导电能力','源漏电压较小、其他条件相同','栅压继续增大，沟道通常更易导电'],
  ['用水阀想象这段过程','阀门开得越大，水路就越通畅','观察阀门开度和水流的变化'],
  ['回到真正的器件','真实栅极通过电场改变半导体表面','水阀只用来类比控制作用'],
  ['回到开头的小灯','现在可以追踪电压与电流之间的联系','栅压是输入，源漏电流是响应'],
  ['栅压改变表面，表面形成沟道','有了沟道，源漏电压便可驱动电流','栅压 → 沟道 → 电流'],
  ['MOSFET 如何工作','用电场控制沟道，再用沟道控制电流','增强型 NMOS · 工作原理示意'],
];

function Label({x, y, children, fill = ink, size = 21, anchor = 'middle'}: {
  x: number; y: number; children: ReactNode; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end';
}) {
  return <text x={x} y={y} fill={fill} fontFamily={font} fontSize={size} textAnchor={anchor}>{children}</text>;
}

function Carrier({x, y, kind, opacity = 1, r = 8}: {
  x: number; y: number; kind: 'hole' | 'electron' | 'ion'; opacity?: number; r?: number;
}) {
  const color = kind === 'hole' ? amber : kind === 'electron' ? cyan : '#a5b4c7';
  return <g opacity={opacity}>
    <circle cx={x} cy={y} r={r} fill={kind === 'hole' ? '#142132' : color} stroke={color} strokeWidth={1.7}/>
    <path d={'M'+(x-3)+' '+y+'h6'+(kind === 'hole' ? 'm-3 -3v6' : '')} stroke={kind === 'hole' ? color : '#101e2e'} strokeWidth={1.6} strokeLinecap="round"/>
  </g>;
}

export function Circuit({frame, closing = false, showNote = true}: {frame: number; closing?: boolean; showNote?: boolean}) {
  const t = frame - (closing ? startAt(24) : 0);
  const lit = ease(t, 75, 108);
  return <svg viewBox="0 0 800 405" width="100%" height="100%">
    <defs><radialGradient id="lamp-halo"><stop stopColor="#ffd17c" stopOpacity=".45"/><stop offset="1" stopColor="#ffd17c" stopOpacity="0"/></radialGradient></defs>
    <path d="M246 99H475 M549 99H651V326H246V244 M246 193V99" stroke="#6f91a8" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <path d="M246 99H475 M549 99H651V326H246V244 M246 193V99" stroke={amber} strokeDasharray="8 22" strokeDashoffset={-t*1.5} strokeWidth="3" fill="none" opacity={lit}/>
    <circle cx="512" cy="99" r={67+lit*12} fill="url(#lamp-halo)" opacity={lit}/>
    <circle cx="512" cy="99" r="37" fill={lit > .5 ? '#5c4929' : '#162838'} stroke={lit > .5 ? amber : '#8ca4ba'} strokeWidth="4"/>
    <path d="M491 78L533 120M533 78L491 120" stroke={lit > .5 ? amber : '#8ca4ba'} strokeWidth="3"/>
    <path d="M224 193h44m-34 17h24m-34 17h44m-34 17h24" stroke={ink} strokeWidth="3" strokeLinecap="round"/>
    <Label x={178} y={225} fill={muted} size={18}>电源</Label>
    <rect x="585" y="186" width="132" height="95" rx="18" fill="#132d40" stroke={lit > .5 ? cyan : '#517187'} strokeWidth="2"/>
    <path d="M651 188v27m0 36v30m-31-66v36m-45-18h45" stroke={cyan} strokeWidth="3" fill="none"/>
    <path d={lit > .5 ? 'M651 215v36' : 'M651 215l22 28'} stroke={lit > .5 ? cyan : '#a9bfd1'} strokeWidth="4" strokeLinecap="round"/>
    <path d="M385 232h185" stroke={cyan} strokeDasharray="6 8" strokeDashoffset={-t} strokeWidth="3"/>
    <rect x="289" y="204" width="120" height="56" rx="28" fill="#163c49" stroke="#58c8bd"/>
    <Label x={349} y={240} fill={cyan}>栅压</Label>
    <Label x={650} y={309} fill={muted} size={18}>NMOS</Label>
    <Label x={512} y={47} fill={lit > .5 ? amber : muted} size={19}>{lit > .5 ? '小灯点亮' : '小灯未亮'}</Label>
    {showNote&&<Label x={395} y={377} fill={muted} size={17}>简化演示电路</Label>}
  </svg>;
}

function Chip({frame, index}: {frame: number; index: number}) {
  const zoom = ease(frame, startAt(1), startAt(2) + 60);
  return <svg viewBox="0 0 800 405" width="100%" height="100%">
    <g transform={'translate(400 202) scale('+(0.88+zoom*.49)+') translate(-400 -202)'}>
      <rect x="140" y="60" width="520" height="285" rx="22" fill="#102b39" stroke="#35788d" strokeWidth="2"/>
      {[0,1,2,3,4,5,6,7].map(i => <g key={i} opacity=".78">
        <path d={'M158 '+(86+i*31)+'h120l43 '+(45-i*12)+'h44 M642 '+(86+i*31)+'H522l-43 '+(45-i*12)+'h-44'} fill="none" stroke={i%3===0 ? amber : '#429ca1'} strokeWidth="2"/>
        <circle cx={161+(frame*1.7+i*28)%112} cy={86+i*31} r="3" fill={cyan}/>
      </g>)}
      <rect x="322" y="124" width="156" height="156" rx="14" fill="#102333" stroke={cyan} strokeWidth="2.5"/>
      {Array.from({length:16}, (_,i) => <rect key={i} x={338+i%4*32} y={140+Math.floor(i/4)*32} width="25" height="25" rx="4" fill={i === 10 ? amber : '#31677c'} opacity={i===10 ? 1 : .5+.35*Math.sin(i+frame/16)**2}/>)}
      <rect x="395" y="197" width="39" height="39" rx="8" fill="none" stroke={amber} strokeWidth="2" opacity={.55+.45*Math.sin(frame/19)**2}/>
    </g>
    {index===2 && <><path d="M437 213L555 155H719" stroke={amber} fill="none" strokeWidth="2" strokeDasharray="6 5"/><Label x={710} y={143} fill={amber} size={19} anchor="end">一个晶体管</Label></>}
  </svg>;
}

export function Device({frame, index, viewBox = '0 0 800 405', gateLabel}: {frame: number; index: number; viewBox?: string; gateLabel?: string}) {
  const {fps} = useVideoConfig();
  const raising = index >= 11;
  const flow = index >= 19 && index <= 21;
  const field = ease(frame,startAt(11),startAt(12)+fps);
  const depletion = ease(frame,startAt(12),startAt(13)+fps);
  const inversion = ease(frame,startAt(15),startAt(16)+fps);
  const focus = index === 4 ? 'body' : index === 5 ? 'sd' : index === 6 || index === 7 ? 'gate' : 'channel';
  const separation = index === 3 ? 26*(1-ease(frame,startAt(3),startAt(3)+2.5*fps)) : 0;
  const driftDistance = (frame-startAt(19))*58/fps + Math.max(0,frame-startAt(21))*24/fps;
  const pulse = .52+.2*Math.sin(frame/13);
  return <svg viewBox={viewBox} width="100%" height="100%">
    <defs>
      <linearGradient id="p-body" x2="0" y2="1"><stop stopColor="#283854"/><stop offset="1" stopColor="#182a42"/></linearGradient>
      <marker id="v3-field" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill={violet}/></marker>
      <marker id="v3-current" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill={amber}/></marker>
      <marker id="v3-electron" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill={cyan}/></marker>
    </defs>
    <rect x="75" y="169" width="650" height="190" rx="15" fill="url(#p-body)" stroke={focus==='body' ? amber : '#5b7794'} strokeWidth={focus==='body' ? 4 : 2}/>
    <Label x={flow ? 636 : 400} y={341} fill={muted}>P 型衬底</Label>
    {[104,513].map((x,i) => <g key={x}>
      <rect x={x} y="169" width="183" height="82" rx="7" fill="#224b65" stroke={focus==='sd' ? cyan : '#618ca8'} strokeWidth={focus==='sd'? 4 : 2}/>
      <path d={'M'+(x+91)+' 120v49'} stroke={cyan} strokeWidth="2"/>
      <Label x={x+91} y={102} fill={cyan} size={20}>{i===0?'源极 S':'漏极 D'}</Label>
      <Label x={x+91} y={224} size={20}>{i===0?'N⁺ 源区':'N⁺ 漏区'}</Label>
      {index>=8 && <g>
        <path d={`M${x+91} 135h13`} stroke="#6d9aaf" strokeWidth="1.4"/>
        <rect x={x+116} y="123" width={i===0?46:82} height="24" rx="6" fill="#0c2032" stroke="#50718a"/>
        <Label x={x+116+(i===0?23:41)} y={140} fill={muted} size={15}>{i===0?'接地':'小正电压'}</Label>
      </g>}
    </g>)}
    <g transform={'translate(0 '+(-separation)+')'}>
      <rect x="287" y="88" width="226" height="65" rx="9" fill="#2b4054" stroke={focus==='gate' ? amber : '#688399'} strokeWidth={focus==='gate' ? 3 : 2}/>
      <Label x={400} y={120}>栅极 G</Label>
      <path d="M400 51v37" fill="none" stroke={amber} strokeWidth="3"/>
      <circle cx="400" cy="47" r="5" fill={amber}/>
      <Label x={421} y={54} fill={amber} size={17} anchor="start">{gateLabel ?? (raising ? '提高栅压' : index>=8 ? 'VGS = 0' : '控制端')}</Label>
      {raising && [324,362,400,438,476].map((x,i) => <g key={x} opacity={field*(.73+.22*Math.sin(frame/12+i))}><Label x={x} y={143} fill={amber} size={15}>＋</Label></g>)}
    </g>
    <rect x="287" y={153-separation*.3} width="226" height="16" rx="2" fill="#d1a76e" stroke={focus==='gate' ? '#ffdb99' : '#be925d'}/>
    {index===6 || index===7 ? <><path d="M512 159h47l18-20" fill="none" stroke={amber} strokeWidth="2"/><Label x={580} y={135} fill={amber} size={17} anchor="start">栅氧化层</Label></> : null}
    <rect x="287" y="170" width="226" height={86*depletion} fill="#a789d6" opacity={.18*depletion}/>
    {Array.from({length:9},(_,i) => <Carrier key={'bulk'+i} x={126+i*67+2.5*Math.sin(frame/22+i)} y={281+Math.cos(frame/23+i)*5+(i%2)*14} kind="hole" opacity={flow ? .28 : .75}/>)}
    {[310,345,380,415,450,485].map((x,i) => <Carrier key={x} x={x+Math.sin(frame/23+i)*3} y={185+66*depletion} kind="hole" opacity={1-depletion}/>)}
    {depletion>.01 && [309,345,381,417,453,489].map(x => <Carrier key={x} x={x} y={223} kind="ion" r={6} opacity={depletion*(flow ? .36 : .82)}/>)}
    {raising && !flow && [316,358,400,442,484].map((x,i) => <path key={x} d={'M'+x+' 171v'+(30+11*Math.sin(frame/11+i))} stroke={violet} strokeWidth="2.5" strokeDasharray="5 5" opacity={field*(1-.64*inversion)} markerEnd="url(#v3-field)"/>)}
    {inversion>.01 && <rect x="286" y="170" width="228" height={18+4*inversion} rx="8" fill={cyan} opacity={.25*inversion}/>}
    {!flow && inversion>.01 && Array.from({length:13},(_,i) => <Carrier key={'e'+i} x={295+i*17.2} y={180+Math.sin(frame/17+i)*2} kind="electron" r={6} opacity={Math.max(0,Math.min(1,inversion*2-i/13))}/>)}
    {flow && Array.from({length:12},(_,i) => <Carrier key={'flow'+i} x={128+((driftDistance+i*46)%544)} y={181+Math.sin(i+frame/18)*2} kind="electron" r={6.5}/>)}
    {flow && <>
      <path d="M305 264h190" stroke={cyan} strokeWidth="3" strokeDasharray="12 9" strokeDashoffset={-frame} markerEnd="url(#v3-electron)"/>
      <Label x={400} y={255} fill={cyan} size={15}>电子净运动</Label>
      {index >= 20 && <><path d="M495 301H305" stroke={amber} strokeWidth="3" strokeDasharray="12 9" strokeDashoffset={-frame} markerEnd="url(#v3-current)"/><Label x={400} y={322} fill={amber} size={15}>传统电流</Label></>}
    </>}
    {index>=8 && <g>
      <rect x="217" y="367" width="366" height="27" rx="7" fill="#0c2032"/>
      <Label x={400} y={386} fill={muted} size={16}>S、B 接地  ·  D 接小正电压  ·  栅压为变量</Label>
    </g>}
    {index===9 && <path d="M298 180h203" stroke={amber} strokeDasharray="7 7" fill="none" strokeWidth="2" opacity={pulse}/>}
  </svg>;
}

function Valve({frame}: {frame: number}) {
  const local = frame-startAt(22);
  const open = ease(local, 15, 115);
  return <svg viewBox="0 0 800 405" width="100%" height="100%">
    <path d="M96 233H702" stroke="#39728b" strokeWidth="88" strokeLinecap="round"/>
    <path d="M96 233H702" stroke="#1a4256" strokeWidth="66" strokeLinecap="round"/>
    <path d={'M395 233H'+(395+296*open)} stroke="#308da0" strokeWidth="48" strokeLinecap="round" opacity={open*.9}/>
    {Array.from({length:11},(_,i) => <circle key={i} cx={108+(local*(1.4+open)+i*57)%578} cy={239+Math.sin(i*3)*8} r={6} fill={cyan} opacity={open}/>)}
    <rect x="377" y={136-open*47} width="46" height="136" rx="8" fill="#d0a36b" stroke={amber} strokeWidth="2"/>
    <rect x="345" y={122-open*47} width="110" height="18" rx="9" fill={amber}/>
    <path d="M452 132v-57" stroke={amber} strokeWidth="2" strokeDasharray="5 5"/>
    <Label x={471} y={80} fill={amber} size={18} anchor="start">提高开度</Label>
    <Label x={400} y={337} fill={muted} size={22}>阀门开度影响水流</Label>
    <Label x={400} y={365} fill="#7fabc1" size={16}>控制作用类比</Label>
  </svg>;
}

function Meter({frame, index}: {frame: number; index: number}) {
  const strength = .04 + .30*ease(frame,startAt(11),startAt(14)) + .39*ease(frame,startAt(15),startAt(17)) + .19*ease(frame,startAt(21),startAt(21)+75);
  return <div style={{marginTop:32}}>
    <div style={{display:'flex',justifyContent:'space-between',fontSize:15,color:muted}}>
      <span>栅源电压 V<sub>GS</sub></span><span>{index<=10?'零栅压':index<=14?'弱正栅压':'较高正栅压'}</span>
    </div>
    <div style={{position:'relative',height:8,background:'#314860',borderRadius:10,marginTop:16}}>
      <div style={{width:(strength*100)+'%',height:8,background:'linear-gradient(90deg,#65548d,'+cyan+')',borderRadius:10}}/>
      <div style={{position:'absolute',left:'55%',top:-5,height:18,borderLeft:'1px dashed #f0cc91'}}/>
      <div style={{position:'absolute',left:(strength*100)+'%',top:-3,width:14,height:14,borderRadius:15,background:cyan,boxShadow:'0 0 9px #67e6dd',translate:'-7px 0'}}/>
    </div>
    <div style={{display:'flex',justifyContent:'space-between',color:muted,marginTop:10,fontSize:13}}><span>低</span><span style={{color:amber}}>阈值参考</span><span>高</span></div>
  </div>;
}

function ThresholdCurve({frame,focusIndex,soft}: {frame: number; focusIndex?: number; soft?: boolean}) {
  const progress = ease(frame,startAt(17),startAt(17)+75);
  return <svg viewBox="0 0 270 112" width="100%" style={{marginTop:19}}>
    <path d="M28 8v79h228" fill="none" stroke="#6989a0" strokeWidth="1.5"/>
    <path d="M147 18v69" stroke={amber} strokeDasharray="4 5"/>
    <path d="M30 83c43 0 85-1 113-9 30-8 63-29 105-57" stroke={cyan} strokeWidth="3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress} fill="none"/>
    <Label x={18} y={18} size={13}>Iᴅ</Label><Label x={146} y={104} size={12} fill={amber}>阈值参考</Label><Label x={238} y={104} size={12} fill={muted}>VGS</Label>
    {focusIndex!==undefined && <ThresholdFocus index={focusIndex} soft={soft}/>}
  </svg>;
}

const sceneCuts = new Set([1,3,22,23,24]);

function beatIndex(frame: number) {
  const next = timing.items.findIndex(item => item.startFrame > frame);
  return next===-1 ? beats.length-1 : Math.max(0,next-1);
}

function ScienceScene({observations, softTransitions, transitionText, captionLayout}: {observations: boolean; softTransitions: boolean; transitionText: number; captionLayout: boolean}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const index = beatIndex(frame);
  const [title, detail, note] = beats[index];
  const entrance = .83+.17*ease(frame,startAt(index),startAt(index)+.48*fps);
  const nextStart = timing.items[index+1]?.startFrame;
  const textIn = sceneCuts.has(index)||index===0 ? 1 : .08+.92*ease(frame,startAt(index),startAt(index)+.25*fps);
  const textOut = nextStart===undefined||sceneCuts.has(index+1) ? 1 : 1-.92*ease(frame,nextStart-.18*fps,nextStart);
  const textOpacity = (softTransitions ? textIn*textOut : entrance)*transitionText;
  const section = index<3?'从一个问题开始':index<8?'看见器件内部':index<15?'提高栅压':index<19?'形成沟道':index<22?'电流如何流动':index<24?'水阀类比':'回到开头';
  const diagram = index===0 || index>=24 ? <Circuit frame={frame} closing={index>=24}/> :
    index<3 ? <Chip frame={frame} index={index}/> :
      index===22 ? <Valve frame={frame}/> : <Device frame={frame} index={index===23?21:index}/>;
  return <AbsoluteFill style={{fontFamily:font,color:ink,background:'radial-gradient(ellipse at 30% 48%, #15354a 0%, #0d1e30 48%, #081320 100%)'}}>
    <div style={{position:'absolute',inset:0,...grid}}/>
    <div style={{position:'absolute',left:64,top:37,fontSize:17,fontWeight:700,letterSpacing:2,color:cyan}}>MOSFET 工作原理</div>
    <div style={{position:'absolute',right:64,top:37,fontSize:17,color:muted,opacity:transitionText}}>{section}</div>
    {captionLayout&&<div style={{position:'absolute',left:370,right:370,top:39,textAlign:'center',color:'#8ea9be',fontSize:15}}>增强型 NMOS 示意 · 结构与粒子不按比例</div>}
    <div style={{position:'absolute',left:64,top:78,width:1152,borderTop:'1px solid #37556c'}}>
      {captionLayout&&<div style={{width:(frame/(timing.durationFrames-1)*100)+'%',height:2,background:cyan,opacity:.7}}/>}
    </div>
    <div style={{position:'absolute',left:63,top:103,width:1154,fontSize:index===0?49:44,fontWeight:800,opacity:textOpacity,lineHeight:1.25}}>{title}</div>
    <div style={{position:'absolute',left:64,top:187,width:803,height:407,border:'1px solid #385c75',background:'#091c2c99',borderRadius:18,overflow:'hidden'}}>
      {diagram}
      {observations && <DiagramFocus index={index} soft={softTransitions}/>}
    </div>
    <div style={{position:'absolute',left:912,top:209,width:297,opacity:softTransitions?1:entrance}}>
      <div style={{opacity:softTransitions?textOpacity:1}}>
        <div style={{fontSize:28,fontWeight:700,lineHeight:1.42}}>{detail}</div>
        <div style={{marginTop:26,borderLeft:'3px solid '+amber,paddingLeft:13,fontSize:19,lineHeight:1.55,color:muted}}>{note}</div>
      </div>
      {index>=8 && index<=21 && <Meter frame={frame} index={index}/>}
      {(index===17 || index===18) && <ThresholdCurve frame={frame} focusIndex={observations?index:undefined} soft={softTransitions}/>}
      {index>=19 && index<=21 && <div style={{fontSize:15,color:cyan,marginTop:21}}>● 电子 <span style={{color:amber,marginLeft:14}}>← 传统电流</span></div>}
    </div>
    {observations && <ObservationStrip index={index} soft={softTransitions} transitionText={transitionText} showStrip={!captionLayout}/>}
    {!captionLayout&&<>
      <div style={{position:'absolute',left:64,bottom:observations?41:70,color:'#8ea9be',fontSize:16}}>工作原理示意 · 结构与粒子不按比例</div>
      <div style={{position:'absolute',right:64,bottom:observations?41:70,color:'#8ea9be',fontSize:16}}>增强型 N 沟道</div>
      <div style={{position:'absolute',left:64,right:64,bottom:observations?25:48,height:4,background:'#2d4157',borderRadius:8}}>
        <div style={{width:(frame/(timing.durationFrames-1)*100)+'%',height:4,background:cyan,borderRadius:8}}/>
      </div>
    </>}
  </AbsoluteFill>;
}

export function ScienceComposition({observations = false, softTransitions = false, entryText = 1, captionLayout = false, skipDissolveAt}: {observations?: boolean; softTransitions?: boolean; entryText?: number; captionLayout?: boolean; skipDissolveAt?: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const index = beatIndex(frame);
  const elapsed = frame-startAt(index);
  const blendFrames = Math.round(.45*fps);
  const blend = softTransitions&&index!==skipDissolveAt&&sceneCuts.has(index)&&elapsed>=0&&elapsed<blendFrames;
  const incomingText = blend ? ease(elapsed,.36*blendFrames,blendFrames) : 1;
  return <>
    <ScienceScene observations={observations} softTransitions={softTransitions} transitionText={entryText*incomingText} captionLayout={captionLayout}/>
    {blend&&<AbsoluteFill style={{opacity:1-ease(elapsed,0,blendFrames),pointerEvents:'none'}}>
      <Freeze frame={startAt(index)-1}>
        <ScienceScene observations={observations} softTransitions={softTransitions} transitionText={1-ease(elapsed,0,.56*blendFrames)} captionLayout={captionLayout}/>
      </Freeze>
    </AbsoluteFill>}
  </>;
}
