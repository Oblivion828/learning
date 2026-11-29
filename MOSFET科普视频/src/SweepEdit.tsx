import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';

const ink = '#eff8f9';
const secondary = '#acbfcc';
const blue = '#75e9db';
const gold = '#ffcc82';
const purple = '#c4a7f3';
const threshold = .62;
const font = '"Microsoft YaHei","Segoe UI",sans-serif';

function ease(value: number, start: number, end: number) {
  const u = Math.max(0, Math.min(1, (value-start)/(end-start)));
  return u*u*(3-2*u);
}

function biasAt(t: number) {
  return .19*ease(t,4.4,10)+.27*ease(t,10,17.5)+.21*ease(t,17,25)
    +.13*ease(t,25,30.5)+.2*ease(t,31,35.8);
}

// A normalized illustrative transfer curve. At small positive drain bias the
// weak-inversion tail connects smoothly to the near-linear strong-inversion branch.
function drainCurrent(gate: number) {
  const slope = 13;
  const soft = (v: number) => Math.log1p(Math.exp(slope*(v-threshold)));
  return soft(gate)/soft(1);
}

function Frame({children}: {children: ReactNode}) {
  return <AbsoluteFill style={{background:'#091927'}}>
    <svg width="1280" height="720" viewBox="0 0 1280 720" fontFamily={font} fill={ink}>
      <defs>
        <radialGradient id="sweep-paper" cx="40%" cy="42%" r="85%">
          <stop stopColor="#183d48"/><stop offset=".50" stopColor="#102b3a"/><stop offset="1" stopColor="#091725"/>
        </radialGradient>
        <pattern id="sweep-grid" width="43" height="43" patternUnits="userSpaceOnUse">
          <path d="M43 0H0V43" stroke="#81a6b0" strokeOpacity=".09" fill="none"/>
        </pattern>
        <linearGradient id="sweep-silicon" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#2c4659"/><stop offset="1" stopColor="#1a3244"/>
        </linearGradient>
        <linearGradient id="sweep-depl" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#b6a1e7" stopOpacity=".28"/><stop offset="1" stopColor="#b6a1e7" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="sweep-trace-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={blue} stopOpacity=".25"/><stop offset="1" stopColor={blue} stopOpacity=".015"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#sweep-paper)"/>
      <rect width="1280" height="720" fill="url(#sweep-grid)"/>
      {children}
    </svg>
  </AbsoluteFill>;
}

function Heading({tag,title,opacity=1}:{tag:string;title:string;opacity?:number}) {
  return <g opacity={opacity}>
    <path d="M64 48h23" stroke={blue} strokeWidth="3"/>
    <text x="100" y="55" fill={blue} fontSize="19" fontWeight="650">{tag}</text>
    <text x="62" y="115" fontSize="46" fontWeight="780">{title}</text>
  </g>;
}

function Hole({x,y,r=6.7}:{x:number;y:number;r?:number}) {
  return <g transform={`translate(${x} ${y})`} stroke={gold} strokeWidth="1.45">
    <circle r={r} fill="#433d38"/>
    <path d={`M-${r*.48} 0h${r*.96}M0 -${r*.48}v${r*.96}`}/>
  </g>;
}

const surface = 122;
const sourceEdge = 196;
const drainEdge = 456;
const span = drainEdge-sourceEdge;

