import React from 'react';

const ink = '#182C35', paper = '#FBF7ED', orange = '#CF5936', blue = '#1769AE';
const mint = '#A8F0BB', dark = '#142D30', pale = '#AEC8BE';
const font = '"Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const clip = (v: number) => Math.max(0, Math.min(1, v));
const fade = (t: number, start: number, end: number) => {
  const u = clip((t - start) / (end - start));
  return u * u * (3 - 2 * u);
};
const BG = ({children}: {children: React.ReactNode}) => (
  <svg viewBox="0 0 1280 720" style={{width:'100%', height:'100%', display:'block', fontFamily:font}}>{children}</svg>
);
const Txt = ({x,y,size,children,color=ink,weight=500,anchor='start'}: {
  x:number; y:number; size:number; children:React.ReactNode; color?:string; weight?:number; anchor?:'start'|'middle'|'end';
}) => <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor}>{children}</text>;

// A schematic trace with finite edge times, moving in a stationary scope graticule.
const trace = (width:number, y:number, amplitude:number, phase:number, period:number) => {
  const points: string[] = [];
  for (let x=0; x<=width; x+=3) {
    const p=((x+phase)%period+period)%period/period;
    const level = p<0.06 ? fade(p,0,0.06) : p<0.48 ? 1 : p<0.55 ? 1-fade(p,0.48,0.55) : 0;
    points.push((x===0?'M':'L')+x.toFixed(1)+','+(y-amplitude*level).toFixed(1));
  }
  return points.join(' ');
};

function DotGrid({x,y,w,h}:{x:number;y:number;w:number;h:number}){
  return <g stroke="#45625E" strokeWidth={1}><defs><pattern id="pulse-grid" width="46" height="42" patternUnits="userSpaceOnUse"><path d="M 46 0 L 0 0 0 42" fill="none"/><circle cx="23" cy="21" r="1" fill="#668079" stroke="none"/></pattern></defs>
    <rect x={x} y={y} width={w} height={h} rx={8} fill="url(#pulse-grid)" stroke="#6A8278"/></g>;
}

function Scope({t}:{t:number}){
  const reveal = fade(t,4.5,6.35);
  const motion = Math.min(t,10.5) * 43;
  const d = trace(866,434,92,motion,179);
  return <g>
    <rect width="1280" height="720" fill={dark}/>
    <Txt x={76} y={86} size={24} color={pale}>MOSFET / 电路观察室</Txt>
    <Txt x={74} y={169} size={49} weight={700} color="#F7F1DE">只接直流电，输出会怎样？</Txt>
    <DotGrid x={260} y={211} w={934} h={306}/>
    <Txt x={80} y={300} size={25} color="#E9C679" weight={700}>电源</Txt>
    <Txt x={80} y={420} size={25} color={mint} weight={700}>输出 A</Txt>
    <path d="M 287 291 H 1160" fill="none" stroke="#EDCA80" strokeWidth={5}/>
    <g opacity={1-reveal}><path d="M 287 416 H 1160" fill="none" stroke="#819C91" strokeWidth={2} strokeDasharray="7 11"/><rect x="675" y="379" width="104" height="72" rx="35" fill={dark}/><Txt x={727} y={433} size={58} weight={800} anchor="middle" color={mint}>?</Txt></g>
    <g transform="translate(287 0)"><svg width={866*reveal} height={490} overflow="hidden"><path d={d} fill="none" stroke={mint} strokeWidth={13} opacity={0.09}/><path d={d} fill="none" stroke={mint} strokeWidth={4.8} strokeLinejoin="round"/></svg></g>
    <Txt x={1187} y={555} size={18} anchor="end" color={pale}>电压随时间变化 · 示意慢放</Txt>
  </g>;
}

function ChipTile({x,y,index,t}:{x:number;y:number;index:number;t:number}){
  const f=fade(t,10.3+index*0.18,11.1+index*0.18);
  const isP=index%2===0;
  const pair=Math.floor(index/2);
  const select=fade(t,13.8+pair*.9,14.4+pair*.9);
  return <g opacity={f} transform={`translate(${x} ${y+20*(1-f)})`}>
    <rect x="-54" y="-44" width="108" height="88" rx="44" fill={isP?'#F8E5DA':'#DEEAF1'} stroke={isP?orange:blue} strokeWidth={3+select}/>
    <Txt x={0} y={15} size={42} weight={750} color={isP?orange:blue} anchor="middle">{isP?'P':'N'}</Txt>
    {isP&&<rect x="-65" y="-55" width="130" height="244" rx="47" fill="none" stroke="#9E8D71" strokeWidth="2.6" pathLength="1" strokeDasharray="1" strokeDashoffset={1-select}/>}
  </g>;
}

