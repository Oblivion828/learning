import type {ReactNode} from 'react';

const paper='#F6F3E9';
const ink='#112F34';
const low='#126A83';
const high='#B95233';
const gold='#BA8A39';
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
  return <g><path d="M63 43h29" stroke={gold} strokeWidth="4"/><Letter x={105} y={49} size={18} color={muted}>{small}</Letter><path d="M63 139H1217" stroke="#C8C8B6" strokeWidth="1.3"/><Letter x={60} y={116} size={48} bold>{title}</Letter></g>;
}
function Engraving(){
  return <defs>
    <linearGradient id="rg-screen" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#163B40"/><stop offset="1" stopColor="#0B2C33"/></linearGradient>
    <linearGradient id="rg-plate" x1=".3" y1="0" x2=".65" y2="1"><stop stopColor="#FAF8EB"/><stop offset="1" stopColor="#DCE5DC"/></linearGradient>
    <linearGradient id="rg-wafer" x1="0" y1=".1" x2="1" y2=".85"><stop stopColor="#607C81"/><stop offset=".22" stopColor="#C6CDD5"/><stop offset=".43" stopColor="#89AEB2"/><stop offset=".62" stopColor="#DEBD9F"/><stop offset=".81" stopColor="#9296AD"/><stop offset="1" stopColor="#658B87"/></linearGradient>
    <linearGradient id="rg-probe" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F6EED4"/><stop offset=".26" stopColor="#9AABA5"/><stop offset=".60" stopColor="#60767A"/><stop offset="1" stopColor="#E2C297"/></linearGradient>
    <pattern id="rg-scribe" width="47" height="42" patternUnits="userSpaceOnUse" patternTransform="translate(-1 -9)">
      <rect x="2" y="2" width="42" height="37" fill="none" stroke="#254C4F" strokeWidth="1" opacity=".65"/>
      <path d="M6 7h16v8H6Z m19 0h12v22H25Z M7 18h13v15H7Z" fill="#293F4B" opacity=".24"/>
      <path d="M9 20v10m3-10v10m3-10v10m12-19h9m-9 3h9m-9 3h9" stroke="#DBE1C7" opacity=".55" strokeWidth="1"/>
    </pattern>
    <pattern id="rg-glass-grid" width="43" height="22" patternUnits="userSpaceOnUse"><path d="M43 0H0V22" fill="none" stroke="#547570" strokeWidth=".72"/><circle cx="21.5" cy="11" r=".7" fill="#738C81" opacity=".6"/></pattern>
  </defs>;
}
const xs=[72,403,734,1065];
const gateXs=[198,529,860];
function Gate({x,activity}:{x:number;activity:number}){
  return <g transform={`translate(${x} 78)`}>
    <path d="M0-44 82 0 0 44Z" stroke={ink} strokeWidth="3.5" fill="url(#rg-plate)" strokeLinejoin="round"/>
    <path d="M4-37 73 0 4 37Z" fill={gold} opacity={activity*.66}/>
    <circle cx="91" r="8.5" fill={paper} stroke={ink} strokeWidth="3.2"/>
  </g>;
}
function RingDrawing({t,q,live=false,guided=false}:{t:number;q:number;live?:boolean;guided?:boolean}){
  const active=mod(Math.floor(q),3);
  const appear=guided?1:ease(t,.1,.9);
  const feedback=guided?.935+.065*ease(t,.15,1.15):ease(t,1.4,3.7);
  const pulse=Math.sin(Math.PI*mod(q,1))**.6;
  const col=(i:number)=>live?levelColor(bit(q,i%3)):ink;
  return <g opacity={appear}>
    <path d="M1065 78H1100Q1118 78 1118 96v59q0 18-18 18H35q-18 0-18-18V96q0-18 18-18h37"
      fill="none" stroke={col(0)} strokeWidth="3.1" pathLength="1" strokeDasharray="1" strokeDashoffset={1-feedback}/>
    <g opacity={feedback}><path d="m516 166-12 7 12 7" fill="none" stroke={col(0)} strokeWidth="3"/><Letter x={568} y={201} size={17} anchor="middle" color={muted}>反馈连线</Letter></g>
    {gateXs.map((x,i)=><g key={x} opacity={guided?1:ease(t,i*.25,i*.25+.65)}>
      <path d={`M${xs[i]} 78H${x}`} fill="none" stroke={col(i)} strokeWidth="3.4"/>
      <path d={`M${x+100} 78H${xs[i+1]}`} fill="none" stroke={col(i+1)} strokeWidth="3.4"/>
      <Gate x={x} activity={live&&active===i?pulse:0}/>
      <Letter x={x+27} y={140} size={17} color={muted} anchor="middle">第 {i+1} 级</Letter>
    </g>)}
    {xs.map((x,i)=><g key={x}>
      {live&&<circle cx={x} cy="78" r={12+3*pulse} fill="none" stroke={col(i)} strokeWidth="1.4" opacity={active===((i+2)%3)?.72:.16}/>}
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
    <path d="M64 395H1198L1216 413V614H64Z" fill="url(#rg-screen)"/><path d="M68 399H1196l16 16" stroke="#63867D" strokeWidth="1.2" fill="none"/>
    <rect x="165" y="439" width="842" height="151" fill="url(#rg-glass-grid)"/>
    <Letter x={87} y={424} size={17} color="#C6DBC9">起振后的三个节点 · 逻辑示意慢放</Letter>
    {[0,1,2].map(i=>{
      const y=459+58*i,val=bit(q,i),sy=(v:boolean)=>y+(v?-12:9);const c=levelColor(val);
      return <g key={i}>
        <path d={`M165 ${y+9}H1000`} stroke="#6E8F86" strokeDasharray="3 6"/><Letter x={89} y={y+7} number size={24} color="#E1EADB" bold>{['A','B','C'][i]}</Letter>
        <path d={stepPath(i,start,end,px,sy)} fill="none" stroke="#BEE6CC" strokeWidth="7" opacity=".12" strokeLinejoin="round"/>
        <path d={stepPath(i,start,end,px,sy)} fill="none" stroke="#BEE6CC" strokeWidth="2.9" strokeLinejoin="round"/>
        <circle cx={px(q)} cy={sy(val)} r="5.7" fill={c} stroke="#EFF4DF" strokeWidth="1.8"/><Letter x={1031} y={y+8} size={22} color={val?'#F5BB9C':'#99D8DC'} bold>{val?'1 · 高':'0 · 低'}</Letter>
      </g>;
    })}
    <path d={`M${px(q)} 433V595`} stroke="#E4C68D" opacity=".75" strokeDasharray="4 6"/>
  </g>;
}
function LoopShot({t,guided}:{t:number;guided:boolean}){
  const q=Math.max(0,(t-12.7)/1.2);
  const live=t>=12.7;
  const qIn=ease(t,3.6,4.3)*(1-ease(t,8.7,9.4));
  return <g>
    <Header small="环形振荡器" title={t<9?'把输出接回输入，会怎样？':'一次翻转，沿着环走'}/>
    <g transform={`translate(64 ${170+(guided?104*(1-ease(t,.35,1.8)):0)})`}><RingDrawing t={t} q={q} live={live} guided={guided}/></g>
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
    <g>
      <rect x={xx(0)} y="256" width={Math.max(0,Math.min(3,q))*136} height="154" fill="#E7CBBA" opacity=".58"/>
      <rect x={xx(3)} y="256" width={Math.max(0,Math.min(3,q-3))*136} height="154" fill="#C4DCD9" opacity=".73"/>
      {[268,305,342,379].map(y=><path key={y} d={`M${xx(-.4)} ${y} H${xx(6.85)}`} stroke="#B5C0B5" strokeWidth=".8" strokeDasharray="2 7"/>)}
    </g>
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
    <Letter x={144} y={486} size={19} color={muted}>一格 ≈ 一级的平均传播延迟</Letter>
    <g opacity={ease(t,5.7,6.6)}>
      <path d="M68 509H1191" stroke="#A4ADA1"/><path d="M68 509h207" stroke={gold} strokeWidth="3"/>
      <text x="143" y="587" fill={ink} fontFamily="Georgia, 'Times New Roman', serif" fontSize="68" opacity={whole}><tspan fontStyle="italic">T</tspan> ≈ 6<tspan fontStyle="italic">t</tspan><tspan fontSize="31" dy="10">pd</tspan></text>
      <g opacity={whole}><path d="M459 537v54" stroke="#B8BCAF"/><Letter x={495} y={560} size={22} bold>三级反相器</Letter><Letter x={495} y={590} size={19} color={muted}>取相同的平均单级延迟</Letter></g>
    </g>
  </g>;
}
function Pair({x,show}:{x:number;show:number}){
  return <g transform={`translate(${x} 0)`} opacity={show}>
    <rect x="0" y="0" width="160" height="162" rx="2" fill="url(#rg-plate)" stroke={rule}/>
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
      <circle cx="180" cy="206" r="184" fill="url(#rg-wafer)"/>
      <circle cx="180" cy="206" r="184" fill="url(#rg-scribe)"/>
      {Array.from({length:11},(_,i)=><g key={i}>
        <path d={`M${i*47-48} 0V413 M-18 ${i*42-9}H393`} stroke={ink} strokeOpacity=".30" strokeWidth="2"/>
      </g>)}
      <rect x="140" y="159" width="46" height="41" fill="#F4C56D" stroke={ink} strokeWidth="1.5"/>
      <rect x="156" y="171" width="11" height="10" fill={gold} stroke={ink}/>
    </g>
    <path d="m162 175 50-77 39-24 3 7-26 29-66 65" fill="url(#rg-probe)" stroke={ink} strokeWidth="1.7"/>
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
export function ArtRing({t,guided=false}:{t:number;guided?:boolean}){
  const toPeriod=ease(t,22.8,23.35),toClose=ease(t,35.8,36.35);
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',background:paper}}>
    <Engraving/>
    <rect width="1280" height="720" fill={paper}/>
    {toPeriod<1&&<g opacity={1-toPeriod}><LoopShot t={t} guided={guided}/></g>}
    {toPeriod>0&&toClose<1&&<g opacity={toPeriod*(1-toClose)}><PeriodShot t={Math.max(0,t-23)}/></g>}
    {toClose>0&&<g opacity={toClose}><Closing t={Math.max(0,t-36)}/></g>}
  </svg>;
}
