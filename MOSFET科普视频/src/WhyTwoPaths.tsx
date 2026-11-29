const paper='#f4efe4', ink='#193b3b', copper='#b95838', moss='#32776b';
const font='"Microsoft YaHei","DengXian",sans-serif';
const baseX=408, baseY=314, padX=537;

function unit(v:number){return Math.max(0,Math.min(1,v));}
function ease(t:number,a:number,b:number){const v=unit((t-a)/(b-a));return v*v*(3-2*v);}
function onDuring(t:number,from:number,to:number){
  return ease(t,from,from+.18)*(1-ease(t,to,to+.18));
}
// The intervals leave a short break before the other branch conducts.
function upper(t:number){return onDuring(t,5.45,10.00)+onDuring(t,15.45,18.00);}
function lower(t:number){return onDuring(t,3.80,4.99)+onDuring(t,10.52,14.99)+ease(t,18.54,18.72);}
function level(t:number){
  return ease(t,5.65,6.05)-ease(t,10.72,11.11)+ease(t,15.65,16.05)-ease(t,18.74,19.13);
}
function TraceLine({d,draw=1,color=ink,w=3.2}:{d:string;draw?:number;color?:string;w?:number}){
  return <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1-draw} fill="none" stroke={color}
    strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={draw>0?1:0}/>;
}

function Window({y,on,color,appear,labels}:{y:number;on:number;color:string;appear:number;labels:number}){
  const text=on>.5?'通':'断';
  return <g transform={`translate(${baseX} ${y})`} opacity={appear}>
    <rect x="-36" y="-32" width="74" height="68" rx="15" fill="#c9c4ac" opacity=".38"/>
    <rect x="-38" y="-34" width="76" height="68" rx="14" fill="#eeeadd" stroke="#8a998b" strokeWidth="1.6"/>
    <rect x="-31" y="-28" width="62" height="56" rx="10" fill={color} opacity={.035+.18*on}/>
    <path d="M0 -34v18m0 32v18" fill="none" stroke={ink} strokeWidth="3.4"/>
    <path d="M0 -15v30" fill="none" stroke={color} strokeWidth="5.0" opacity={on}/>
    {[-15,15].map(py=><circle key={py} cy={py} r="3.3" fill={paper} stroke={on>.5?color:ink} strokeWidth="2.2"/>)}
    <g opacity={labels}>
      <path d="M-46 0h-26" fill="none" stroke="#a8ae9b" strokeWidth="1.2"/>
      <text x="-85" y="8" textAnchor="end" fill={on>.5?color:'#718076'} fontSize="23" fontWeight={on>.5?650:470}>{text}</text>
    </g>
  </g>;
}

function VoltagePaper({t,opacity}:{t:number;opacity:number}){
  const start=3.99,end=20.38;
  const right=Math.max(start,Math.min(end,t));
  // Narration pauses on the first high and low. The stored trace has equal cycles.
  const anchors=[[start,71],[5.65,106],[6.05,112],[10.72,192],[11.11,198],
    [15.65,278],[16.05,284],[18.74,364],[19.13,370],[end,449]];
  const mapX=(at:number)=>{
    const i=anchors.findIndex(([seconds])=>seconds>=at);
    if(i<=0) return i===0?anchors[0][1]:449;
    const [ta,xa]=anchors[i-1], [tb,xb]=anchors[i];
    return xa+(xb-xa)*(at-ta)/(tb-ta);
  };
  const mapY=(at:number)=>207-107*level(at);
  const samples=Math.max(1,Math.ceil((right-start)*24));
  const points=Array.from({length:samples+1},(_,i)=>{
    const at=start+(right-start)*i/samples;
    return mapX(at).toFixed(2)+','+mapY(at).toFixed(2);
  }).join(' ');
  return <g opacity={opacity} transform="translate(667 154)">
    <rect x="2" y="6" width="493" height="302" rx="23" fill="#6b7464" opacity=".18"/>
    <rect width="493" height="302" rx="23" fill="#d8d7c4" stroke="#9ba391" strokeWidth="2"/>
    <rect x="10" y="10" width="473" height="282" rx="16" fill="#183732" stroke="#819482" strokeWidth="2"/>
    <rect x="24" y="59" width="444" height="191" rx="9" fill="#193c36"/>
    {Array.from({length:15},(_,i)=><path key={'v'+i} d={`M${61+28*i} 66v178`} stroke="#88a187" strokeWidth=".8" opacity=".26"/>)}
    {Array.from({length:7},(_,i)=><path key={'h'+i} d={`M60 ${71+i*27}h396`} stroke="#88a187" strokeWidth=".8" opacity=".26"/>)}
    <path d="M64 100H456M64 207H456" stroke="#bdd0a7" strokeWidth="1" strokeDasharray="4 5" opacity=".53"/>
    <text x="34" y="44" fill="#e9efda" fontSize="22" fontWeight="600">A 点电压</text>
    <text x="32" y="106" fill="#c5d2b2" fontSize="17">高</text>
    <text x="32" y="213" fill="#c5d2b2" fontSize="17">低</text>
    {t>=start&&<g fill="none" stroke="#c2efb2" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={points} strokeWidth="9" opacity=".095"/>
      <polyline points={points} strokeWidth="3.2"/>
      <circle cx={mapX(right)} cy={mapY(right)} r="4" stroke="none" fill="#f6f8cb"/>
    </g>}
    <path d="M355 267h65m-6-4 6 4-6 4" fill="none" stroke="#97b098" strokeWidth="1.5"/>
    <text x="431" y="273" fill="#b6c9b4" fontSize="16">时间</text>
  </g>;
}