function Section({gate,t,tag,drift=0}: {gate:number;t:number;tag?:string;drift?:number}) {
  const depleted = ease(gate,.10,.46);
  const field = ease(gate,.03,.34);
  const inversion = ease(gate,.45,.81);
  const gatePlus = ease(gate,.012,.34);
  const flow = ease(gate,.66,.81);
  return <g>
    <rect x="4" y={surface} width="646" height="176" rx="14" fill="url(#sweep-silicon)" stroke="#6d91a3" strokeWidth="1.7"/>
    <path d={`M9 ${surface}h${sourceEdge-9}v57q0 17-18 17H24q-15 0-15-15Z`} fill="#316879" stroke="#6babc0" strokeWidth="1.4"/>
    <path d={`M${drainEdge} ${surface}h188v60q0 14-14 14H${drainEdge+16}q-16 0-16-16Z`} fill="#316879" stroke="#6babc0" strokeWidth="1.4"/>
    <path d="M96 119V86 M558 119V86" fill="none" stroke="#85a5b3" strokeWidth="2"/>
    <text x="96" y="71" textAnchor="middle" fontSize="23" fontWeight="650">源极 S</text>
    <text x="558" y="71" textAnchor="middle" fontSize="23" fontWeight="650">漏极 D</text>
    <text x="99" y="167" textAnchor="middle" fontSize="22" fill="#e3f0f3">N⁺</text>
    <text x="554" y="167" textAnchor="middle" fontSize="22" fill="#e3f0f3">N⁺</text>
    <rect x={sourceEdge} y="49" width={span} height="63" rx="5" fill="#3e4d69" stroke="#9097b7" strokeWidth="1.5"/>
    <text x="326" y="83" textAnchor="middle" fontSize="25" fontWeight="670">栅极 G</text>
    <rect x={sourceEdge} y="112" width={span} height="10" rx="1.5" fill={gold}/>
    <g opacity={gatePlus} stroke={gold} strokeWidth="2">
      {Array.from({length:8},(_,i)=><path key={i} transform={`translate(${213+i*32} 104)`} d="M-3.5 0h7M0-3.5v7"/>)}
    </g>
    <text x="326" y="280" textAnchor="middle" fontSize="20" fill="#bcccd4">P 型衬底</text>
    <rect x={sourceEdge} y={surface} width={span} height={10+86*depleted}
      fill="url(#sweep-depl)" opacity={depleted}/>
    {Array.from({length:8},(_,i)=><Hole key={'bulk'+i} x={43+i*81+Math.sin(t*.85+i)*1.8}
      y={234+(i%3)*7+Math.sin(.8*t+i)*2} r={5.7}/>)}
    <g opacity={depleted*.94}>
      {Array.from({length:11},(_,i)=>{
        const x=sourceEdge+18+(i%6)*43+(i>=6?15:0);
        const y=surface+20+Math.floor(i/6)*26;
        return <g key={i}>
          <circle cx={x} cy={y} r="5.9" fill="#9eafc1"/>
          <path d={`M${x-3.3} ${y}h6.6`} stroke="#273c51" strokeWidth="1.8"/>
        </g>;
      })}
    </g>
    {Array.from({length:7},(_,i)=>{
      const dx=Math.sin(t*.88+i)*2;
      const dy=Math.sin(t*.74+i)*1.8;
      const dep=ease(gate,.10+i*.009,.40+i*.006);
      return <Hole key={i} x={sourceEdge+21+i*36+dx+(i-3)*3.8*dep}
        y={surface+16+(i%2)*6+dep*(68+(i%3)*6)+dy}/>;
    })}
    <g stroke={purple} fill="none" strokeWidth="2.15" opacity={field*(1-.82*inversion)}>
      {[0,1,2,3,4].map(i=>{
        const x=219+53*i;const end=surface+8+field*34;
        return <g key={i}><path d={`M${x} 109V${end}`} strokeDasharray="4 3"/><path d={`M${x-4} ${end-6}l4 6 4-6`}/></g>;
      })}
    </g>
    <rect x={sourceEdge} y={surface+.6} width={span} height={3.3+6*inversion}
      fill={blue} opacity={inversion*.33}/>
    <g opacity={1-flow}>
      {Array.from({length:18},(_,i)=>{
        const side=i%2;
        const idx=Math.floor(i/2);
        const arrive=ease(gate,.447+idx*.011,.60+idx*.013);
        const depth=(idx+.55)*span/18;
        const x=side ? drainEdge+9-(depth+9)*arrive : sourceEdge-9+(depth+9)*arrive;
        return <circle key={i} cx={x} cy={surface+5+.85*Math.sin(t*2+i)} r="3.5"
          fill={blue} opacity={arrive}/>;
      })}
    </g>
    <g opacity={flow}>
      {Array.from({length:25},(_,i)=>{
        const x=155+((t*19+drift+i*13.75)%343.75);
        return <circle key={i} cx={x} cy={surface+5+Math.sin(i+t)*1.2}
          r={3.5+gate*.45} fill={blue}/>;
      })}
    </g>
    {tag&&<g>
      <path d="M5 314h24" stroke={blue} strokeWidth="2"/>
      <text x="39" y="321" fill={secondary} fontSize="18">{tag}</text>
    </g>}
  </g>;
}

const curvePath = Array.from({length:101},(_,i)=>{
  const v=i/100;
  return `${i?'L':'M'}${(20+v*291).toFixed(2)} ${(196-147*drainCurrent(v)).toFixed(2)}`;
}).join(' ');

