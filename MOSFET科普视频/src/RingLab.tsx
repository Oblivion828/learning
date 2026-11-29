import type {ReactNode} from 'react';

const paper='#FBF7ED';
const ink='#182C35';
const low='#1769AE';
const high='#CF5936';
const gold='#D99A26';
const muted='#58686A';
const rule='#BBC0B3';
const font='"Microsoft YaHei","Segoe UI",sans-serif';
const mono='"Cascadia Mono","Consolas","Microsoft YaHei",monospace';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const mod=(x:number,n:number)=>((x%n)+n)%n;
function ease(t:number,a:number,b:number){
  const v=clamp((t-a)/(b-a));return v*v*(3-2*v);
}
// One unit of q is one gate delay. B(q)=!A(q-1), C(q)=!B(q-1), A(q)=!C(q-1).
function bit(q:number,node:number){
  const a=mod(Math.floor((q-node)/3),2)===0;
  return node===1?!a:a;
}
const levelColor=(v:boolean)=>v?high:low;
function Letter({x,y,children,size=20,color=ink,bold=false,anchor='start',number=false}:{x:number;y:number;children:ReactNode;size?:number;color?:string;bold?:boolean;anchor?:'start'|'middle'|'end';number?:boolean}){
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={bold?740:480} fontFamily={number?mono:font}>{children}</text>;
}
function Header({small,title}:{small:string;title:string}){
  return <g><path d="M62 48H98" stroke={gold} strokeWidth="4"/><Letter x={111} y={55} size={18} color={muted} bold>{small}</Letter><Letter x={59} y={122} size={48} bold>{title}</Letter></g>;
}
const xs=[72,403,734,1065];
const gateXs=[198,529,860];
function Gate({x,activity}:{x:number;activity:number}){
  return <g transform={`translate(${x} 78)`}>
    <path d="M0-44 82 0 0 44Z" stroke={ink} strokeWidth="3.5" fill={paper} strokeLinejoin="round"/>
    <path d="M4-37 73 0 4 37Z" fill={gold} opacity={activity*.58}/>
    <circle cx="91" r="8.5" fill={paper} stroke={ink} strokeWidth="3.2"/>
  </g>;
}
function RingDrawing({t,q,live=false}:{t:number;q:number;live?:boolean}){
  const active=mod(Math.floor(q),3);
  const appear=ease(t,.1,.9);
  const feedback=ease(t,1.4,3.7);
  const pulse=Math.sin(Math.PI*mod(q,1))**.6;
  const col=(i:number)=>live?levelColor(bit(q,i%3)):ink;
  return <g opacity={appear}>
    <path d="M1065 78H1100Q1118 78 1118 96v59q0 18-18 18H35q-18 0-18-18V96q0-18 18-18h37"
      fill="none" stroke={col(0)} strokeWidth="3.1" pathLength="1" strokeDasharray="1" strokeDashoffset={1-feedback}/>
    <g opacity={feedback}><path d="m516 166-12 7 12 7" fill="none" stroke={col(0)} strokeWidth="3"/><Letter x={568} y={201} size={17} anchor="middle" color={muted}>反馈连线</Letter></g>
    {gateXs.map((x,i)=><g key={x} opacity={ease(t,i*.25,i*.25+.65)}>
      <path d={`M${xs[i]} 78H${x}`} fill="none" stroke={col(i)} strokeWidth="3.4"/>
      <path d={`M${x+100} 78H${xs[i+1]}`} fill="none" stroke={col(i+1)} strokeWidth="3.4"/>
      <Gate x={x} activity={live&&active===i?pulse:0}/>
      <Letter x={x+27} y={140} size={17} color={muted} anchor="middle">第 {i+1} 级</Letter>
    </g>)}
    {xs.map((x,i)=><g key={x}>
      <circle cx={x} cy="78" r="7" fill={col(i)}/>
      <Letter x={x} y={29} size={24} anchor="middle" number bold color={col(i)}>{['A','B','C','A'][i]}{live?` · ${bit(q,i%3)?1:0}`:''}</Letter>
    </g>)}
  </g>;
}
// Piecewise ideal logic waveform. All traces and the highlighted node use bit().
function stepPath(node:number,lo:number,hi:number,sx:(q:number)=>number,sy:(v:boolean)=>number){
  let d=`M${sx(lo)} ${sy(bit(lo,node))}`;
  for(let k=Math.floor(lo)+1;k<=hi;k++){
    if(bit(k-.001,node)!==bit(k,node)) d+=`H${sx(k)}V${sy(bit(k,node))}`;
  }
  return d+`H${sx(hi)}`;
}
function Readouts({q}:{q:number}){
  const start=q-6.75,end=q,px=(u:number)=>175+(u-start)*117;
  return <g>
    <Letter x={67} y={418} size={17} color={muted} bold>起振后的三个节点 · 逻辑示意慢放</Letter>
    {[0,1,2].map(i=>{
      const y=459+58*i,val=bit(q,i),sy=(v:boolean)=>y+(v?-12:9);const c=levelColor(val);
      return <g key={i}>
        <path d={`M165 ${y+9}H1000`} stroke={rule} strokeDasharray="3 6"/><Letter x={89} y={y+7} number size={24} bold>{['A','B','C'][i]}</Letter>
        <path d={stepPath(i,start,end,px,sy)} fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round"/>
        <circle cx={px(q)} cy={sy(val)} r="5.7" fill={c}/><Letter x={1031} y={y+8} size={22} color={c} bold>{val?'1 · 高':'0 · 低'}</Letter>
      </g>;
    })}
    <path d={`M${px(q)} 433V595`} stroke={gold} opacity=".7" strokeDasharray="4 6"/>
  </g>;
}
function LoopShot({t}:{t:number}){
  const q=Math.max(0,(t-12.7)/1.2);
  const live=t>=12.7;
  const qIn=ease(t,3.6,4.3)*(1-ease(t,8.7,9.4));
  return <g>
    <Header small="环形振荡器" title={t<9?'把输出接回输入，会怎样？':'一次翻转，沿着环走'}/>
    <g transform="translate(64 170)"><RingDrawing t={t} q={q} live={live}/></g>
    <g opacity={qIn}>
      <path d="M90 470h340" stroke={rule} strokeWidth="2"/>
      <Letter x={458} y={480} size={31} bold>假设 A 是 1</Letter><Letter x={686} y={480} size={31} color={high} bold>绕一圈呢？</Letter>
      <path d="M908 470h290" stroke={rule} strokeWidth="2"/>
    </g>
    <g opacity={ease(t,8.9,9.55)*(1-ease(t,12.25,12.8))}>
      <Letter x={111} y={459} size={25} bold>供电接通</Letter><Letter x={356} y={459} size={25} bold>足够的环路增益</Letter><Letter x={735} y={459} size={25} bold>微小扰动</Letter>
      <path d="M113 478h156m85 0h290m90 0h148" stroke={gold} strokeWidth="3"/>
      <path d="M968 455h25l7-3 8 6 9-10 8 14 8-18 8 24 10-32 10 38 7-19h62" stroke={high} strokeWidth="2.5" fill="none"/>
    </g>
    {live&&<g opacity={ease(t,12.65,13.35)}><Readouts q={q}/></g>}
  </g>;
}

