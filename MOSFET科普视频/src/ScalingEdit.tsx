import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {ReactNode} from 'react';

const navy='#0b1b2b', white='#eef7f8', dim='#a8bdc8', teal='#74e4d8', gold='#ffcf85', violet='#b9a1f9';
const face='"Microsoft YaHei", "Segoe UI", sans-serif';
const limit=(n:number)=>Math.min(1,Math.max(0,n));
function ease(t:number,a:number,b:number) {
  const u=limit((t-a)/(b-a));
  return u*u*(3-2*u);
}
function Words({x,y,size,children,color=white,weight=550,anchor='start'}:
  {x:number;y:number;size:number;children:ReactNode;color?:string;weight?:number;anchor?:'start'|'middle'|'end'}) {
  return <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor}>{children}</text>;
}

// A wide field of transistors resolves into a chip as the camera pulls back.
function ChipCount({t}:{t:number}) {
  const pull=ease(t,.15,4.2), number=ease(t,.12,.8);
  return <g>
    <defs>
      <pattern id="scale-dots" width="9" height="9" patternUnits="userSpaceOnUse">
        <circle cx="4.5" cy="4.5" r="2.1" fill={teal}/>
      </pattern>
      <linearGradient id="scale-die" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#467e87"/><stop offset=".48" stopColor="#162f46"/><stop offset="1" stopColor="#716885"/></linearGradient>
      <clipPath id="scale-chip-side"><rect x="570" y="7" width="708" height="599" rx="14"/></clipPath>
    </defs>
    <g clipPath="url(#scale-chip-side)">
      <g transform={`translate(908 306) scale(${2.5-1.5*pull}) rotate(${-7+7*pull})`}>
        {[-1,1].map(sign=><g key={sign}>{Array.from({length:23},(_,i)=><g key={i} stroke="#bda579" strokeWidth="4"><path d={`M${i*13-143} ${sign*157}v${sign*15} M${sign*157} ${i*13-143}h${sign*15}`}/></g>)}</g>)}
        <rect x="-158" y="-158" width="316" height="316" rx="17" fill="url(#scale-die)" stroke="#8dbebc" strokeWidth="2"/>
        <rect x="-144" y="-144" width="288" height="288" fill={navy} rx="9"/>
        <rect x="-135" y="-135" width="270" height="270" fill="url(#scale-dots)"/>
        <rect x="-135" y={-135+270*ease(t,0,2.2)} width="270" height={270*(1-ease(t,0,2.2))} fill="#122e3d" opacity=".84"/>
      </g>
    </g>
    <Words x={76} y={154} size={22} color={teal}>一颗芯片里</Words>
    <g opacity={number} transform={`translate(0 ${10*(1-number)})`}><Words x={68} y={316} size={133} weight={800}>1140</Words></g>
    <Words x={402} y={311} size={60} color={gold} weight={780}>亿</Words>
    <Words x={77} y={379} size={38}>个晶体管</Words>
    <g opacity={ease(t,1.4,2.25)}><Words x={78} y={463} size={23} color={dim}>Apple M1 Ultra   /   2022 年</Words></g>
  </g>;
}

