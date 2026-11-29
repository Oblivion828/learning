import type {ReactNode} from 'react';
import {Img, staticFile} from 'remotion';

const paper='#f4efe4', ink='#193b3b', ember='#c85a38', patina='#5b7266', teal='#277775', brass='#c59b58';
const font='"Microsoft YaHei","DengXian",sans-serif';
const mono='"Consolas","Courier New",monospace';
const s=(t:number,a:number,b:number)=>{const n=Math.min(1,Math.max(0,(t-a)/(b-a)));return n*n*(3-2*n)};
const mix=(a:number,b:number,v:number)=>a+(b-a)*v;
type TProp={t:number};

function L({x,y,children,size=20,color=ink,weight=500,anchor='start',family=font}:{x:number;y:number;children:ReactNode;size?:number;color?:string;weight?:number;anchor?:'start'|'middle'|'end';family?:string}){
  return <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor}>{children}</text>;
}
function BenchDefs(){return <defs>
  <linearGradient id="bs-paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fcf7ed"/><stop offset=".61" stopColor={paper}/><stop offset="1" stopColor="#ece5d7"/></linearGradient>
  <linearGradient id="bs-front" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#eee8d9"/><stop offset=".68" stopColor="#d1cbb9"/><stop offset="1" stopColor="#c0beab"/></linearGradient>
  <linearGradient id="bs-frame" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#314941"/><stop offset=".12" stopColor="#455c51"/><stop offset=".94" stopColor="#233e38"/><stop offset="1" stopColor="#718075"/></linearGradient>
  <radialGradient id="bs-glass" cx=".47" cy=".42" r=".75"><stop stopColor="#214b41"/><stop offset=".76" stopColor="#12372f"/><stop offset="1" stopColor="#0e2827"/></radialGradient>
  <linearGradient id="bs-board" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#456c58"/><stop offset="1" stopColor="#244d42"/></linearGradient>
  <linearGradient id="bs-probe" x1="0" y1=".3" x2="0" y2="1"><stop stopColor="#88978d"/><stop offset=".23" stopColor="#4f6964"/><stop offset=".69" stopColor="#243c3c"/><stop offset="1" stopColor="#58726a"/></linearGradient>
  <pattern id="bs-graph" width="38" height="28" patternUnits="userSpaceOnUse"><path d="M38 0H0v28" fill="none" stroke="#477765" strokeWidth=".8"/><circle cx="19" cy="14" r=".8" fill="#4c7864"/></pattern>
  <pattern id="bs-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#72837a" opacity=".21"/></pattern>
  <pattern id="bs-silicon" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M-2 10l12-12m-1 13l5-5" stroke="#9d8064" strokeWidth=".6" opacity=".18"/></pattern>
</defs>}
function Base({children}:{children:ReactNode}){return <svg width="100%" height="100%" viewBox="0 0 1280 720" style={{display:'block',background:paper}}>
  <BenchDefs/><rect width="1280" height="720" fill="url(#bs-paper)"/>{children}
</svg>}
function Screw({x,y}:{x:number;y:number}){return <g transform={`translate(${x} ${y})`}>
  <circle r="4.2" fill="#8c9383"/><path d="M-2 1.5l4-3" stroke="#46594e" strokeWidth="1.4"/>
</g>}
function Knob({x,y,r,angle}:{x:number;y:number;r:number;angle:number}){
  return <g transform={`translate(${x} ${y})`}>
    {Array.from({length:13},(_,i)=><path key={i} transform={`rotate(${-132+22*i})`} d={`M0 ${-r-4}v-3`} stroke="#7e897b" strokeWidth="1.7"/>)}
    <circle cy="3" r={r} fill="#6e796c"/><circle r={r} fill="#929c8c" stroke="#4e6058" strokeWidth="2"/>
    <circle cy="-1" r={r-4} fill="#c2c9b6"/><path transform={`rotate(${angle})`} d={`M0 ${-r+3}v9`} stroke={ink} strokeWidth="3"/>
  </g>
}
function Trace({d,opacity=1}:{d:string;opacity?:number}){return <g opacity={opacity} fill="none" stroke="#aff6ba" strokeLinejoin="round" strokeLinecap="round">
  <path d={d} strokeWidth="11" opacity=".065"/><path d={d} strokeWidth="6.5" opacity=".18"/><path d={d} strokeWidth="2.8"/>
</g>}
const wave=(x:number)=>{
  const phase=((x-60)%128+128)%128;
  return 148-78*(phase<64?s(phase,0,5):1-s(phase,64,69));
};
const scopeX=69,scopeY=161;
function Instrument({t,onA,cursors,move}:{t:number;onA:boolean;cursors:number;move:boolean}){
  const emergence=onA?1:s(t,7.8,9.5);
  const reveal=onA?1:s(t,8.0,10.7);
  const flat=onA?0:1-s(t,6.1,6.4);
  const limit=412*reveal;
  const curve=Array.from({length:Math.max(2,Math.ceil(limit/1.7))},(_,i)=>{
    const x=i*limit/(Math.max(2,Math.ceil(limit/1.7))-1);return (i?'L':'M')+(x+10).toFixed(1)+' '+wave(x).toFixed(1);
  }).join(' ');
  const scan=(t*79)%420, glowY=onA||t>=8.2?wave(scan-10):70;
  return <g transform={`translate(${scopeX} ${scopeY})`}>
    <ellipse cx="345" cy="369" rx="359" ry="14" fill="#3e503e" opacity=".09"/>
    <path d="M31 337v22l50 3 5-20m496-5 4 22 47 3 4-22" fill="#4e6155"/>
    <path d="M4 14 22 0h636l19 13v315l-18 17H20L2 332Z" fill="#acb2a2" stroke="#6e8171" strokeWidth="2"/>
    <rect x="1" y="13" width="663" height="332" rx="16" fill="url(#bs-front)" stroke="#869181" strokeWidth="2"/>
    <L x={30} y={46} size={17} family={mono} color="#41584c" weight={700}>OSCILLOSCOPE</L>
    <path d="M180 42h155" stroke="#8d9887" strokeWidth="1"/>
    <circle cx="636" cy="40" r="5" fill="#649362" stroke="#668264" strokeWidth="1.5"/>
    <rect x="20" y="63" width="455" height="244" rx="19" fill="url(#bs-frame)"/>
    <g transform="translate(33 74)">
      <rect width="428" height="221" rx="12" fill="url(#bs-glass)"/><rect x="6" y="6" width="416" height="209" rx="9" fill="url(#bs-graph)"/>
      <path d="M8 110H420m-206-103v208" stroke="#59917a" opacity=".7" strokeDasharray="3 5" fill="none"/>
      <Trace d="M10 70H421" opacity={flat}/>
      <Trace d={curve} opacity={emergence}/>
      {move&&<circle cx={scan} cy={glowY} r="3.6" fill="#e0ffe1" opacity={(flat+emergence)*.66*(scan<=limit+10 || flat>.9?1:0)}/>}
      <g opacity={cursors}>
        {[72,200].map(x=><path key={x} d={`M${x} 33v154`} stroke="#faca85" strokeWidth="1.8" strokeDasharray="4 4"/>)}
        <path d="M72 43h128m-128 0 7-4m-7 4 7 4m121-4-7-4m7 4-7 4" stroke="#faca85" strokeWidth="1.7" fill="none"/>
        <L x={137} y={34} size={20} family={mono} anchor="middle" color="#ffdd9d">T</L>
      </g>
      <L x={19} y={201} size={14} color="#82b998" family={mono}>{onA||t>=7.85?'CH 1   A':'CH 1   DC'}</L>
    </g>
    <path d="M488 61v247" stroke="#98a18d"/>
    <L x={524} y={82} size={13} color="#576557" family={mono}>V / DIV</L>
    <Knob x={552} y={139} r={30} angle={-35}/><Knob x={618} y={140} r={14} angle={18}/>
    <L x={522} y={202} size={13} color="#576557" family={mono}>TIME / DIV</L>
    <Knob x={552} y={251} r={26} angle={42}/>
    <circle cx="620" cy="259" r="14" fill="#76887b" stroke="#5d6b5d" strokeWidth="2"/><circle cx="620" cy="259" r="9" fill="#324b44"/>
    <L x={604} y={293} size={13} color="#576557" family={mono}>CH 1</L>
    <Screw x={14} y={29}/><Screw x={650} y={328}/><Screw x={16} y={329}/>
  </g>
}
const powerPoint=[874,365], aPoint=[1057,403];
function Board(){
  return <g transform="translate(804 312)">
    <rect x="4" y="11" width="364" height="210" rx="14" fill={ink} opacity=".2"/>
    <rect y="5" width="364" height="210" rx="12" fill="#183d36"/>
    <rect width="364" height="210" rx="12" fill="url(#bs-board)" stroke="#587263" strokeWidth="2"/>
    {[[19,19],[345,19],[19,191],[345,191]].map(([x,y])=><g key={x+'-'+y}><circle cx={x} cy={y} r="7" fill={brass}/><circle cx={x} cy={y} r="3.8" fill="#304d42"/></g>)}
    <g stroke="#8eaa74" strokeWidth="2.3" fill="none" opacity=".74">
      <path d="M70 53h35l23 24h6m-4 10H98l-15 15H41v54h29M253 91h-31l-16 16h-12"/>
      <path d="M137 111h-19l-9 10H67v20m103-2v22h85l22-23h37m-119-60h29l14-14h49m-89 26h21l22-24h48"/>
      <path d="M72 61v15H52m119 68v32h89l23-23h32"/>
    </g>
    <rect x="135" y="70" width="56" height="67" rx="5" fill="#233a37" stroke="#9da998"/>
    {Array.from({length:6},(_,i)=><g key={i} fill="#bbc2ae"><rect x="128" y={76+i*10} width="10" height="3"/><rect x="189" y={76+i*10} width="11" height="3"/></g>)}
    <circle cx="144" cy="79" r="2.7" fill="#889f8a"/>
    {[70,253].map((x,i)=><g key={x}><circle cx={x} cy={i?91:53} r="11" fill="#9d895a" stroke="#ebe0aa" strokeWidth="2"/><circle cx={x} cy={i?91:53} r="5" fill="#d4c88e"/></g>)}
    <L x={57} y={35} size={18} color="#edead2">电源</L><L x={243} y={129} size={23} color="#fbeed9" weight={700} family={mono}>A</L>
    <circle cx="70" cy="156" r="10" fill="#99865c" stroke="#dbd0a6" strokeWidth="2"/><circle cx="70" cy="156" r="5" fill="#576456"/>
    <L x={57} y={185} size={15} color="#edead2" family={mono}>GND</L>
    <path d="M130 181h51" stroke="#9cac8a" strokeWidth="1.5"/><L x={191} y={186} size={13} color="#b3c2a5" family={mono}>TEST BOARD</L>
  </g>
}
function Probe({t,onA}:{t:number;onA:boolean}){
  const q=onA?1:s(t,6.28,7.85);
  const x=mix(powerPoint[0],aPoint[0],q),y=mix(powerPoint[1],aPoint[1],q)-Math.sin(q*Math.PI)*56;
  const endX=x+143,endY=y-108;
  return <g>
    <path d={`M689 420C741 454 693 570 804 567S1246 581 1230 435Q1230 288 ${endX} ${endY}`} fill="none" stroke="#293f3b" strokeWidth="6" strokeLinecap="round"/>
    <path d={`M${x+49} ${y-37}C${x+63} ${y+3} 976 495 899 487L883 475`} fill="none" stroke="#283c38" strokeWidth="3.4" strokeLinecap="round"/>
    <path d="M874 468l10 2 12 10-5 6-12-10Z" fill="#4a5650" stroke="#243e34" strokeWidth="1.3"/>
    <g transform={`translate(${x},${y}) rotate(-37)`}>
      <path d="M1 0l37-5v9Z" fill="#9d9c87" stroke="#686f64" strokeWidth=".9"/>
      <path d="M26-5l41-6 9 5v12l-9 5-41-6Z" fill="#53665d"/>
      <path d="M60-11h88q8 0 11 7l6 9-10 7H60l-5-7V-4Z" fill="url(#bs-probe)" stroke="#314b43" strokeWidth="1.3"/>
      <path d="M67-10v20m5-20v20m57-20v21m5-21v21m5-20v19m17-14h22v8h-22" fill="none" stroke="#97a296" strokeWidth="2"/>
      <path d="M53-15h8v30h-8Z" fill={ember}/>
    </g>
  </g>
}
function Desk({t,onA=false,cursors=0}:{t:number;onA?:boolean;cursors?:number}){return <g>
  <Instrument t={t} onA={onA} cursors={cursors} move/><Board/><Probe t={t} onA={onA}/>
</g>}
function Transistor({p=false,active=false}:{p?:boolean;active?:boolean}){
  const c=active?(p?ember:teal):ink;
  return <g stroke={c} strokeWidth="3.2" fill="none" strokeLinejoin="round">
    <path d="M0-40v12h-14v56H0v12M-23-23v46"/>
    <path d={p?'M-55 0h21':'M-55 0h32'}/>
    {p&&<circle cx="-29" r="5.4" fill={paper}/>}
  </g>;
}
function Ground({x,y}:{x:number;y:number}){return <path d={`M${x-14} ${y}h28m-23 6h18m-13 6h8`} stroke={ink} strokeWidth="2.2" fill="none"/>}
function Pair({x,y,scale,manual,hi,detail}:{x:number;y:number;scale:number;manual:number;hi:number;detail:boolean}){
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g stroke={ink} strokeWidth="2.8" strokeLinejoin="round" fill="none">
      <path d="M0-151v46m0 80v50m0 80v46M-24-151h48M-55-65h-12V65h12M-91 0h24M0 0h80"/>
      <Ground x={0} y={151}/>
    </g>
    <g transform="translate(0 -65)"><Transistor p active={detail&&hi<.5}/></g>
    <g transform="translate(0 65)"><Transistor active={detail&&hi>=.5}/></g>
    <circle r="4.8" fill={ink}/><circle cx="-67" r="3.4" fill={ink}/>
    {detail&&<g opacity={manual}>
      <L x={34} y={-145} size={20}>电源</L><L x={31} y={159} size={20}>地</L>
      <L x={26} y={-58} size={18} color={patina}>上管</L><L x={26} y={72} size={18} color={patina}>下管</L>
      <circle cx="80" r="7" fill={ember} stroke={paper} strokeWidth="2"/>
      <L x={94} y={8} size={30} color={ember} family={mono} weight={700}>A</L>
    </g>}
  </g>
}
function Slice({q}:{q:number}){
  const width=308+186*q;
  const gateHalf=width/2-105;
  return <g transform={`translate(655 330) scale(${.77+.23*q})`}>
    <rect x={-width/2} y="5" width={width} height="116" rx="3" fill="#e9cfab" stroke="#a68668" strokeWidth="2"/>
    <rect x={-width/2} y="5" width={width} height="116" rx="3" fill="url(#bs-silicon)"/>
    <path d={`M${-width/2+26} 5h85v29q0 12-13 12h-58q-14 0-14-13Z M${width/2-112} 5h85v29q0 12-13 12h-58q-14 0-14-13Z`} fill="#a1c5c1"/>
    <rect x={-gateHalf-4} y="-3" width={2*gateHalf+8} height="8" fill="#fffdf0" stroke="#a79a83" strokeWidth=".85"/><rect x={-gateHalf} y="-23" width={2*gateHalf} height="20" rx="2" fill="#ce9d66"/>
    <path d={`M0-24v-37M${-width/2+68} 4v-44m${width-137} 44v-44`} fill="none" stroke={ink} strokeWidth="2"/>
    <g opacity={q}><L x={-width/2+68} y={-52} size={24} anchor="middle">源极</L><L x={width/2-70} y={-52} size={24} anchor="middle">漏极</L><L x={0} y={-73} size={24} anchor="middle">栅极</L></g>
  </g>
}
function PairSheet({t}:{t:number}){
  const selected=s(t,19.7,21.6), wires=1-s(t,19.5,20.3), control=s(t,24.8,26.4);
  const hi=s(t,28.28,28.83), result=s(t,28.72,29.64), zoom=s(t,32.6,35), section=s(t,34.4,36.1);
  const cx=mix(335,620,selected), sc=mix(.78,1.19,selected);
  return <g>
    <rect x="81" y="73" width="1118" height="507" rx="4" fill="#7b8470" opacity=".11"/>
    <rect x="75" y="66" width="1119" height="506" rx="4" fill="#fcf8ed" stroke="#c9c8b7"/>
    <rect x="75" y="67" width="1119" height="505" fill="url(#bs-dots)"/>
    <g opacity={wires}>
      <L x={113} y={118} size={23} weight={650}>板上的六只 MOSFET</L>
      <path d="M397.4 324H563.02M696.4 324H863.02M996.4 324H1072v178H219V324h45.02" stroke="#5f8479" fill="none" strokeWidth="2.4" strokeLinejoin="round"/>
      <circle cx="397" cy="324" r="5" fill={ember}/><L x={397} y={307} size={26} color={ember} family={mono} weight={700}>A</L>
      {[634,934].map((x,i)=><g key={x} opacity={s(t,13.65+i*.34,14.57+i*.34)}><Pair x={x} y={324} scale={.78} manual={0} hi={0} detail={false}/></g>)}
      <path d="M223 160h211m-211 2v13m211-13v13" stroke={brass} fill="none" strokeWidth="1.8"/>
      <L x={328} y={148} size={18} anchor="middle" color="#775630">一对</L>
    </g>
    <g opacity={1-section} transform={`translate(${-zoom*70} ${-zoom*135}) translate(${cx} 400) scale(${1+.52*zoom}) translate(${-cx} -400)`}>
      <Pair x={cx} y={324} scale={sc} manual={selected} hi={hi} detail={selected>.2}/>
      <g opacity={control*(1-zoom)}>
        <path d="M325 324h187" fill="none" stroke={ink} strokeWidth="2.5"/>
        <rect x="152" y="286" width="175" height="76" rx="16" fill="#e3ddcf" stroke="#acb5a7"/>
        <rect x="166" y="300" width="145" height="46" rx="23" fill="#53695f"/>
        <rect x={170+68*hi} y="304" width="69" height="38" rx="19" fill="#eee9d6"/>
        <L x={202+68*hi} y={331} size={20} anchor="middle" weight={650}>{hi<.5?'低':'高'}</L>
        <L x={236} y={264} size={22} anchor="middle">手调输入</L>
        <path d="M771 279v130h244" fill="none" stroke="#92a49a" strokeWidth="1.4"/>
        <path d={`M780 299h83l${15*result} ${84*result}h${88*s(t,29.64,30.7)}`} stroke={ember} fill="none" strokeWidth="3.5" strokeLinejoin="round"/>
        <L x={801} y={257} size={19} color={patina}>A 点电压</L>
      </g>
    </g>
    <g opacity={section}><Slice q={s(t,34.8,36.8)}/></g>
  </g>
}
export {Base as BenchPaper, Pair as BenchTransistorPair, Slice as BenchSectionDrawing};
export function BenchOpening({t,showTitle=true,stayOnBoard=false}:TProp & {showTitle?:boolean;stayOnBoard?:boolean}){
  const fold=stayOnBoard?0:s(t,12.35,13.85);
  return <Base>
    <g opacity={1-fold} transform={`translate(${-19*fold} ${-13*fold})`}>
      <g opacity={showTitle ? .92*(1-s(t,5.35,6.7)) : 0}>
        <path d="M76 102v-51" stroke={ember} strokeWidth="5"/>
        <L x={94} y={94} size={39} weight={650}>探头下的六只 MOSFET</L>
      </g>
      <Desk t={t}/>
      <g opacity={s(t,8.05,9)*(1-fold)}>
        <path d="M1055 422q-1 22 19 32" fill="none" stroke="#f6dd9d" strokeWidth="1.6"/>
      </g>
    </g>
    {fold>0&&<g opacity={fold} transform={`translate(${(1-fold)*84} ${25*(1-fold)})`}><PairSheet t={t}/></g>}
  </Base>
}
function Gate({x,y,dim=false}:{x:number;y:number;dim?:boolean}){return <g transform={`translate(${x} ${y})`} stroke={dim?patina:teal} strokeWidth="2.8" fill="#f8f4e9">
  <path d="M-23-18v36L9 0Z"/><circle cx="14.4" r="5"/>
</g>}
function WaferCard({t}:{t:number}){
  const dim=s(t,14.2,15.9), calc=s(t,16.9,18.4);
  return <g>
    <g transform="rotate(-3 274 318)">
      <rect x="70" y="151" width="353" height="327" rx="3" fill="#64715c" opacity=".16"/>
      <rect x="65" y="144" width="353" height="328" rx="2" fill="#fffcf4" stroke="#c9c4b2"/>
      <foreignObject x="79" y="158" width="325" height="252"><Img src={staticFile('life-footage/wafer.jpg')} style={{display:'block',width:'100%',height:'100%',objectFit:'cover'}}/></foreignObject>
      <path d="M202 132h89l5 26h-95Z" fill="#dbc99c" opacity=".79"/>
      <L x={103} y={449} size={19} color={patina}>硅晶圆 · 实物示例</L>
    </g>
    <g transform="translate(470 174)">
      <L x={0} y={0} size={30} weight={650}>教学晶圆上的测试电路</L>
      <L x={1} y={34} size={18} color={patina}>佐治亚理工学院</L>
      <g transform="translate(12 55)">
        <path d="M4 81h408m-40 0v76H4V81" fill="none" stroke={teal} strokeWidth="3" strokeLinejoin="round"/>
        {[35,109,183,257,331].map((x,i)=><g key={x}><Gate x={x} y={81}/><L x={x-3} y={49} size={19} anchor="middle" color={teal} family={mono}>{i+1}</L></g>)}
        <circle cx="372" cy="81" r="4" fill={teal}/>
        <path d="M411 81h189" stroke={patina} fill="none" strokeWidth="2.4"/>
        <Gate x={475} y={81} dim/>
        <L x={470} y={49} size={18} anchor="middle" color="#597064">缓冲级</L><L x={610} y={88} size={18} color={patina}>仪器</L>
        <path d="M433 9v148" stroke="#a8b3a7" strokeDasharray="3 6"/>
        <L x={181} y={186} size={19} anchor="middle" color={teal}>环内五级</L>
        <g opacity={dim}><path d="M452 115q22 15 45 0" stroke={ember} strokeWidth="2.5" fill="none"/></g>
      </g>
      <g opacity={calc} transform={`translate(0 ${(1-calc)*8})`}>
        <path d="M2 285h510" stroke="#a8b5a9"/>
        <L x={0} y={342} size={41} color={ember} family={mono} weight={650}>T / 10</L>
        <L x={179} y={340} size={27}>≈ 单级平均延迟</L>
      </g>
    </g>
  </g>
}
export function BenchEnding({t,holdWafer=false}:TProp & {holdWafer?:boolean}){
  const enter=s(t,7.25,8.7), exit=holdWafer?0:s(t,21.3,22.7), paperCard=enter*(1-exit);
  return <Base>
    {paperCard<1&&<g opacity={1-paperCard}>
      <Desk t={t} onA cursors={(1-exit)*s(t,.65,2.6)}/>
      <g opacity={exit}>
        <path d="M78 53v47" stroke={ember} strokeWidth="4"/>
        <L x={98} y={91} size={34} weight={650}>探头下的六只 MOSFET</L>
      </g>
    </g>}
    {paperCard>0&&<g opacity={paperCard} transform={`translate(0 ${(1-enter)*18-exit*12})`}><WaferCard t={t}/></g>}
  </Base>
}