function RuleSheet({t}:{t:number}){
  const dive=fade(t,18,20.6);
  const w=120+178*fade(t,21,24.8);
  return <g>
    <rect width="1280" height="720" fill={paper}/>
    <path d="M 83 93 H 160" stroke={orange} strokeWidth="5"/>
    <Txt x={181} y={100} size={21} color="#626E67">一场芯片里的接力</Txt>
    <g opacity={1-dive}>
      <Txt x={78} y={234} size={74} weight={800}>六只晶体管</Txt>
      <Txt x={77} y={331} size={74} weight={800}>怎样自己打拍子？</Txt>
      <Txt x={82} y={413} size={25} color="#546667">金属–氧化物–半导体场效应晶体管</Txt>
      <Txt x={78} y={491} size={60} weight={750} color={orange}>MOSFET</Txt>
      {[0,1,2,3,4,5].map(i=><ChipTile key={i} x={760+151*Math.floor(i/2)} y={248+134*(i%2)} index={i} t={t}/>)}
      <g opacity={fade(t,14,16)}><path d="M 713 462 H 1108" stroke="#8D9893" strokeWidth="2"/><Txt x={909} y={507} size={23} anchor="middle">三对互补器件</Txt></g>
    </g>
    <g opacity={dive}>
      <Txt x={81} y={211} size={54} weight={750}>先拆开一只 N 型管。</Txt>
      <g transform="translate(830 356)">
        <circle r="173" fill="#EDF0E3"/><circle r="172" fill="none" stroke="#BAC5B4" strokeWidth="2"/>
        <path d="M -187 65 H -100 V 36 M 187 65 H 100 V 36" fill="none" stroke={blue} strokeWidth="8"/>
        <rect x="-134" y="20" width="268" height="80" rx="4" fill="#D1DDCA"/>
        <rect x="-132" y="20" width="48" height="36" rx="5" fill={blue}/><rect x="84" y="20" width="48" height="36" rx="5" fill={blue}/>
        <path d="M -84 17 H 84" stroke="#DFAF53" strokeWidth="7"/><path d="M -84 5 H 84 M 0 5 V -80" stroke={ink} strokeWidth="9" fill="none"/>
        <circle cy="-80" r="8" fill={orange}/>
      </g>
      <path d={`M 84 383 h ${w} l 45 -43 h 74`} stroke="#A1763D" strokeWidth="3" fill="none"/>
      <Txt x={82} y={432} size={29} color="#755529" weight={650}>栅极能隔空控制什么？</Txt>
    </g>
  </g>;
}

export function PulseOpening({t}:{t:number}){
  const lift=fade(t,9.35,10.35);
  return <BG><Scope t={t}/>{lift>0&&<g opacity={lift} transform={`translate(0 ${(1-lift)*24})`}><RuleSheet t={t}/></g>}</BG>;
}