function Transfer({gate,zoomMark=0}: {gate:number;zoomMark?:number}) {
  const x = 20+291*gate;
  const y = 196-147*drainCurrent(gate);
  const tx = 20+threshold*291;
  return <g>
    <text x="18" y="14" fill={ink} fontWeight="630" fontSize="19">漏极电流 I<tspan fontSize="13" baselineShift="sub">D</tspan></text>
    <path d="M20 36V196H319" fill="none" stroke="#97b0bd" strokeWidth="1.4"/>
    <path d="M16 43l4-8 4 8M312 192l8 4-8 4" fill="none" stroke="#97b0bd" strokeWidth="1.4"/>
    <path d={`M${tx} 42V196`} stroke={gold} opacity=".85" strokeDasharray="5 5"/>
    <text x={tx} y="222" textAnchor="middle" fontSize="15" fill={gold}>阈值参考</text>
    <path d={curvePath+'L311 196H20Z'} fill="url(#sweep-trace-fill)"/>
    <path d={curvePath} fill="none" stroke={blue} strokeOpacity=".76" strokeWidth="2.5"/>
    <path d={`M${x} 196V${y}H20`} fill="none" stroke={blue} strokeOpacity=".67" strokeDasharray="3 4"/>
    <circle cx={x} cy={y} r="12" fill={blue} opacity=".14"/>
    <circle cx={x} cy={y} r="5.4" fill={blue} stroke="#e1fffa" strokeWidth="1.6"/>
    <text x="316" y="248" textAnchor="end" fontSize="17" fill={secondary}>栅源电压 V<tspan fontSize="12" baselineShift="sub">GS</tspan></text>
    <g opacity={zoomMark}><rect x="129" y="184" width="58" height="20" rx="3" stroke={gold} strokeDasharray="3 3" fill={gold} fillOpacity=".09"/></g>
  </g>;
}

function Slider({gate}:{gate:number}) {
  const x=207+gate*484;
  return <g>
    <text x="67" y="586" fontSize="23" fontWeight="620">栅源电压</text>
    <path d="M207 578h484" stroke="#526e7a" strokeWidth="5" strokeLinecap="round"/>
    <path d={`M207 578H${x}`} stroke={gold} strokeWidth="5" strokeLinecap="round"/>
    <path d={`M${207+threshold*484} 567v23`} stroke={gold} strokeWidth="1.5"/>
    <text x="207" y="610" textAnchor="middle" fill={secondary} fontSize="16">0</text>
    <text x={207+threshold*484} y="610" textAnchor="middle" fill={gold} fontSize="16">阈值参考</text>
    <circle cx={x} cy="578" r="13" fill={gold} opacity=".16"/>
    <circle cx={x} cy="578" r="7.5" fill={gold} stroke="#fff0cf" strokeWidth="2"/>
  </g>;
}

export function SweepEdit({t}:{t:number}) {
  const gate=biasAt(t);
  const lean=.065*(ease(t,6.7,10.8)-ease(t,25,29));
  const tag=t<9.6?'源极、衬底接地':t<17.3?'⊕  空穴移向衬底深处':t<24.4?'●  电子靠近硅表面':'反型沟道';
  return <Frame>
    <Heading tag="增强型 N 沟道 MOSFET" title="只改变栅压"/>
    <text x="1210" y="87" textAnchor="end" fontSize="21" fill={secondary}>漏源电压固定为小正值</text>
    <g transform={`translate(${82-326*lean} ${187-120*lean}) scale(${1+lean})`}><Section gate={gate} t={t} tag={tag}/></g>
    <path d="M792 172v354" stroke="#74939e" strokeOpacity=".30"/>
    <g transform="translate(834 213) scale(1.12)"><Transfer gate={gate}/></g>
    <text x="1191" y="531" fill={secondary} textAnchor="end" fontSize="16">固定偏置下的示意曲线</text>
    <Slider gate={gate}/>
  </Frame>;
}

