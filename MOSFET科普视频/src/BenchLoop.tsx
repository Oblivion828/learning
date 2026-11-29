import type {ReactNode} from 'react';

const paper = '#f4efe4';
const ink = '#193b3b';
const muted = '#5f7368';
const rust = '#c85a38';
const lowColor = '#306b75';
const mint = '#bce4bf';
const font = '"Microsoft YaHei","DengXian",sans-serif';
const mono = '"Consolas","Microsoft YaHei",monospace';
const limit = (v:number) => Math.max(0,Math.min(1,v));
const mix = (a:number,b:number,q:number) => a+(b-a)*q;
function smooth(t:number,a:number,b:number) {
  const q=limit((t-a)/(b-a));
  return q*q*(3-2*q);
}

function Label({x,y,children,color=ink,size=24,anchor='start',numeric=false,weight=500}:{
  x:number;y:number;children:ReactNode;color?:string;size?:number;
  anchor?:'start'|'middle'|'end';numeric?:boolean;weight?:number;
}) {
  return <text x={x} y={y} textAnchor={anchor} fontFamily={numeric?mono:font}
    fill={color} fontSize={size} fontWeight={weight}>{children}</text>;
}

// q advances by one per stage delay, with q=0 at the selected rising edge at A.
function highAt(q:number,node:number) {
  const halfCycles=Math.floor((q-node)/3);
  const even=(halfCycles%2+2)%2===0;
  return node===1 ? !even : even;
}
const ports=[409,700,991];
const triangles=[245,536,827];

function Circuit({t,q}:{t:number;q:number}) {
  const settle=smooth(t,3.8,7.1);
  const recede=smooth(t,28.0,34.3);
  const close=smooth(t,1,5.35);
  const tracking=t>=12.05;
  const showLevels=smooth(t,11.8,12.5);
  const diagramY=316-106*settle-35*recede;
  const returnWire='M991 0 H1064 Q1094 0 1094 30 V79 Q1094 108 1064 108 H207 Q176 108 176 77 V30 Q176 0 207 0 H245';
  const edge=Math.floor(q);
  return <g transform={`translate(0 ${diagramY})`} opacity={1-recede}>
    <path d={returnWire} fill="none" stroke={tracking?(highAt(q,2)?rust:lowColor):muted}
      strokeWidth="4.1" pathLength="1" strokeDasharray="1" strokeDashoffset={1-close}
      strokeLinecap="round" strokeLinejoin="round"/>
    <g opacity={smooth(t,3.1,4.0)}>
      <path d="m653 101-14 7 14 7" fill="none" stroke={tracking?(highAt(q,2)?rust:lowColor):muted} strokeWidth="3"/>
    </g>
    {triangles.map((x,i)=>{
      const high=highAt(q,i);
      const color=tracking?(high?rust:lowColor):ink;
      const recent=tracking && edge>=0 && edge<=6 && edge%3===i ? 1-smooth(q-edge,0,.85):0;
      const nextX=triangles[i+1]??ports[2];
      return <g key={x}>
        <path d={`M${x} -42 l77 42 -77 42Z`} fill="#e4e6d8" stroke={ink} strokeWidth="4" strokeLinejoin="round"/>
        <path d={`M${x+5} -33 l59 33 -59 33Z`} fill={high?rust:lowColor} opacity={recent*.68}/>
        <circle cx={x+87} cy="0" r="9" fill={paper} stroke={ink} strokeWidth="4"/>
        <path d={`M${x+97} 0 H${nextX}`} stroke={color} strokeWidth="4.1" fill="none"/>
        <g transform={`translate(${ports[i]} 0)`}>
          <circle r={7} fill={color}/>
          {recent>0 && <circle r={11+11*(1-recent)} fill="none" stroke={color} opacity={recent} strokeWidth="2.7"/>}
          <Label x={-2} y={-30} numeric size={29} weight={700} anchor="middle">{['A','B','C'][i]}</Label>
          <g opacity={showLevels}>
            <rect x="18" y="-53" width="42" height="28" rx="14" fill={high?'#f3ddd0':'#dce7e5'}/>
            <Label x={39} y={-32} anchor="middle" size={19} color={high?'#a1432b':lowColor} weight={600}>{high?'高':'低'}</Label>
          </g>
        </g>
      </g>;
    })}
  </g>;
}

function oscShape(x:number) {
  // Growing small-signal perturbation, bounded by the logic swing.
  return Math.tanh(.055*Math.exp(6.0*x)*Math.sin(2*Math.PI*(x*4.5)));
}
const startWave=Array.from({length:281},(_,i)=>{
  const x=i/280;
  return `${i?'L':'M'}${(x*1000).toFixed(2)} ${(-oscShape(x)*32).toFixed(2)}`;
}).join(' ');