function Dimension({x1,x2,y,label,color,show}:{x1:number;x2:number;y:number;label:string;color:string;show:number}){
  return <g opacity={show}>
    <path d={`M${x1} ${y-7}v14m0-7H${x2}m0-7v14`} stroke={color} strokeWidth="2.3" fill="none"/>
    <rect x={(x1+x2)/2-99} y={y-15} width="198" height="28" fill={paper}/>
    <Letter x={(x1+x2)/2} y={y+6} size={20} color={color} anchor="middle" bold>{label}</Letter>
  </g>;
}
function PeriodShot({t}:{t:number}){
  const q=t<6?3*ease(t,.2,5.6):3+3.65*ease(t,6,11.5);
  const xx=(u:number)=>143+u*136;const yy=(v:boolean)=>v?290:390;
  const whole=ease(t,9.6,11.5);
  return <g>
    <Header small="观察同一个节点 A" title={t<6?'绕一圈，只翻转一次':'两圈，才回到原来的电平'}/>
    <path d="M67 421H1179m-11-5 11 5-11 5" fill="none" stroke={ink} strokeWidth="2"/>
    <Letter x={1180} y={453} size={17} anchor="end" color={muted}>时间</Letter>
    <Letter x={65} y={284} size={21} color={high} bold>1</Letter><Letter x={65} y={391} size={21} color={low} bold>0</Letter>
    {[0,1,2,3,4,5,6].map(i=><g key={i}>
      <path d={`M${xx(i)} 233V427`} stroke={i%3===0?'#9EA395':rule} strokeDasharray="3 6"/>
      <Letter x={xx(i)} y={452} size={17} anchor="middle" color={muted} number>{i}</Letter>
    </g>)}
    <path d={stepPath(0,-.42,6.85,xx,yy)} stroke={rule} strokeWidth="2" fill="none" strokeDasharray="4 6"/>
    <path d={stepPath(0,-.42,q,xx,yy)} stroke={ink} strokeWidth="5" fill="none"/>
    <circle cx={xx(q)} cy={yy(bit(q,0))} r="8.5" fill={levelColor(bit(q,0))} stroke={paper} strokeWidth="3"/>
    <Dimension x1={xx(0)} x2={xx(3)} y={235} label="第一圈 · 半个周期" color={high} show={ease(t,2.55,4.9)}/>
    <Dimension x1={xx(0)} x2={xx(6)} y={178} label="两圈 · 一个周期 T" color={low} show={whole}/>
    <Letter x={144} y={486} size={19} color={muted}>横轴每一格代表一级的平均传播延迟。</Letter>
    <g opacity={ease(t,5.7,6.6)}>
      <text x="143" y="575" fill={ink} fontFamily={mono} fontSize="59" fontWeight="700" opacity={whole}>T ≈ 6t<tspan fontSize="30" dy="9">pd</tspan></text>
      <Letter x={492} y={561} size={22} color={muted}>三级反相器，取相同的平均单级延迟</Letter>
    </g>
  </g>;
}
function Pair({x,show}:{x:number;show:number}){
  return <g transform={`translate(${x} 0)`} opacity={show}>
    <rect x="0" y="0" width="160" height="162" rx="3" fill="#F3F0E5" stroke={rule}/>
    <path d="M0 79h53 M53 115V48h19 M53 115h29 M82 32v32 M82 99v32 M92 32h20V16m-9 0h18 M92 64h20v35H92 M112 79h48 M92 131h20v14m-9 0h18m-15 4h12m-9 4h6" stroke={ink} strokeWidth="2.2" fill="none"/>
    <circle cx="77" cy="48" r="5" stroke={ink} fill={paper} strokeWidth="1.8"/>
    <circle cx="53" cy="79" r="2.8" fill={ink}/><circle cx="112" cy="79" r="2.8" fill={ink}/>
    <path d="M92 32v32" stroke={high} strokeWidth="4.4"/><path d="M92 99v32" stroke={low} strokeWidth="4.4"/>
    <text x="13" y="27" fill={high} fontSize="16" fontFamily={mono}>P</text><text x="13" y="142" fill={low} fontSize="16" fontFamily={mono}>N</text>
  </g>;
}
function Die({t}:{t:number}){
  return <g transform="translate(711 148)">
    <defs><clipPath id="ring-wafer"><path d="M-4 206a184 184 0 1 1 184 184l-28-4A184 184 0 0 1-4 206Z"/></clipPath></defs>
    <g clipPath="url(#ring-wafer)">
      <circle cx="180" cy="206" r="184" fill="#DBE2DB"/>
      {Array.from({length:11},(_,i)=><g key={i}>
        <path d={`M${i*47-48} 0V413 M-18 ${i*42-9}H393`} stroke={ink} strokeOpacity=".30" strokeWidth="2"/>
      </g>)}
      <rect x="140" y="159" width="46" height="41" fill="#F4C56D" stroke={ink} strokeWidth="1.5"/>
      <rect x="156" y="171" width="11" height="10" fill={gold} stroke={ink}/>
    </g>
    <path d="m162 175 50-77 39-24 3 7-26 29-66 65" fill="#76898B" stroke={ink} strokeWidth="1.7"/>
    <path d="M252 77h69l22-23h72" stroke={ink} strokeWidth="2.6" fill="none"/>
    <Letter x={324} y={38} size={21} color={ink}>测试探针</Letter>
    <g opacity={ease(t,1,2.3)}>
      <circle cx="162" cy="175" r={9+8*((t*.65)%1)} stroke={high} fill="none" strokeWidth="2" opacity={1-(t*.65)%1}/>
      <path d="M148 182 80 246H23" stroke={ink} strokeWidth="1.5" fill="none"/>
      <rect x="19" y="244" width="132" height="32" fill={paper}/><Letter x={24} y={268} size={20} bold>片上测试结构</Letter>
    </g>
    <Letter x={49} y={434} size={17} color={muted}>晶圆探针测试示意</Letter>
  </g>;
}
function Closing({t}:{t:number}){
  const pull=ease(t,2.6,5.4);
  return <g>
    <Header small="从逻辑门回到 MOSFET" title={t<5?'三对晶体管，构成振荡核心':'用振荡频率读出门延迟'}/>
    <g transform={`translate(${224-144*pull} ${218+26*pull}) scale(${1.33-.46*pull})`}>
      {[0,1,2].map(i=><g key={i}><Pair x={i*224} show={ease(t,.05+i*.22,.62+i*.22)}/>{i<2&&<path d={`M${i*224+160} 79H${(i+1)*224}`} stroke={ink} strokeWidth="2.2" fill="none"/>}</g>)}
      <path d="M608 79h10v124H-18V79H0" fill="none" stroke={ink} strokeWidth="2" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,.5,1.95)}/>
    </g>
    <g opacity={1-ease(t,2.6,3.3)}><Letter x={637} y={539} anchor="middle" size={25} color={muted}>每一级 CMOS 反相器含 1 只 PMOS 和 1 只 NMOS</Letter></g>
    <g opacity={ease(t,4.25,5.6)}>
      <Die t={t}/>
      <Letter x={80} y={488} size={28} bold>同级数 · 同电压 · 同温度与负载</Letter>
      <Letter x={80} y={554} size={32} color={high} bold>频率更高</Letter><Letter x={250} y={554} size={28} color={muted}>→</Letter><Letter x={296} y={554} size={32} color={low} bold>平均延迟更短</Letter>
    </g>
  </g>;
}
export function RingLab({t}:{t:number}){
  const toPeriod=ease(t,22.8,23.35),toClose=ease(t,35.8,36.35);
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',background:paper}}>
    <rect width="1280" height="720" fill={paper}/>
    {toPeriod<1&&<g opacity={1-toPeriod}><LoopShot t={t}/></g>}
    {toPeriod>0&&toClose<1&&<g opacity={toPeriod*(1-toClose)}><PeriodShot t={Math.max(0,t-23)}/></g>}
    {toClose>0&&<g opacity={toClose}><Closing t={Math.max(0,t-36)}/></g>}
  </svg>;
}
