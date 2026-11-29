import type {ReactNode} from 'react';

const paper = '#f4efe4';
const ink = '#193b3b';
const orange = '#c85a38';
const green = '#357669';
const faint = '#a2aaa0';
const notation = '"Consolas","Microsoft YaHei",sans-serif';

function ease(t:number, start:number, end:number) {
  const v = Math.max(0,Math.min(1,(t-start)/(end-start)));
  return v*v*(3-2*v);
}

function Note({x,y,children,size=21,fill=ink,anchor='start',weight=500}:{x:number;y:number;children:ReactNode;size?:number;fill?:string;anchor?:'start'|'middle'|'end';weight?:number}) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={fill} fontWeight={weight}>{children}</text>;
}

function Wire({d,color=ink,width=3,fade=1,dash}:{d:string;color?:string;width?:number;fade?:number;dash?:string}) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={fade} strokeDasharray={dash}/>;
}

function Ground({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}><Wire d="M-16 0h32m-26 7h20m-14 7h8" width={2.6}/></g>;
}

// A digital-logic MOS symbol, with the inversion bubble only on the P gate.
function Device({y,p=false,on}:{y:number;p?:boolean;on:number}) {
  return <g transform={`translate(540 ${y})`}>
    <Wire d="M0 -53v16h-18m18 90V37h-18"/>
    <Wire d="M-19 -37v20m0 6v22m0 6v20" width={4}/>
    <Wire d="M-32 -32v64" width={3}/>
    <Wire d={p?'M-96 0h48':'M-96 0h64'}/>
    {p && <circle cx="-40" cy="0" r="7" fill={paper} stroke={ink} strokeWidth="2.6"/>}
    <Wire d="M0 -53v16h-19v74H0v16" color={p?green:orange} width={5.5} fade={on}/>
  </g>;
}

function Switch({high}:{high:number}) {
  const x=149+79*high;
  return <g>
    <Note x={188} y={272} size={22} anchor="middle">输入</Note>
    <rect x="90" y="293" width="195" height="53" rx="24" fill="#d7d4c6" stroke="#858d83" strokeWidth="2"/>
    <rect x="111" y="308" width="153" height="22" rx="11" fill="#415351"/>
    <rect x={x-25} y="297" width="50" height="45" rx="10" fill="#ece7d6" stroke={ink} strokeWidth="2.3"/>
    {[-7,0,7].map(v=><Wire key={v} d={`M${x+v} 308v21`} color="#a7a398" width={1.5}/>)}
    <Note x={146} y={375} size={19} anchor="middle" fill={high>.5?'#77847d':green}>低</Note>
    <Note x={227} y={375} size={19} anchor="middle" fill={high>.5?ink:'#77847d'}>高</Note>
  </g>;
}

function Gauge({voltage}:{voltage:number}) {
  const x=981,y=349;
  const angle=(153-voltage*126)*Math.PI/180;
  return <g>
    <rect x="818" y="155" width="327" height="278" rx="15" fill="#d9d4c5" stroke="#66736a" strokeWidth="2"/>
    <rect x="826" y="162" width="311" height="264" rx="12" fill="#e7e2d1" stroke="#a8a897"/>
    <path d="M844 188q137-28 274 0v135q-137 34-274 0z" fill="#f7f2df" stroke="#879284" strokeWidth="1.5"/>
    <Note x={981} y={216} size={18} anchor="middle" fill="#53685e">A 点电压</Note>
    {Array.from({length:23},(_,i)=>{
      const phi=(153-i*126/22)*Math.PI/180;
      const major=i%11===0;
      const r=109,s=major?91:101;
      return <line key={i} x1={x+r*Math.cos(phi)} y1={y-r*Math.sin(phi)} x2={x+s*Math.cos(phi)} y2={y-s*Math.sin(phi)} stroke={major?ink:faint} strokeWidth={major?2.3:1.3}/>;
    })}
    <text x="867" y="280" fill="#607469" fontSize="16">低</text><text x="1080" y="280" fill="#607469" fontSize="16">高</text>
    <Wire d={`M${x} ${y} L${x+105*Math.cos(angle)} ${y-105*Math.sin(angle)}`} color={orange} width={3}/>
    <circle cx={x} cy={y} r="7" fill={ink}/>
    <Wire d="M927 390h108" width={1.2} color="#a2a89a"/>
    {[841,1122].map(a=><g key={a}><circle cx={a} cy="407" r="4" fill="#9a9d90"/><Wire d={`M${a-2} 409l4-4`} width={1} color="#56675b"/></g>)}
  </g>;
}

