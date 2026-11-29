import type {ReactNode} from 'react';

type Beat = {t: number};
const ink = '#eef7f6';
const dim = '#a3b9c4';
const teal = '#78e5d6';
const gold = '#ffd18a';
const violet = '#c0adf6';
const font = '"Microsoft YaHei","Segoe UI",sans-serif';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function smooth(t: number, a: number, b: number) {
  const p = clamp((t-a)/(b-a));
  return p*p*(3-2*p);
}
function rampIntegral(t: number, a: number, b: number) {
  const u=clamp((t-a)/(b-a));
  return (b-a)*(u**3-.5*u**4)+Math.max(0,t-b);
}

function Stage({id, children}: {id:string; children:ReactNode}) {
  return <svg viewBox="0 0 1280 720" width="100%" height="100%" style={{display:'block',fontFamily:font}} fill={ink}>
    <defs>
      <radialGradient id={id+'bg'} cx=".40" cy=".41" r=".94">
        <stop stopColor="#193649"/><stop offset=".52" stopColor="#102535"/><stop offset="1" stopColor="#091825"/>
      </radialGradient>
      <radialGradient id={id+'halo'}>
        <stop stopColor="#ffc15e" stopOpacity=".58"/><stop offset=".34" stopColor="#e8a043" stopOpacity=".24"/>
        <stop offset="1" stopColor="#e8a043" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+'glass'} x1="0" y1="0" x2=".88" y2="1">
        <stop stopColor="#b8edf4" stopOpacity=".28"/><stop offset=".37" stopColor="#bbdce2" stopOpacity=".04"/>
        <stop offset=".83" stopColor="#d4eff0" stopOpacity=".13"/><stop offset="1" stopColor="#8fbac7" stopOpacity=".33"/>
      </linearGradient>
      <linearGradient id={id+'metal'}>
        <stop stopColor="#48656f"/><stop offset=".35" stopColor="#c0d3d4"/><stop offset=".52" stopColor="#77959a"/><stop offset="1" stopColor="#344c56"/>
      </linearGradient>
      <linearGradient id={id+'silicon'} x2="0" y2="1">
        <stop stopColor="#2a4760"/><stop offset="1" stopColor="#172c3f"/>
      </linearGradient>
      <pattern id={id+'grid'} width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M48 0H0V48" stroke="#c7e6e7" opacity=".055" fill="none"/>
      </pattern>
    </defs>
    <rect width="1280" height="720" fill={'url(#'+id+'bg)'}/>
    <rect width="1280" height="720" fill={'url(#'+id+'grid)'}/>
    {children}
  </svg>;
}

function Bulb({id,lit}: {id:string;lit:number}) {
  const glass='M-24 86C-28 61-55 49-62 20C-76-34-43-62 0-62C43-62 76-34 62 20C55 49 28 61 24 86Z';
  return <g transform="translate(337 78)">
    <circle cy="4" r={125+lit*17} fill={'url(#'+id+'halo)'} opacity={lit}/>
    <path d={glass} fill={'url(#'+id+'glass)'} stroke="#a2c4ce" strokeWidth="2.4"/>
    <path d={glass} fill="#ffd08a" fillOpacity={.13*lit} stroke="#ffdd99" opacity={lit} strokeWidth="3"/>
    <path d="M-11 89 -27 19M11 89 27 19" fill="none" stroke="#90a1a4" strokeWidth="3"/>
    <path d="M-27 19l5-7 5 13 5-13 5 13 5-13 5 13 5-13 5 13 5-13 5 7" fill="none" stroke="#778b92" strokeWidth="3.1" strokeLinejoin="round"/>
    <path d="M-27 19l5-7 5 13 5-13 5 13 5-13 5 13 5-13 5 13 5-13 5 7" fill="none" stroke="#fff0b2" strokeWidth="6" strokeLinejoin="round" opacity={lit}/>
    <path d="M-50-6q2-24 23-34" fill="none" stroke="#f2ffff" strokeWidth="5" opacity=".64" strokeLinecap="round"/>
    <path d="M-44-27l3-4" fill="none" stroke="#fff" strokeWidth="4" opacity=".53" strokeLinecap="round"/>
    <path d="M-25 86h50v15q0 8-9 10h-32q-9-2-9-10Z" fill={'url(#'+id+'metal)'}/>
    {[90,96,102].map(y=><path key={y} d={'M-25 '+(y+3)+'l50-5'} stroke="#2d4b55" strokeWidth="2.7"/>)}
    <rect x="-9" y="110" width="18" height="5" rx="2.5" fill="#b6c0b2"/>
  </g>;
}