function TailDetail({gate,show}:{gate:number;show:number}) {
  const x0=826,y0=425,w=320,h=112,lo=.38,hi=.57;
  const yMax=drainCurrent(hi)*1.18;
  const pos=(g:number)=>[x0+(g-lo)/(hi-lo)*w,y0-h*drainCurrent(g)/yMax];
  const path=Array.from({length:41},(_,i)=>{
    const [x,y]=pos(lo+(hi-lo)*i/40);
    return `${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
  const [markX,markY]=pos(gate);
  return <g opacity={show}>
    <text x={x0} y="250" fontSize="25" fontWeight="660">阈值以下</text>
    <text x={x0} y="282" fontSize="18" fill={secondary}>局部放大 · 当前纵轴已放大</text>
    <path d={`M${x0} ${y0-h-12}V${y0}h${w+12}`} fill="none" stroke="#91a9b8" strokeWidth="1.5"/>
    <text x={x0-10} y={y0+6} textAnchor="end" fontSize="16" fill={secondary}>0</text>
    <path d={path} fill="none" stroke={blue} strokeWidth="3"/>
    {gate>=lo&&gate<=hi&&<g><path d={`M${markX} ${y0}V${markY}`} stroke={blue} strokeDasharray="3 4"/>
      <circle cx={markX} cy={markY} r="6" fill={blue} stroke={ink} strokeWidth="2"/></g>}
    <text x={x0+w} y={y0+30} textAnchor="end" fontSize="18" fill={secondary}>栅源电压 →</text>
    <text x={x0} y={y0+69} fontSize="22" fill={blue}>微弱的漏极电流</text>
  </g>;
}

export function DirectionEdit({t}:{t:number}) {
  const expand=ease(t,0,1.5);
  const toDevice=ease(t,9.9,11.0);
  const gate=1-.48*ease(t,1.25,4.8)-.135*ease(t,5.2,6.8)+.18*ease(t,7.05,9.6);
  const inset=ease(t,4.65,5.45);
  const migration=ease(t,14.0,19.7);
  const electron=ease(t,13.7,14.55);
  const current=ease(t,19.9,21.15);
  const progressX=239+migration*770;
  return <Frame>
    <g opacity={1-toDevice}>
      <Heading tag="增强型 N 沟道 MOSFET" title="只改变栅压" opacity={1-expand}/>
      <Heading tag="漏源电压保持不变" title="过了阈值，电流会突然跳起来吗？" opacity={expand}/>
      <g opacity={1-expand}>
        <g transform={`translate(${82-175*expand} 187)`}><Section gate={1} t={36+t} tag="反型沟道"/></g>
        <path d="M792 172v354" stroke="#74939e" strokeOpacity=".3"/>
        <text x="1210" y="87" textAnchor="end" fontSize="21" fill={secondary}>漏源电压固定为小正值</text>
        <text x="1191" y="531" fill={secondary} textAnchor="end" fontSize="16">固定偏置下的示意曲线</text>
        <Slider gate={1}/>
      </g>
      <g transform={`translate(${834-683*expand} ${213-21*expand}) scale(${1.12+.42*expand})`}>
        <Transfer gate={gate} zoomMark={inset}/>
      </g>
      <g opacity={inset}>
        <path d="M440 471L744 308H806 M440 506L751 441H806" stroke={gold} strokeOpacity=".7" strokeDasharray="5 7" fill="none"/>
      </g>
      <TailDetail gate={gate} show={inset}/>
    </g>
    <g opacity={toDevice}>
      <Heading tag="漏极电位高于源极" title="电子和电流，各往哪里走？"/>
      <g transform="translate(171 120) scale(1.43)"><Section gate={1} t={36+t} /></g>
      <g opacity={electron}>
        <path d="M239 302H1038" stroke={blue} strokeWidth="1" strokeDasharray="3 7" fill="none"/>
        <circle cx={progressX} cy="302" r="12" stroke={blue} strokeWidth="2.5" fill="#103d47"/>
        <circle cx={progressX} cy="302" r="4.5" fill={blue}/>
        <path d={`M${Math.max(239,progressX-38)} 302H${Math.max(239,progressX-12)}`} stroke={blue} strokeWidth="2.5" strokeLinecap="round"/>
      </g>
      <g opacity={electron}>
        <text x="239" y="581" fontSize="21" fill={blue}>电子运动</text>
        <path d="M350 575h276m-10-6 10 6-10 6" stroke={blue} strokeWidth="2.7" strokeLinecap="round" fill="none"/>
      </g>
      <g opacity={current}>
        <path d="M924 575H676m10-6-10 6 10 6" stroke={gold} strokeWidth="2.7" strokeLinecap="round" fill="none"/>
        <text x="944" y="581" fontSize="21" fill={gold}>传统电流</text>
      </g>
    </g>
  </Frame>;
}