// The layout below is an original circuit reconstruction of the Georgia Tech
// five-stage wafer test, not a picture of the mask or an experimental trace.
function Wafer({t}:{t:number}){
  const sel=fade(t,1,4.4);
  return <g>
    <defs>
      <linearGradient id="pulse-wafer" x1="0" y1="0" x2="1" y2="0.8" gradientUnits="objectBoundingBox"><stop stopColor="#8A857A"/><stop offset=".23" stopColor="#C3CDAC"/><stop offset=".49" stopColor="#76979B"/><stop offset=".7" stopColor="#C3A791"/><stop offset="1" stopColor="#57777D"/></linearGradient>
      <pattern id="die-tiling" width="41" height="34" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="37" height="30" rx="1" fill="none" stroke="#233F48" strokeWidth="1.5"/><path d="M 6 6 h 21 v 5 h -7 v 13 M 8 18 h 7 v 7" fill="none" stroke="#2F5152" strokeWidth="2" opacity=".65"/></pattern>
      <clipPath id="wafer-cut"><path d="M 230 60 a 189 189 0 1 1 -26 376 l -8 -8 l -9 5 A 189 189 0 0 1 230 60Z"/></clipPath>
    </defs>
    <g transform="rotate(-12 230 249)"><g clipPath="url(#wafer-cut)"><rect x="34" y="55" width="390" height="390" fill="url(#pulse-wafer)"/><rect x="34" y="55" width="390" height="390" fill="url(#die-tiling)"/><rect x="206" y="205" width="36" height="30" fill="#F4D76E" opacity={.3+.65*sel}/></g></g>
    <circle cx="219" cy="221" r={28+10*sel} stroke="#F6D782" fill="none" strokeWidth="3" opacity={sel}/>
  </g>;
}
const Gate=({x,y,n,active=false}:{x:number;y:number;n:string;active?:boolean})=><g transform={`translate(${x} ${y})`}>
  <path d="M -22 -23 L 20 0 L -22 23 Z" fill={active?'#F4D389':'#26494A'} stroke={active?'#FFE2A3':mint} strokeWidth="3"/>
  <circle cx={27} r={6} fill={dark} stroke={active?'#FFE2A3':mint} strokeWidth={3}/>
  <Txt x={-5} y={-39} size={21} color={pale} anchor="middle">{n}</Txt></g>;

export function WaferCoda({t}:{t:number}){
  const zoom=fade(t,3.8,6);
  const buffer=fade(t,6.8,8);
  const outro=fade(t,17.25,18.2);
  return <BG>
    <rect width="1280" height="720" fill={dark}/>
    <g opacity={1-outro}>
      <Txt x={75} y={85} size={23} color={pale}>真实案例 / 佐治亚理工学院 ECE4452 教学晶圆</Txt>
      <Txt x={73} y={166} size={48} color="#F6F2DC" weight={750}>{t<7?'把这个办法搬到晶圆上。':'哪一级算进一圈？'}</Txt>
      <g transform={`translate(${70-210*zoom} 150) scale(${.87-.23*zoom})`} opacity={1-.8*zoom}><Wafer t={t}/></g>
      <g transform={`translate(${470-245*zoom} 0) scale(${.83+.18*zoom})`}>
        <path d="M 13 408 H 503 V 507 H 13 Z" stroke="#8EB7A8" fill="none" strokeWidth="4" strokeLinejoin="round"/>
        {[0,1,2,3,4].map((a)=><Gate key={a} x={70+95*a} y={408} n={String(a+1)} active={Math.floor(Math.max(0,t-1)*1.3)%5===a}/>)}
        <circle cx={503} cy={408} r={6} fill={mint}/>
        <g opacity={buffer}><path d="M 503 408 H 701" stroke="#D4AC68" strokeWidth="4"/><Gate x={603} y={408} n="6"/><circle cx={701} cy={408} r={6} fill="#F7D587"/><Txt x={638} y={486} size={24} color="#EFCD8A" anchor="middle">输出缓冲</Txt></g>
        <Txt x={258} y={559} anchor="middle" size={25} color={mint}>环内五级</Txt>
      </g>
      <g opacity={fade(t,12.0,13.1)}>
        <rect x="249" y="176" width="710" height="74" rx="35" fill="#234644"/>
        <Txt x={604} y={225} anchor="middle" size={32} weight={700} color="#F5DF9F">五级环的周期 ÷ 10 ≈ 单级平均延迟</Txt>
      </g>
      <Txt x={1183} y={606} size={17} anchor="end" color={pale}>测试电路按实验讲义重绘 · 晶圆为示意</Txt>
    </g>
    {outro>0&&<g opacity={outro}>
      <Txt x={640} y={164} size={22} color={pale} anchor="middle">回到开头的输出 A</Txt>
      <g transform="translate(271 0)"><path d={trace(738,327,80,t*34,183)} fill="none" stroke={mint} strokeWidth="6" strokeLinejoin="round"/></g>
      <Txt x={640} y={448} size={51} color="#F8F1DB" weight={750} anchor="middle">你看见的节拍，</Txt>
      <Txt x={640} y={524} size={51} color="#F8F1DB" weight={750} anchor="middle">量的是每一级的传播延迟。</Txt>
    </g>}
  </BG>;
}