/** Simplified voltage-routing experiment. Both contacts are abstract conduction states. */
export function WhyTwoPaths({t}:{t:number}){
  const hi=upper(t),lo=lower(t);
  const finish=ease(t,20.0,21.93);
  const cx=baseX+(574-baseX)*finish;
  const cy=baseY+2*finish;
  const k=1+.12*finish;
  const upperY=202,lowerY=422;
  const upperIn=ease(t,.74,2.45), lowerIn=ease(t,2.0,3.71);
  const drawPad=ease(t,.04,1.13);
  const labels=ease(t,3.10,4.05)*(1-.65*finish);
  const scope=ease(t,2.90,4.43)*(1-ease(t,19.90,21.25));
  return <svg width="1280" height="720" viewBox="0 0 1280 720" style={{display:'block',fontFamily:font,background:paper}}>
    <rect width="1280" height="720" fill={paper}/>
    <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-baseX} ${-baseY})`}>
      <TraceLine d={`M${padX} ${baseY}H${baseX}`} draw={drawPad}/>
      <TraceLine d="M408 314V236" draw={ease(t,.70,1.55)}/>
      <TraceLine d="M408 168V100" draw={ease(t,1.50,2.50)}/>
      <TraceLine d="M408 314V388" draw={ease(t,1.98,2.81)}/>
      <TraceLine d="M408 456V514" draw={ease(t,2.75,3.72)}/>
      <g opacity={upperIn}>
        <path d="M380 99h56" stroke={ink} strokeWidth="3.4" strokeLinecap="round"/>
        <text x="460" y="107" fill={ink} fontSize="24">电源正端</text>
      </g>
      <g opacity={lowerIn}>
        <path d="M386 515h44m-37 8h30m-23 8h16" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round"/>
        <text x="460" y="525" fill={ink} fontSize="24">地 · 0 V</text>
      </g>
      <g fill="none" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M408 100v68m0 68v78h129" stroke={copper} opacity={hi}/>
        <path d="M408 515v-59m0-68v-74h129" stroke={moss} opacity={lo}/>
      </g>
      <Window y={upperY} on={hi} color={copper} appear={ease(t,1.13,1.96)} labels={labels}/>
      <Window y={lowerY} on={lo} color={moss} appear={ease(t,2.54,3.37)} labels={labels}/>
      <circle cx={baseX} cy={baseY} r="4.5" fill={ink} opacity={drawPad}/>
      <circle cx={padX} cy={baseY} r={13+7*(1-drawPad)} fill="#faf0d4" stroke={copper} strokeWidth="2.6"/>
      <circle cx={padX} cy={baseY} r="6.3" fill={copper}/>
      <text x={padX+1} y={baseY-24} fontFamily='"Consolas", monospace' fontWeight="700" fontSize="29" fill={copper} textAnchor="middle">A</text>
    </g>
    <g opacity={scope}>
      <path d="M555 314h85" stroke="#89a296" strokeWidth="1.7" fill="none" strokeDasharray="3 6"/>
      <circle cx="647" cy="314" r="2.7" fill="#91a293"/>
    </g>
    <VoltagePaper t={t} opacity={scope}/>
  </svg>;
}