function ScopeStrip({t,q}:{t:number;q:number}) {
  const emerge=smooth(t,4.9,6.5);
  const zoom=smooth(t,28.1,35.7);
  const x=mix(293,116,zoom), y=mix(367,121,zoom);
  const w=mix(706,1048,zoom), h=mix(161,404,zoom);
  const left=47;
  const width=w-2*left;
  const startupFade=1-smooth(t,11.0,12.05);
  const domainStart=-.85, domainEnd=7.45;
  const graphX=(n:number)=>left+width*(n-domainStart)/(domainEnd-domainStart);
  const mid=h*.57, amp=mix(26,68,zoom);
  const reveal=Math.max(domainStart,Math.min(domainEnd,q));
  const graphEnd=graphX(reveal);
  const graphD=[`M ${left} ${mid+amp}`];
  for (const edge of [0,3,6]) {
    const before=mid+(edge===3?-amp:amp), after=mid+(edge===3?amp:-amp);
    graphD.push(`H ${graphX(edge)-3.1} C ${graphX(edge)-.6} ${before}, ${graphX(edge)+.6} ${after}, ${graphX(edge)+3.1} ${after}`);
  }
  graphD.push(`H ${w-left}`);
  const cursor=(edge:number,opacity:number) => <g opacity={opacity}>
    <path d={`M${graphX(edge)} ${mid-amp-17} V${mid+amp+14}`} stroke="#ecd4a1"
      strokeWidth={1.5+zoom} strokeDasharray="4 5"/>
    <circle cx={graphX(edge)} cy={mid} r={4+zoom} fill="#e6c88e"/>
  </g>;
  const x0=graphX(0), x6=graphX(6);
  const bracket=smooth(t,27.7,29.3);
  const bracketY=mid-amp-mix(28,41,zoom);
  return <g opacity={emerge} transform={`translate(${x} ${y})`}>
    <rect x="2" y="6" width={w} height={h} rx="17" fill="#a1a491" opacity=".21"/>
    <rect width={w} height={h} rx="17" fill="#153530" stroke="#365549" strokeWidth="3"/>
    <rect x="12" y="12" width={w-24} height={h-24} rx="10" fill="url(#bench-loop-grid)"/>
    <g opacity={startupFade}>
      <Label x={22} y={32} size={18} color="#c4d2b8">A 点刚通电时</Label>
      <svg x={left} y={mid-38} width={width} height="76" viewBox="0 -38 1000 76" preserveAspectRatio="none">
        <path d={startWave} fill="none" stroke={mint} strokeWidth="3.4" vectorEffect="non-scaling-stroke"
          clipPath="url(#bench-loop-start-clip)"/>
        <defs><clipPath id="bench-loop-start-clip"><rect x="0" y="-38" width={1000*smooth(t,6.35,10.76)} height="76"/></clipPath></defs>
      </svg>
    </g>
    <g opacity={1-startupFade}>
      <Label x={23} y={34+zoom*8} size={18+zoom*4} color="#c4d2b8">A 点电压</Label>
      <defs><clipPath id="bench-loop-trace-clip"><rect x={left-2} y="0" width={Math.max(0,graphEnd-left+2)} height={h}/></clipPath></defs>
      <path d={graphD.join(' ')} fill="none" stroke={mint} strokeWidth={4.0+zoom} strokeLinejoin="round"
        clipPath="url(#bench-loop-trace-clip)"/>
      {cursor(0,smooth(t,12.8,13.4)*(.35+.65*bracket))}
      {cursor(6,smooth(t,27.2,27.85)*(.35+.65*bracket))}
      <g opacity={bracket}>
        <path d={`M${x0} ${bracketY+8} V${bracketY} H${x6} v8`} fill="none" stroke="#e6c88e" strokeWidth={1.7+zoom*.6}/>
        <rect x={(x0+x6)/2-19} y={bracketY-18} width="38" height="31" rx="8" fill="#153530"/>
        <Label x={(x0+x6)/2} y={bracketY+7} size={24} color="#f3deb5" anchor="middle" numeric>T</Label>
      </g>
      <g opacity={smooth(t,29.2,31.15)}>
        <Label x={w/2} y={h-23} color="#d5e3d3" size={19+5*zoom} anchor="middle">一个周期 ≈ 6 × 单级平均延迟</Label>
      </g>
    </g>
  </g>;
}

export function BenchLoop({t}:{t:number}) {
  const q=(t-12.8)/2.4;
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" style={{width:'100%',height:'100%',display:'block'}}>
    <defs>
      <pattern id="bench-loop-paper" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".8" fill="#839283" opacity=".28"/>
      </pattern>
      <pattern id="bench-loop-grid" width="39" height="29" patternUnits="userSpaceOnUse">
        <path d="M39 0H0V29" fill="none" stroke="#668472" strokeWidth="1" opacity=".49"/>
        <path d="M18 14.5h3m-1.5-1.5v3" fill="none" stroke="#668472" opacity=".49"/>
      </pattern>
    </defs>
    <rect width="1280" height="720" fill={paper}/>
    <rect x="58" y="56" width="1164" height="529" rx="10" fill="url(#bench-loop-paper)"/>
    <g opacity={1-smooth(t,5.1,6.4)}>
      <path d="M293 158q35-17 78-5" stroke={rust} strokeWidth="2" fill="none"/>
      <Label x={289} y={139} size={23} color={muted}>末端这根线，接回去。</Label>
    </g>
    <Circuit t={t} q={q}/>
    <ScopeStrip t={t} q={q}/>
  </svg>;
}