function ChannelView({t,right}:{t:number;right:boolean}) {
  const shrink=right?ease(t,1.65,5.45):0;
  const len=221-129*shrink, cx=265, l=cx-len/2,r=cx+len/2;
  const influence=right?ease(t,5.7,9.1):0;
  return <g transform={`translate(${right?654:72} 188)`}>
    <rect width="554" height="348" rx="18" fill="#112c3d" stroke={right?'#61848c':'#344e60'}/>
    <Words x={28} y={43} size={24} color={right?gold:dim}>{right?'缩短沟道':'较长沟道'}</Words>
    <rect x="37" y="157" width="478" height="120" rx="8" fill="#233a4e"/>
    <rect x="46" y="157" width={l-46} height="47" rx="3" fill="#346b84"/>
    <rect x={r} y="157" width={504-r} height="47" rx="3" fill="#346b84"/>
    <path d={`M${l} 160H${r}`} stroke={teal} strokeWidth="3" strokeDasharray="6 5"/>
    <rect x={l} y="105" width={len} height="44" rx="4" fill={violet}/>
    <rect x={l} y="150" width={len} height="7" rx="1" fill={gold}/>
    <Words x={cx} y={134} size={18} color={navy} anchor="middle">栅</Words>
    <Words x={85} y={187} size={19} anchor="middle">源</Words><Words x={469} y={187} size={19} anchor="middle">漏</Words>
    <path d={`M${l} 75v14m0-7h${len}m0-7v14`} fill="none" stroke={right?gold:dim} strokeWidth="2.3"/>
    {[0,1,2,3].map(i=><path key={i} d={`M${r+36+i*9} ${207+i*9} Q${r-18-i*20} ${231+i*15},${l+42-i*15} ${177+i*12}`} fill="none" stroke={gold} strokeWidth={3-i*.27} pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,5.8+i*.32,8.0+i*.35)} opacity={influence*(1-.13*i)}/>)}
    <g opacity={right?ease(t,6.7,7.5):ease(t,.5,1.1)}><Words x={277} y={320} anchor="middle" size={22} color={right?gold:dim}>{right?'漏极的影响伸到沟道下方':'栅极控制沟道'}</Words></g>
  </g>;
}
function Shorter({t}:{t:number}) {
  return <g>
    <Words x={74} y={81} size={20} color={teal}>保持相同的栅压与漏压</Words>
    <Words x={70} y={142} size={48} weight={760}>沟道缩短，栅极还管得住吗？</Words>
    <ChannelView t={t} right={false}/><ChannelView t={t} right/>
    <g opacity={ease(t,5.9,6.7)}><Words x={76} y={589} size={18} color={dim}>琥珀色曲线示意漏极电势的影响范围</Words></g>
  </g>;
}
function GateSection({kind,t,x}:{kind:number;t:number;x:number}) {
  const start=[0,3.7,8][kind],p=ease(t,start+.08,start+1.7);
  const active=kind===0?1-ease(t,3.55,3.95):kind===1?ease(t,3.55,3.95)*(1-ease(t,7.85,8.25)):ease(t,7.85,8.25);
  const trace={fill:'none',stroke:violet,strokeWidth:18,strokeLinejoin:'round' as const,pathLength:1,strokeDasharray:'1',strokeDashoffset:1-p};
  return <g transform={`translate(${x} 181)`}>
    <rect width="365" height="349" rx="16" fill="#112b3c" stroke="#355466"/>
    <rect x="1" y="1" width="363" height="347" rx="15" fill="none" stroke={teal} strokeWidth="2" opacity={active}/>
    <Words x={183} y={53} size={28} weight={720} anchor="middle">{['平面 MOSFET','鳍式 FinFET','全环绕栅 GAA'][kind]}</Words>
    <g opacity={.5+.5*p}>
    {kind===0&&<><rect x="67" y="202" width="231" height="46" rx="5" fill="#2d4958"/><rect x="98" y="191" width="168" height="12" rx="3" fill={teal}/><path d="M94 172H269" stroke="#4a4f68" strokeWidth="18"/><path d="M94 172H269" {...trace}/></>}
    {kind===1&&<><path d="M60 250H305" stroke="#416070" strokeWidth="4"/><rect x="142" y="132" width="82" height="117" rx="4" fill={teal}/><path d="M126 248V129q0-12 12-12h90q12 0 12 12v119" stroke="#454d69" fill="none" strokeWidth="18"/><path d="M126 248V129q0-12 12-12h90q12 0 12 12v119" {...trace}/></>}
    {kind===2&&[132,185,238].map((y,i)=><g key={y}>
      <rect x="106" y={y-4} width="154" height="8" rx="4" fill={teal}/>
      <rect x="91" y={y-15} width="184" height="30" rx="15" fill="none" stroke="#454d69" strokeWidth="10"/>
      <rect x="91" y={y-15} width="184" height="30" rx="15" {...trace} strokeWidth="10" strokeDashoffset={1-ease(t,start+.12+i*.18,start+1.7+i*.18)}/>
    </g>)}
    </g>
    <Words x={183} y={304} size={24} color={active>.5?white:dim} anchor="middle">{['从上方控制','从三面控制','围住每层沟道'][kind]}</Words>
  </g>;
}
function Wrap({t}:{t:number}) {
  return <g><Words x={74} y={83} size={20} color={teal}>沿沟道的横截面观察</Words>
    <Words x={70} y={143} size={48} weight={760}>让栅极多围住一点</Words>
    {[72,458,844].map((x,i)=><GateSection key={x} kind={i} t={t} x={x}/>)}
    <circle cx="81" cy="582" r="6" fill={violet}/><Words x={98} y={589} size={20} color={dim}>栅极</Words>
    <circle cx="196" cy="582" r="6" fill={teal}/><Words x={213} y={589} size={20} color={dim}>沟道</Words>
  </g>;
}
function Industry({t}:{t:number}) {
  return <AbsoluteFill style={{background:'#eaf0ed',fontFamily:face,color:navy}}>
    <Img src={staticFile('life-footage/wafer.jpg')} style={{position:'absolute',right:-27,top:40,width:684,height:570,objectFit:'contain',mixBlendMode:'multiply',transform:`scale(${1+.08*ease(t,0,8.7)}) translateX(${13-13*ease(t,0,8)}px)`}}/>
    <div style={{position:'absolute',left:78,top:105,fontSize:23,color:'#286e71',fontWeight:750}}>台积电 · 纳米片晶体管</div>
    <div style={{position:'absolute',left:70,top:133,fontSize:141,fontWeight:820,letterSpacing:-4}}>N2</div>
    <div style={{position:'absolute',left:80,top:349,fontSize:39,fontWeight:720,opacity:ease(t,2.55,3.35)}}>2025 年第四季度</div>
    <div style={{position:'absolute',left:82,top:411,fontSize:29,color:'#245b61',opacity:ease(t,3.05,3.85)}}>进入量产</div>
    <div style={{position:'absolute',left:80,top:563,fontSize:18,color:'#48656a'}}>通用硅晶圆实物 · Inductiveload / 公有领域</div>
  </AbsoluteFill>;
}
export function ScalingEdit({t}:{t:number}) {
  const cuts=[7.3,18.5,32], overlap=.33;
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 57% 47%,#1d3d4a,#0a192b 80%)',fontFamily:face}}>
    <svg width="1280" height="720" viewBox="0 0 1280 720" style={{position:'absolute',inset:0,fontFamily:face}}>
      {t<cuts[0]+overlap&&<g opacity={1-ease(t,cuts[0],cuts[0]+overlap)}><ChipCount t={t}/></g>}
      {t>=cuts[0]&&t<cuts[1]+overlap&&<g opacity={ease(t,cuts[0],cuts[0]+overlap)*(1-ease(t,cuts[1],cuts[1]+overlap))}><Shorter t={t-cuts[0]}/></g>}
      {t>=cuts[1]&&<g opacity={ease(t,cuts[1],cuts[1]+overlap)}><Wrap t={t-cuts[1]}/></g>}
    </svg>
    {t>=cuts[2]&&<AbsoluteFill style={{opacity:ease(t,cuts[2],cuts[2]+.45)}}><Industry t={t-cuts[2]}/></AbsoluteFill>}
  </AbsoluteFill>;
}