// The adjustable lamp supply and gate driver share the same return. The gap at G
// remains visible whether the channel is conducting or depleted.
function Circuit({id,gate,power,elapsed,test=false}: {
  id:string;gate:number;power:number;elapsed:number;test?:boolean;
}) {
  const lit=gate*power;
  const wires='M96 223V141H268V176H311 M337 192V200H539V234H506V258 M506 322V333H539V378H96V291';
  return <g>
    <path d={wires} fill="none" stroke="#6f8e9a" strokeWidth="4" strokeLinejoin="round"/>
    <path d={wires} fill="none" stroke={gold} strokeWidth="3.2" strokeDasharray="7 22"
      strokeDashoffset={-elapsed*56} opacity={lit} strokeLinecap="round"/>
    <Bulb id={id} lit={lit}/>
    <g fill="none" strokeWidth="3">
      <circle cx="96" cy="257" r="34" fill="#152d3b" stroke={test?gold:'#91aebb'}/>
      <path d="M96 233v12m-6-6h12m-12 36h12" stroke="#e9f1ed"/>
    </g>
    <text x="110" y="328" fontSize="18" fill={dim}>{test?'可调支路电源':'灯支路电源'}</text>
    <g fill="none" stroke={teal} strokeWidth="3" strokeLinejoin="round">
      <path d="M354 292H483M483 258v64"/>
      <path d="M289 318v60" stroke="#728d9b"/>
      <path d="M506 258v17m0 8v13m0 9v17" stroke="#9cb6be"/>
      <path d="M506 258v64" opacity={gate} strokeWidth="5"/>
    </g>
    <rect x="224" y="265" width="130" height="53" rx="9" fill="#14323e" stroke="#5faea8" strokeWidth="1.5"/>
    <text x="289" y="298" textAnchor="middle" fontSize="20" fontWeight="650" fill={teal}>{test?'独立栅压':'栅压控制'}</text>
    <text x="469" y="250" textAnchor="middle" fontSize="17" fill={teal}>G</text>
    <text x="552" y="238" fontSize="17" fill={dim}>D</text><text x="552" y="339" fontSize="17" fill={dim}>S</text>
    <circle cx="289" cy="378" r="4" fill="#a0b9c0"/>
    <path d="M289 378v13m-12 0h24m-19 5h14m-10 5h6" stroke="#839da9" fill="none" strokeWidth="2"/>
  </g>;
}

function Title({top,main}: {top:string;main:string}) {
  return <g>
    <text x="71" y="62" fontSize="20" fill={teal} fontWeight="700">{top}</text>
    <text x="70" y="122" fontSize="49" fontWeight="780" letterSpacing="-1.5">{main}</text>
  </g>;
}

function CrossSection({id,t,names,holes,channel=0,distance=0,ions=false}: {
  id:string;t:number;names:number;holes:number;channel?:number;distance?:number;ions?:boolean;
}) {
  return <g>
    <rect x="14" y="147" width="570" height="135" rx="11" fill={'url(#'+id+'silicon)'} stroke="#7896a6" strokeWidth="1.8"/>
    {[32,393].map((x,i)=><g key={x}>
      <path d={'M'+x+' 147h174v43q0 14-15 14H'+(x+15)+'q-15 0-15-14Z'} fill="#30617a" stroke="#6ca0b4" strokeWidth="1.5"/>
      <path d={'M'+(x+86)+' 107v40'} stroke="#80a1ab" strokeWidth="2"/>
      <g opacity={names}>
        <text x={x+86} y="94" textAnchor="middle" fill={teal} fontSize="21">{i?'漏极 D':'源极 S'}</text>
        <text x={x+86} y="184" textAnchor="middle" fontSize="21">N⁺</text>
      </g>
    </g>)}
    <path d="M300 43v40" stroke={violet} strokeWidth="3"/><circle cx="300" cy="43" r="4.4" fill={violet}/>
    <rect x="205" y="84" width="189" height="53" rx="5" fill="#575077" stroke={violet} strokeWidth="1.7"/>
    <text x="300" y="117" textAnchor="middle" fontSize="23" fontWeight="700">栅极 G</text>
    <rect x="205" y="137.5" width="189" height="9.5" fill={gold}/>
    {holes>0&&<g opacity={holes}>
      {Array.from({length:12},(_,i)=>{
        const x=60+(i*.381966%1)*476+2.7*Math.sin(t*1.15+i);
        const y=224+(i%3)*12+2.3*Math.cos(t*.91+i);
        return <g key={i} transform={'translate('+x+' '+y+')'} stroke={gold} fill="none" strokeWidth="1.35"><circle r="5.5"/><path d="M-2.7 0h5.4m-2.7-2.7v5.4"/></g>;
      })}
      <text x="300" y="273" textAnchor="middle" fill={dim} fontSize="18">P 型衬底</text>
    </g>}
    {ions&&[230,263,299,334,368].map(x=><g key={x}><circle cx={x} cy="184" r="4.5" fill="#8594a4"/><path d={'M'+(x-2.5)+' 184h5'} stroke="#263848" strokeWidth="1.4"/></g>)}
    {channel>0&&<g opacity={channel}>
      <rect x="204" y="148" width="190" height="13" rx="4" fill="#3c8c91"/>
      {Array.from({length:12},(_,i)=><circle key={i} cx={207+((i*15.1+distance)%182)} cy={154+Math.sin(t*2+i)*1.4} r="3.6" fill={teal}/>)}
    </g>}
  </g>;
}