function Peek({t}:{t:number}) {
  const zoom=ease(t,.35,2.75);
  const x=557-17*zoom,y=305+108*zoom,k=1.03-.82*zoom;
  return <g opacity={1-ease(t,1.65,3.65)} transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x="-207" y="-85" width="414" height="170" rx="13" fill="#fff9e9" stroke="#596e62" strokeWidth="2"/>
    <path d="M-182 0h364v55h-364z" fill="#e9cfab"/>
    <path d="M-182 0h66v21h-66z M116 0h66v21h-66z" fill="#a1c5c1"/>
    <path d="M-117 0h234" fill="none" stroke="#216c77" strokeWidth="7"/>
    <path d="M-114 -9h228" stroke="#fffdf0" strokeWidth="5"/>
    <rect x="-110" y="-31" width="220" height="18" rx="2" fill="#ce9d66"/>
    <Note x={-150} y={-13} size={17} anchor="middle">源</Note><Note x={150} y={-13} size={17} anchor="middle">漏</Note>
    <Note x={0} y={40} size={18} anchor="middle">电子沟道</Note>
  </g>;
}

// Both edges belong to the same input transition. Their 50% crossings are marked.
function DelayTrace({t}:{t:number}) {
  const grow=ease(t,29.4,32.1);
  const mark=ease(t,32.0,33.5);
  return <g>
    <rect x="745" y="136" width="451" height="342" rx="14" fill="#203e3a"/>
    <rect x="755" y="146" width="431" height="322" rx="10" fill="#244742" stroke="#567466" strokeWidth="1.2"/>
    <Note x={782} y={190} size={19} fill="#e1e5cd">把刚才那一下放慢</Note>
    {Array.from({length:12},(_,i)=><Wire key={i} d={`M${796+i*33} 217v184`} color="#638276" width={1} fade={.42}/>)}
    {Array.from({length:6},(_,i)=><Wire key={i} d={`M795 ${219+i*34}h364`} color="#638276" width={1} fade={.42}/>)}
    <Note x={783} y={245} size={15} fill="#dce2cc">输入</Note><Note x={783} y={337} size={15} fill="#ffc6a4">输出 A</Note>
    <svg x="830" y="200" width={Math.max(.01,324*grow)} height="209" viewBox={`0 0 ${Math.max(.01,324*grow)} 209`} overflow="hidden">
      <path d="M0 79h94c9 0 10-2 13-27s6-27 13-27h206" stroke="#c5d8ad" fill="none" strokeWidth="3.7"/>
      <path d="M0 117h153c9 0 10 2 13 27s6 27 13 27h149" stroke="#f6996e" fill="none" strokeWidth="3.7"/>
    </svg>
    <g opacity={mark}>
      <Wire d="M937 252v147m59-55v55" color="#d4d7b8" dash="3 6" width={1.4}/>
      <circle cx="937" cy="252" r="4.5" fill="#c5d8ad"/><circle cx="996" cy="344" r="4.5" fill="#f6996e"/>
      <Wire d="M937 403h59m-59-6v12m59-12v12" width={1.6} color="#e7dcb2"/>
      <Note x={968} y={440} size={17} anchor="middle" fill="#ebdfbc">传播延迟</Note>
    </g>
  </g>;
}

function LogicGates({t}:{t:number}) {
  const more=ease(t,39.3,42.6);
  const x1=433-180*more;
  const spacing=328;
  return <g>
    {[0,1,2].map((i)=>{
      const x=x1+i*spacing,show=i===0?1:ease(t,39.2+i*.65,40.8+i*.65);
      const xout=x+150;
      return <g key={i} opacity={show}>
        {(i===0)&&<Wire d={`M${x-115} 320h115`}/>}
        <path d={`M${x} 246 L${x+112} 320 L${x} 394 Z`} fill="#e8e8d9" stroke={ink} strokeWidth="4" strokeLinejoin="round"/>
        <circle cx={x+124} cy="320" r="11" fill={paper} stroke={ink} strokeWidth="3.5"/>
        <Wire d={`M${x+136} 320h${i<2?14+178*more:55}`}/>
        <circle cx={xout} cy="320" r={i===0?8:6} fill={i===0?orange:green}/>
        <text x={xout+3} y="295" textAnchor="middle" fontFamily={notation} fontSize="23" fontWeight="700" fill={i===0?orange:ink}>{['A','B','C'][i]}</text>
      </g>;
    })}
    <g opacity={1-more}><Note x={487} y={472} anchor="middle" size={22}>一对管子</Note><Wire d="M432 427v8h114v-8" width={1.5} color={faint}/></g>
  </g>;
}

