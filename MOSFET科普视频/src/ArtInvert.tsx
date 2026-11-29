import type {ReactNode} from 'react';

const paper = '#F6F3E9';
const ink = '#112F34';
const blue = '#126A83';
const red = '#B95233';
const ochre = '#BA8A39';
const muted = '#516872';
const rule = '#B5BDB3';
const font = '"Microsoft YaHei","DengXian","Segoe UI",sans-serif';
type Point = [number, number];

function ease(t:number, start:number, end:number) {
  const u = Math.min(1,Math.max(0,(t-start)/(end-start)));
  return u*u*(3-2*u);
}
function Label({x,y,children,size=23,color=ink,align='start',bold=false}:{
  x:number;y:number;children:ReactNode;size?:number;color?:string;align?:'start'|'middle'|'end';bold?:boolean;
}) {
  return <text x={x} y={y} textAnchor={align} fontSize={size} fill={color} fontWeight={bold?720:500}>{children}</text>;
}
function Header({name,kicker}: {name:string;kicker:string}) {
  return <g><path d="M63 43h29" stroke={ochre} strokeWidth="4"/><Label x={105} y={49} size={18} color={muted}>{kicker}</Label>
    <path d="M63 139H1217" stroke="#C8C8B6" strokeWidth="1.3"/>
    <Label x={60} y={116} size={48} bold>{name}</Label></g>;
}
function Materials() {
  return <defs>
    <linearGradient id="iv-oxide" x2="0" y2="1"><stop stopColor="#FFF0BC"/><stop offset="1" stopColor="#C99A49"/></linearGradient>
    <linearGradient id="iv-metal" x2=".2" y2="1"><stop stopColor="#F4D99B"/><stop offset=".34" stopColor="#D9B675"/><stop offset="1" stopColor="#BC924F"/></linearGradient>
    <linearGradient id="iv-well" x1=".15" y1="0" x2=".85" y2="1"><stop stopColor="#E5EFEB"/><stop offset=".55" stopColor="#C7DED6"/><stop offset="1" stopColor="#A8CAC7"/></linearGradient>
    <linearGradient id="iv-pplus" x2="0" y2="1"><stop stopColor="#F6DDC9"/><stop offset="1" stopColor="#DBA48B"/></linearGradient>
    <linearGradient id="iv-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#153B3F"/><stop offset="1" stopColor="#092B31"/></linearGradient>
    <pattern id="iv-silicon-print" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".85" fill="#2A5B60" opacity=".27"/></pattern>
    <pattern id="iv-glass-grid" width="29" height="26" patternUnits="userSpaceOnUse"><path d="M29 0H0V26" fill="none" stroke="#799792" strokeWidth=".8" opacity=".52"/><circle cx="14.5" cy="13" r=".7" fill="#8BA89F" opacity=".48"/></pattern>
    <pattern id="iv-fine-grid" width="42" height="37" patternUnits="userSpaceOnUse"><path d="M42 0H0V37" fill="none" stroke="#6D8A80" strokeWidth=".8" opacity=".4"/></pattern>
  </defs>;
}
function Wire({d,color=ink,draw=1,width=3.1,dash}: {d:string;color?:string;draw?:number;width?:number;dash?:string}) {
  if(draw<=0)return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"
    pathLength={dash?undefined:1} strokeDasharray={dash??(draw<1?'1':'none')} strokeDashoffset={dash?0:1-draw}/>;
}
function Ground({x,y}: {x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="3" strokeLinecap="round">
    <path d="M-19 0h38m-30 8h22m-15 8h8"/>
  </g>;
}
function Hole({x,y,r=6}:{x:number;y:number;r?:number}) {
  return <g><circle cx={x} cy={y} r={r} fill={paper} stroke={red} strokeWidth="2"/>
    <path d={`M${x-r*.47} ${y}h${r*.94}m${-r*.47} ${-r*.47}v${r*.94}`} stroke={red} strokeWidth="1.5"/></g>;
}

function PChannel({t}:{t:number}) {
  const gateDrop=ease(t,4.25,8.4);
  const holes=ease(gateDrop,.40,.95);
  const focus=ease(t,1.3,7.3);
  return <g><Header kicker="互补的场效应管" name="换一种器件，栅压往哪边调？"/>
    <g transform={`translate(${-9*focus} 0) scale(${1+.015*focus})`}>
      <path d="M67 329H800v158q0 11-13 11H81q-14 0-14-11Z" fill="url(#iv-well)" stroke={ink} strokeWidth="2.4"/>
      <path d="M68 330H799v158q0 10-12 10H81q-13 0-13-11Z" fill="url(#iv-silicon-print)"/>
      <path d="M221 330h146v63q0 11-13 11H236q-15 0-15-11ZM610 330h146v63q0 11-13 11H625q-15 0-15-11Z" fill="url(#iv-pplus)" stroke={red} strokeWidth="2.5"/>
      <path d="M100 330h69v43q0 8-8 8h-53q-8 0-8-8Z" fill="#B9D8EA" stroke={blue} strokeWidth="2"/>
      <Label x={134} y={362} align="middle" size={20} color={blue} bold>N⁺</Label>
      <Label x={294} y={379} align="middle" size={25} color={red} bold>P⁺</Label>
      <Label x={683} y={379} align="middle" size={25} color={red} bold>P⁺</Label>
      <Label x={430} y={474} align="middle" size={22} color={muted}>N 阱（体区）</Label>
      <rect x="367" y="283" width="243" height="37" rx="2" fill="url(#iv-metal)" stroke={ink} strokeWidth="2.3"/>
      <path d="M371 287h235" stroke="#FFF1C7" strokeWidth="2.1"/>
      <rect x="367" y="320.5" width="243" height="8.3" fill="url(#iv-oxide)" stroke={ink} strokeWidth="1.3"/>
      <Label x={489} y={309} align="middle" size={22} bold>栅</Label>
      <Wire d="M134 329V248H294V329 M214 248V215"/><circle cx="214" cy="248" r="4.5" fill={ink}/>
      <Label x={214} y={197} align="middle" size={22} color={red} bold>电源高电位</Label>
      <Label x={124} y={305} align="end" size={20}>体</Label><Label x={281} y={305} align="end" size={20}>源</Label>
      <Wire d="M683 329V264"/><Label x={682} y={247} align="middle" size={20}>漏</Label>
      <Wire d="M488 282v-47" color={ochre}/><circle cx="488" cy="233" r="4.5" fill={ochre}/>
      <g opacity={holes}>
        <rect x="367" y="330.5" width="243" height="13" rx="4" fill="#E89872"/>
        {Array.from({length:15},(_,i)=><Hole key={i} x={374+i*16+Math.sin(.9*t+i)*1.5} y={337+Math.sin(1.15*t+i)*1.2} r={4.2}/>)}
        <Wire d="M485 346v40h39" color={red} width={1.8}/>
        <Label x={532} y={393} size={20} color={red}>空穴沟道</Label>
      </g>
    </g>
    <g transform="translate(866 189)">
      <path d="M-32 -8V369" stroke="#BAC6B7" strokeWidth="1.3"/>
      <Label x={0} y={21} size={30} bold>P 沟道 MOSFET</Label>
      <Label x={0} y={68} size={19} color={muted}>栅极与源极的电位</Label>
      <path d="M42 114h207M42 270h207" stroke={rule} strokeDasharray="5 8"/>
      <Label x={25} y={121} size={19} align="end" color={red}>高</Label>
      <Label x={25} y={277} size={19} align="end" color={blue}>低</Label>
      <path d="M101 114v156m97-156v156" stroke="#C8CEC7" strokeWidth="3"/>
      {Array.from({length:9},(_,i)=><path key={i} d={`M${i%4?92:88} ${114+i*19.5}h${i%4?9:13} M${i%4?204:202} ${114+i*19.5}h${i%4?7:13}`} stroke="#84958F" strokeWidth="1.2"/>)}
      <path d={`M198 114v${156*gateDrop}`} stroke={ochre} strokeWidth="2.2"/>
      <circle cx="101" cy="114" r="11" fill={paper} stroke={red} strokeWidth="4"/>
      <circle cx="198" cy={114+156*gateDrop} r="12" fill={ochre} stroke={ink} strokeWidth="2"/>
      <Label x={101} y={310} size={21} align="middle">源极</Label><Label x={198} y={310} size={21} align="middle">栅极</Label>
      <g opacity={ease(t,7,8.8)}><Label x={0} y={362} size={20} color={red}>栅极比源极低得足够多</Label></g>
    </g>
  </g>;
}

const chargePath:Point[]=[[446,154],[446,223],[419,223],[419,292],[446,292],[446,350],[678,350],[678,433]];
const dischargePath:Point[]=[[678,433],[678,350],[446,350],[446,409],[419,409],[419,478],[446,478],[446,548]];
function AlongWire({points,phase,amount,color}: {points:Point[];phase:number;amount:number;color:string}) {
  if(amount<=.012)return null;
  const segments=points.slice(1).map((b,i)=>({a:points[i],b,length:Math.hypot(b[0]-points[i][0],b[1]-points[i][1])}));
  const total=segments.reduce((s,p)=>s+p.length,0);
  return <g opacity={Math.min(.96,amount)}>{Array.from({length:6},(_,i)=>{
    let distance=((phase+i/6)%1)*total;
    for(const edge of segments){
      if(distance<=edge.length){
        const p=distance/edge.length;
        return <circle key={i} cx={edge.a[0]+p*(edge.b[0]-edge.a[0])} cy={edge.a[1]+p*(edge.b[1]-edge.a[1])} r="4.2" fill={color}/>;
      }
      distance-=edge.length;
    }
    return null;
  })}</g>;
}
function Device({p,active,onOpacity}: {p:boolean;active:number;onOpacity:number}) {
  const y=p?258:444;
  const color=p?red:blue;
  const name=p?'PMOS':'NMOS';
  return <g>
    <Wire d={`M446 ${y-35}h-27m27 69h-27`}/>
    <Wire d={`M419 ${y-35}v19m0 6v18m0 6v20`}/>
    <Wire d={`M399 ${y-35}v69`} color="#815E22"/>
    {p&&<circle cx="390" cy={y} r="8.5" fill={paper} stroke={ink} strokeWidth="2.7"/>}
    <g opacity={active*onOpacity}><Wire d={`M419 ${y-35}v69`} color={color} width={5.1}/></g>
    <Label x={477} y={y+1} size={22} bold>{name}</Label>
    <g opacity={onOpacity}><Label x={477} y={y+29} size={18} color={active>.5?color:muted}>{active>.5?'导通':'关断'}</Label></g>
  </g>;
}
function benchAt(t:number) {
  const rise=1-Math.exp(-Math.max(0,t-23.35)/1.48);
  const fall=Math.exp(-Math.max(0,t-36.55)/1.72);
  return rise*fall;
}
function Bench({t}:{t:number}) {
  const reveal=ease(t,12,12.9),inputDraw=ease(t,15.6,18.8),outputDraw=ease(t,18.2,21.5);
  const started=ease(t,22,22.55),risingInput=ease(t,36,36.5);
  const values=started*(1-(ease(t,35.94,36.13)-ease(t,36.58,36.9)));
  const out=benchAt(t);
  const highCurrent=t>=23.35?1.5*Math.exp(-(t-23.35)/1.68):0;
  const lowCurrent=t>=36.55?1.5*Math.exp(-(t-36.55)/2):0;
  const prediction=ease(t,33,33.7)*(1-ease(t,35.9,36.55));
  const heading=t<22?'把两个栅极接在一起':t<33?'输入低，哪条路接通？':t<36.6?'如果输入翻转呢？':'电荷从另一条路离开';
  const state=t<22?'':risingInput>.5?'1':'0';
  const traceW=280;
  // The trace accumulates just the single charge/discharge cycle being shown.
  const trace=Array.from({length:145},(_,i)=>{
    const until=22+(Math.min(45.5,Math.max(t,22))-22)*i/144;
    return (i?'L':'M')+(12+(until-22)/23.5*traceW).toFixed(2)+' '+(350-141*benchAt(until)).toFixed(2);
  }).join('');
  return <g><Header kicker="CMOS 反相器" name={heading}/>
    <g opacity={reveal}>
      <g opacity={prediction}>
        <circle cx="85" cy="350" r={24+4*Math.sin((t-33)*2.4)} stroke={ochre} strokeWidth="1.8" fill="none"/>
        <circle cx="85" cy="350" r="15" stroke={ochre} strokeOpacity=".35" strokeWidth="1.2" fill="none"/>
      </g>
      <g opacity={values*.16} fill="none" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M446 158V223H419V292H446V350H742" stroke={red} opacity={1-risingInput}/>
        <path d="M742 350H446V409H419V478H446V548" stroke={blue} opacity={risingInput}/>
      </g>
      <Wire d="M446 158v65M446 292v58" draw={ease(t,12,13.8)}/>
      <Wire d="M446 350v59M446 478v70" draw={ease(t,13.55,15.55)}/>
      <Wire d="M422 158h48" color={red} width={4.5}/>
      <Label x={479} y={165} size={21} color={red} bold>VDD</Label>
      <g opacity={ease(t,13.6,15.6)}><Ground x={446} y={549}/><Label x={482} y={555} size={18} color={blue}>地</Label></g>
      <g opacity={ease(t,12,13.45)}><Device p active={1-risingInput} onOpacity={values}/></g>
      <g opacity={ease(t,13.35,15.45)}><Device p={false} active={risingInput} onOpacity={values}/></g>
      <Wire d="M86 350H269" draw={inputDraw}/>
      <Wire d="M269 350V258H381" draw={inputDraw}/><Wire d="M269 350V444H399" draw={inputDraw}/>
      <circle cx="269" cy="350" r="5" fill={ink} opacity={inputDraw}/>
      <circle cx="85" cy="350" r="6" fill={paper} stroke={ink} strokeWidth="3" opacity={inputDraw}/>
      <g opacity={inputDraw}><Label x={67} y={324} size={22}>输入</Label></g>
      <g opacity={started}><Label x={70} y={423} size={48} bold color={risingInput>.5?red:blue}>{state}</Label></g>
      <Wire d="M446 350H743" draw={outputDraw}/><circle cx="446" cy="350" r="5.5" fill={ink} opacity={outputDraw}/>
      <g opacity={outputDraw}>
        <circle cx="742" cy="350" r="6" fill={paper} stroke={ink} strokeWidth="3"/>
        <Label x={740} y={324} size={22} align="end">输出</Label>
        <circle cx="678" cy="350" r="4.7" fill={ink}/>
        <Wire d="M678 350v83m-32 0h64m-64 15h64m-32 0v56"/>
        <Ground x={678} y={505}/><Label x={718} y={451} size={17} color={muted}>负载电容</Label>
      </g>
      <AlongWire points={chargePath} phase={Math.max(0,t-23.35)*.38} amount={highCurrent} color={ochre}/>
      <AlongWire points={dischargePath} phase={Math.max(0,t-36.55)*.38} amount={lowCurrent} color={ochre}/>
      <g opacity={Math.min(1,Math.max(highCurrent,lowCurrent)*1.7)}>
        <circle cx="85" cy="565" r="5" fill={ochre}/>
        <Label x={100} y={571} size={17} color={muted}>常规电流方向</Label>
      </g>
      <g opacity={out*.94}>
        {[-20,-9,9,20].map(dx=><g key={dx}>
          <path d={`M${678+dx-2.7} 425h5.4m-2.7-2.7v5.4`} stroke={red} strokeWidth="1.6"/>
          <path d={`M${678+dx-2.7} 456h5.4`} stroke={blue} strokeWidth="1.6"/>
        </g>)}
      </g>
    </g>
    <g transform="translate(856 167)" opacity={ease(t,18.2,20.1)}>
      <path d="M-22 2H335L350 17V390H-22Z" fill="url(#iv-glass)"/>
      <path d="M-19 5H333l13 13V386" fill="none" stroke="#678781" strokeWidth="1.2"/>
      <path d="M-1 58H318" stroke="#50726E" strokeWidth="1"/>
      <Label x={0} y={37} size={23} bold color="#EEEEDD">输出电位</Label>
      {t<22?<g opacity={outputDraw}>
        <Label x={5} y={119} size={32} color="#E1EBDD">共同的漏极</Label>
        <path d="M6 143h206" stroke={ochre} strokeWidth="3"/>
        <Label x={3} y={186} size={21} color="#BBD3C7">输出端带有电容</Label>
        <Label x={3} y={272} size={18} color="#BBD3C7">本次演示从电容放空开始</Label>
      </g>:<g>
        <g opacity={started}>
          <Label x={4} y={129} size={59} color={out>.82?'#FFBCA2':out<.15?'#93D6DD':'#DFEADD'} bold>{t<23.35?'低':t>=33&&t<36.55?'高':out>.89?'高':out<.11?'低':'变化中'}</Label>
          {((t>27.8&&t<36.55)||t>40.6)&&<Label x={86} y={123} size={23} color={out>.5?'#FFBCA2':'#93D6DD'}>{out>.5?'逻辑 1':'逻辑 0'}</Label>}
        </g>
        <rect x="12" y="193" width="296" height="157" fill="url(#iv-glass-grid)"/>
        <Wire d="M12 195v155h296" color="#77948E" width={1.8}/>
        <path d="M12 209h296" stroke="#79928B" strokeDasharray="4 6"/>
        <Label x={7} y={185} size={16} color="#DAB48B">VDD</Label><Label x={2} y={357} size={16} color="#B5D9D7" align="end">0</Label>
        <g opacity=".18"><Wire d={trace} color="#C2F1D2" width={9}/></g><Wire d={trace} color="#CBF1CD" width={3.6}/>
        <circle cx={12+(Math.min(45.5,t)-22)/23.5*traceW} cy={350-141*out} r="5.7" fill="#F9F3C9"/>
        <Label x={308} y={377} size={16} color="#B9D3C7" align="end">时间 →</Label>
      </g>}
    </g>
  </g>;
}

function wave(u:number,delay:number) {
  return ease(u,.18+delay-.014,.18+delay+.014)-ease(u,.47+delay-.014,.47+delay+.014)+ease(u,.75+delay-.014,.75+delay+.014);
}
function Waves({t}:{t:number}) {
  const simplify=ease(t,52,54.15);
  const span=840,base=130;
  const offset=.068;
  const show=ease(t,46.15,51.85);
  const waveform=(output:boolean)=>Array.from({length:401},(_,i)=>{
    const u=i/400*show;
    const val=output?1-wave(u,offset):wave(u,0);
    return (i?'L':'M')+(base+u*span).toFixed(2)+' '+((output?281:116)-61*val).toFixed(2);
  }).join('');
  const x1=base+.47*span, x2=x1+offset*span;
  const timeMark=ease(t,49.9,51.0);
  return <g><Header kicker="从电路到逻辑" name={t<52?'翻转，需要一点时间':'把这对晶体管画成一个符号'}/>
    <g transform={`translate(${79+391*simplify} ${193+42*simplify}) scale(${1-.24*simplify})`}>
      <rect x={base} y="30" width={span} height="277" fill="#E7EEE6"/><rect x={base} y="30" width={span} height="277" fill="url(#iv-fine-grid)"/>
      <Label x={0} y={92} size={29} bold>输入</Label><Label x={0} y={257} size={29} bold>输出</Label>
      {[55,116,220,281].map((y,i)=><g key={y}>
        <path d={`M${base} ${y}h${span}`} stroke={rule} strokeDasharray="4 7"/>
        <Label x={base-12} y={y+6} size={16} color={i%2?blue:red} align="end">{i%2?'0':'1'}</Label>
      </g>)}
      <Wire d={waveform(false)} color="#24454A" width={4.4}/><Wire d={waveform(true)} color="#276B69" width={4.4}/>
      {show<1&&[false,true].map(isOut=>{
        const value=isOut?1-wave(show,offset):wave(show,0);
        return <circle key={String(isOut)} cx={base+span*show} cy={(isOut?281:116)-61*value} r="6" fill={value>.5?red:blue}/>;
      })}
      <g opacity={timeMark}>
        <path d={`M${x1} 86v99m${x2-x1} -21v87`} stroke={ochre} strokeWidth="2" strokeDasharray="4 4"/>
        <path d={`M${x1} 174h${x2-x1}m-6-5 6 5-6 5 M${x1+6} 169l-6 5 6 5`} stroke={ink} fill="none" strokeWidth="1.7"/>
        <circle cx={x1} cy="85.5" r="4.5" fill={ochre}/><circle cx={x2} cy="250.5" r="4.5" fill={ochre}/>
        <Label x={x2+13} y={179} size={19}>传播延迟</Label>
      </g>
      <path d={`M${base} 320h${span}l-12-6m12 6-12 6`} stroke={ink} fill="none" strokeWidth="2"/>
      <Label x={base+span} y={353} size={18} align="end" color={muted}>时间（示意）</Label>
    </g>
    <g transform="translate(65 261)" opacity={simplify}>
      <path d="M20 105h65m0-82 139 82-139 82Z" fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round"/>
      <circle cx="238" cy="105" r="13" fill={paper} stroke={ink} strokeWidth="5"/>
      <path d="M252 105h56" fill="none" stroke={ink} strokeWidth="5"/>
      <Label x={17} y={83} size={19} color={muted}>输入</Label><Label x={278} y={83} size={19} color={muted}>输出</Label>
      <Label x={156} y={248} size={27} align="middle" bold>反相器</Label>
    </g>
  </g>;
}

export function ArtInvert({t}:{t:number}) {
  const cross=ease(t,11.85,12.5);
  const toWave=ease(t,45.85,46.5);
  return <svg viewBox="0 0 1280 720" width="100%" height="100%" style={{display:'block',fontFamily:font,background:paper}} fill={ink}>
    <Materials/>
    <rect width="1280" height="720" fill={paper}/>
    {t<12.5&&<g opacity={1-cross}><PChannel t={t}/></g>}
    {t>=11.85&&t<46.5&&<g opacity={cross*(1-toWave)}><Bench t={t}/></g>}
    {t>=45.85&&<g opacity={toWave}><Waves t={t}/></g>}
  </svg>;
}