function Rail({x,y,w,value,label,state,color}: {x:number;y:number;w:number;value:number;label:string;state:string;color:string}) {
  return <g transform={'translate('+x+' '+y+')'}>
    <text fontSize="23" fontWeight="650">{label}</text><text x={w} textAnchor="end" fontSize="22" fontWeight="700" fill={color}>{state}</text>
    <path d={'M0 27h'+w} stroke="#425d6c" strokeWidth="5" strokeLinecap="round"/>
    <path d={'M0 27h'+(w*value)} stroke={color} strokeWidth="5" strokeLinecap="round"/>
    {[0,.25,.5,.75,1].map(v=><path key={v} d={'M'+v*w+' 37v5'} stroke="#6d8996" strokeWidth="1.4"/>)}
    <circle cx={w*value} cy="27" r="9" fill={color} stroke="#16303e" strokeWidth="2"/>
  </g>;
}

export function LampOpen({t}:Beat) {
  const gate=smooth(t,1.8,3.55);
  const close=smooth(t,4.05,5.65);
  const trace=smooth(t,4.3,6.25);
  const emerge=smooth(t,.22,1.85);
  const zoom=1.02+.81*(1-emerge);
  const id='lamp-intro-';
  return <Stage id={id}>
    <defs>
      <radialGradient id="opening-lens" gradientUnits="userSpaceOnUse" cx="409" cy="306" r={235+620*emerge}>
        <stop offset=".47" stopColor="#fff"/><stop offset="1" stopColor="#000"/>
      </radialGradient>
      <mask id="opening-focus" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720">
        <rect width="1280" height="720" fill="url(#opening-lens)"/>
      </mask>
    </defs>
    <Title top="MOSFET" main="只调栅压"/>
    <g mask={emerge<1?'url(#opening-focus)':undefined}>
      <g transform={`translate(${409-337*zoom} ${234+75*(1-emerge)-78*zoom}) scale(${zoom})`}>
        <Circuit id={id} gate={gate} power={1} elapsed={rampIntegral(t,1.8,3.55)}/>
      </g>
    </g>
    <text x="360" y="598" textAnchor="middle" fontSize="17" fill={dim} opacity={emerge}>简化演示电路</text>
    <g opacity={1-close}>
      <text x="744" y="280" fontWeight="760" fontSize="64" fill={gate>.64?gold:ink}>{gate>.64?'灯亮了。':'灯还没亮。'}</text>
      <Rail x={747} y={393} w={410} value={gate*.84} label="栅源电压" state={gate>.75?'高':'低'} color={teal}/>
    </g>
    <g opacity={close}>
      <path d="M620 432H650Q661 432 670 420L704 376H732" stroke={gold} fill="none" strokeWidth="2" strokeDasharray="6 6"/>
      <circle cx="592" cy="449" r={22+4*trace} fill="none" stroke={gold} strokeWidth="2"/>
      <text x="732" y="228" fontSize="36" fontWeight="750">{t<7.9?'沿栅极看进去':'隔着绝缘层，灯怎么亮？'}</text>
      <g transform="translate(712 246) scale(.81)">
        <CrossSection id={id} t={t} names={0} holes={0}/>
        <path d="M395 142h40l20-20" stroke={gold} strokeWidth="2" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}/>
        <text x="458" y="120" fill={gold} fontSize="22" opacity={trace}>绝缘层</text>
        <text x="300" y="240" textAnchor="middle" fill={dim} fontSize="23">硅</text>
      </g>
    </g>
  </Stage>;
}