export function BenchPair({t}:{t:number}) {
  const pVisible=ease(t,9.15,11.8);
  const first=ease(t,2.7,5.8);
  const charge=ease(t,15.65,18.5);
  const discharge=ease(t,20.25,22.15);
  const voltage=(1-first)+charge-discharge;
  const high = 1-ease(t,6.25,7.25)+ease(t,10.7,11.45)-ease(t,15.35,15.8)+ease(t,19.95,20.38);
  const upper=ease(t,15.48,15.95)*(1-ease(t,19.93,20.36));
  const lower=high;
  const connected=ease(t,11.65,12.6);
  const chart=ease(t,28.65,29.65);
  const diagram=1-ease(t,37.65,39.55);
  const circuitScale=.985+.015*ease(t,1,4)-.105*ease(t,37.65,39.55);
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',fontFamily:'"Microsoft YaHei","DengXian",sans-serif',background:paper}}>
    <defs>
      <pattern id="bench-pair-fibres" width="19" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="1" r=".65" fill="#9c967e"/><path d="M10 11h2" stroke="#b2ab92" strokeWidth=".55"/></pattern>
    </defs>
    <rect width="1280" height="720" fill={paper}/><rect width="1280" height="620" fill="url(#bench-pair-fibres)" opacity=".22"/>
    <g opacity={diagram}>
      <g opacity={1-chart}><Gauge voltage={voltage}/></g>
      {chart>0&&<g opacity={chart}><DelayTrace t={t}/></g>}
      <g transform={`translate(560 317) scale(${circuitScale}) translate(-560 -317)`}>
        <g opacity={.2+.8*ease(t,.9,2.6)}>
          <Wire d="M540 319h157v77m0 13v74" width={2.8}/>
          <Wire d="M678 396h38m-38 13h38" width={3.5}/>
          <Wire d="M678 396h38" width={5} color={orange} fade={voltage}/>
          <Ground x={697} y={483}/>
          <Note x={696} y={525} size={16} anchor="middle" fill="#63756a">输出电容</Note>
          <Wire d="M540 319v41m0 106v41"/>
          <Ground x={540} y={507}/>
          <Device y={413} on={lower}/>
          <Note x={572} y={448} size={18} fill={ink}>N 沟道</Note>
          <Wire d="M540 319v41m0 106v39" color={orange} width={4.3} fade={lower*(.22+.73*(1-charge+discharge))}/>
          <circle cx="615" cy="319" r="11" fill={paper} stroke={orange} strokeWidth="2"/>
          <circle cx="615" cy="319" r="5.5" fill={orange}/>
          <text x="615" y="293" textAnchor="middle" fontFamily={notation} fontWeight="700" fontSize="29" fill={orange}>A</text>
          <g opacity={ease(t,6.0,6.8)*(1-ease(t,10.3,11.1))}>
            <Wire d="M554 463q35 44 69 47" color="#889586" width={1.6}/>
            <Note x={619} y={545} anchor="middle" size={17} fill="#586f61">先只看下管</Note>
          </g>
          <g opacity={pVisible}>
            <Wire d="M540 112v40m0 106v61"/>
            <Wire d="M520 110h40" width={4}/>
            <Note x={540} y={89} size={18} anchor="middle">电源</Note>
            <Device y={205} p on={upper}/>
            <Note x={572} y={212} size={18}>P 沟道</Note>
            <Wire d="M540 112v40m0 106v61h66" color={green} width={4.3} fade={upper}/>
          </g>
          <Wire d="M444 413h-73v-94h-86" color={ink}/>
          <g opacity={connected}><Wire d="M371 319V205h73"/><circle cx="371" cy="319" r="4.5" fill={ink}/></g>
          <Switch high={high}/>
          <g opacity={ease(t,22.7,24.1)*(1-ease(t,28.6,29.5))}>
            <Wire d="M110 414h150m-150 87h150" color={faint} width={1.2}/>
            <Note x={185} y={444} anchor="middle" size={17} fill="#4a6659">输入低，A 高</Note>
            <Note x={185} y={481} anchor="middle" size={17} fill="#4a6659">输入高，A 低</Note>
            <g opacity={ease(t,25.85,26.65)}><Note x={185} y={543} anchor="middle" size={23}>反相器</Note></g>
          </g>
        </g>
      </g>
      {(t<3.65)&&<Peek t={t}/>}
    </g>
    {t>37.65&&<g opacity={ease(t,37.65,39.55)}><LogicGates t={t}/></g>}
  </svg>;
}