export function StructureEdit({t}:Beat) {
  const id='lamp-structure-';
  const enter=smooth(t,0,2.5);
  const macro=smooth(t,16,18.2);
  const atm=smooth(t,20.9,22.25);
  const x=712-548*enter-115*macro;
  const y=246-112*enter+36*macro;
  const s=.81+.78*enter-.61*macro;
  const holes=smooth(t,10.8,12);
  return <Stage id={id}>
    <Title top="增强型 N 沟道器件" main={t<16?'一个平面 MOSFET':'放大栅氧化层'}/>
    <g transform={'translate('+x+' '+y+') scale('+s+')'}>
      <CrossSection id={id} t={t} names={smooth(t,4.8,5.8)} holes={holes}/>
      <g opacity={(1-smooth(t,4.2,5.1))*enter}>
        <path d="M311 43h44" stroke={violet} strokeWidth="2"/><text x="365" y="50" fill={violet} fontSize="18">连接电路的 G 端</text>
      </g>
      <g opacity={smooth(t,5.45,6.35)*(1-smooth(t,10,10.9))}>
        <path d="M42 211h152m210 0h151" stroke={teal} strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-smooth(t,5.45,7.6)}/>
      </g>
      <g opacity={holes*(1-macro)}>
        <path d="M466 248h39l17-16" fill="none" stroke={gold} strokeWidth="1.5"/>
        <text x="526" y="230" fill={gold} fontSize="16">空穴</text>
      </g>
      <rect x="196" y="130" width="206" height="25" rx="5" fill="none" stroke={gold} strokeWidth="2.2" opacity={macro}/>
    </g>
    <g opacity={macro}>
      <path d="M447 310h61l48-41h113" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="6 7"/>
      <text x="680" y="221" fontSize="24" fill={gold} fontWeight="650">栅氧局部放大</text>
      <rect x="679" y="245" width="528" height="64" rx="5" fill="#4e486b" stroke="#9a88b6"/>
      <text x="705" y="287" fontSize="23" fill={ink}>栅极</text>
      <rect x="679" y="310" width="528" height="80" fill="#795d38" stroke={gold}/>
      <text x="705" y="356" fontSize="24" fill="#fff2d6" opacity={1-atm}>二氧化硅</text>
      <g opacity={atm}>{Array.from({length:5},(_,r)=>Array.from({length:24},(_,i)=>
        <circle key={r*24+i} cx={693+i*18+(r%2)*7} cy={319+r*15} r="3.8" fill={r%2?'#ffe4a8':'#ecd3a7'}/>))}
        <path d="M1147 315h14m-7 0v70m-7 0h14" fill="none" stroke="#fff1c5" strokeWidth="2"/>
      </g>
      <rect x="679" y="392" width="528" height="60" rx="6" fill="#28455c" stroke="#617c90"/>
      <text x="705" y="430" fontSize="23" fill={ink}>硅</text>
      <g opacity={atm}>
        <text x="679" y="518" fill={gold} fontSize="46" fontWeight="750">1.2 nm</text>
        <text x="875" y="516" fontSize="27" fill={ink}>约五个原子层</text>
        <text x="680" y="559" fill={dim} fontSize="20">英特尔 65 nm 工艺 · 二氧化硅栅介质实例</text>
      </g>
    </g>
    <text x="72" y="604" fontSize="17" fill={dim}>平面剖面示意</text>
  </Stage>;
}

export function LampTest({t}:Beat) {
  const id='lamp-test-';
  const power=1-smooth(t,8,9.7)+smooth(t,15.5,17.45);
  const timeOn=t-rampIntegral(t,8,9.7)+rampIntegral(t,15.5,17.45);
  const reveal=smooth(t,4,5)*(1-smooth(t,7.7,8.3));
  const resolved=smooth(t,9.45,10.3);
  const restored=smooth(t,17.5,18.5);
  return <Stage id={id}>
    <Title top="回到小灯" main={t<9.7?'有了沟道，灯就一定亮吗？':t<16?'沟道还在，灯却灭了':'再给灯支路供电'}/>
    <g transform="translate(55 145) scale(1.02)"><Circuit id={id} gate={1} power={power} elapsed={timeOn} test/></g>
    <text x="350" y="592" textAnchor="middle" fontSize="17" fill={dim}>栅极和灯支路分别供电</text>
    <g transform="translate(650 138) scale(.93)">
      <CrossSection id={id} t={t} names={1} holes={.5} ions channel={1} distance={timeOn*38}/>
      <rect x="204" y="148" width="190" height="13" rx="4" fill="none" stroke={teal} strokeWidth="1.8" opacity={.55+.45*(1-power)}/>
      <rect x="206" y="303" width="26" height="6" rx="3" fill={teal}/>
      <text x="242" y="313" fill={teal} fontSize="19">电子沟道</text>
    </g>
    <Rail x={680} y={458} w={474} value={power} label="灯支路电源" state={power<.02?'0 V':power>.98?'已供电':'调节中'} color={gold}/>
    <g opacity={reveal}>
      <text x="680" y="558" fontSize="24" fill={ink}>调到零，先猜结果。</text>
    </g>
    <g opacity={resolved}>
      <circle cx="690" cy="552" r="6" fill={restored>.5?gold:teal}/>
      <text x="709" y="560" fontSize="24" fill={restored>.5?gold:teal}>{t<15.5?'净电流为零':t<17.5?'净电流恢复':'沟道导通，支路有电流'}</text>
    </g>
  </Stage>;
}
