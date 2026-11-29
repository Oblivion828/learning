import type {ReactNode} from 'react';

const paper = '#F6F3E9';
const ink = '#112F34';
const soft = '#506669';
const blue = '#126A83';
const red = '#B95233';
const gold = '#BA8A39';
const oxide = '#EFF0D9';
const font = '"Microsoft YaHei", "DengXian", sans-serif';
const span = (x:number,a:number,b:number) => Math.max(0,Math.min(1,(x-a)/(b-a)));
function ease(x:number,a:number,b:number) {
  const u=span(x,a,b);
  return u*u*(3-2*u);
}
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;

function Label({x,y,children,size=22,fill=ink,weight=600,align='start'}:{
  x:number;y:number;children:ReactNode;size?:number;fill?:string;weight?:number;align?:'start'|'middle'|'end';
}) {
  return <text x={x} y={y} fill={fill} stroke="none" fontSize={size} fontWeight={weight} textAnchor={align}>{children}</text>;
}

// The carrier symbols describe a statistical population near the surface.
// The same dopant positions are retained throughout depletion and strong inversion.
function Charge({x,y,kind,r=5.7,opacity=1}:{x:number;y:number;kind:'hole'|'ion'|'electron';r?:number;opacity?:number}) {
  const color=kind==='hole'?red:kind==='electron'?blue:'#525565';
  return <g opacity={opacity} transform={`translate(${x} ${y})`}>
    {kind==='ion'
      ? <rect x={-r} y={-r} width={2*r} height={2*r} rx={1.7} fill="#787C86"/>
      : <circle r={r} stroke={color} strokeWidth="1.35" fill={kind==='hole'?'#fff3e5':color}/>}
    <path d={kind==='hole'?`M${-r*.5} 0h${r}M0 ${-r*.5}v${r}`:`M${-r*.48} 0h${r*.96}`}
      fill="none" stroke={kind==='hole'?color:paper} strokeWidth={kind==='hole'?1.3:1.12} strokeLinecap="round"/>
  </g>;
}

function Symbol({t}:{t:number}) {
  const line = '#E9EEE2';
  const outline='M128 12v41H93v17 M93 102v18h35v47 M36 87h38m0-32v63';
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={outline} stroke={line} strokeWidth="4.5"/>
    <path d="M93 53v16m0 10v17m0 10v14 M128 121V87H95" stroke={line} strokeWidth="4.5"/>
    <path d="m101 87 12-7v14Z" fill={line} stroke="none"/>
    {[[36,87,'G',gold],[128,12,'D',line],[128,167,'S',line]].map(([xx,yy,tag,color],i)=>{
      const x=Number(xx), y=Number(yy), a=ease(t,.15+i*.44,.68+i*.44);
      return <g key={tag} opacity={a}>
        <circle cx={x} cy={y} r="4.4" fill={ink} stroke={String(color)} strokeWidth="2.3"/>
        <Label x={i===0?x-14:x+14} y={y+6} size={19} fill={String(color)} align={i===0?'end':'start'}>{tag}</Label>
      </g>;
    })}
  </g>;
}

const surface=112;
const start=170;
const end=490;
const width=end-start;
const frontY=(t:number)=>surface+3+69*ease(t,23.2,35.4);
const fixed=Array.from({length:19},(_,i)=>({
  x:187+(i%7)*46+8*Math.sin(i*2.72)+(i>13?11:0),
  y:126+Math.floor(i/7)*17+(i%3)*3.4,
}));
const bulkHoles=Array.from({length:16},(_,i)=>({
  x:28+(i%8)*81+((i*13)%27),
  y:188+Math.floor(i/8)*21+((i*11)%15),
}));

function Silicon({t,zoom}:{t:number;zoom:number}) {
  const turn=ease(t,21.2,44.5);
  const field=ease(t,21.4,25.8);
  const inversion=ease(t,35.8,44.8);
  const flow=ease(t,43.6,47.8);
  const formation=ease(t,35.9,44.2);
  const front=frontY(t);
  const approach=ease(t,2.3,7.5);
  const yGate=-29*(1-approach);
  const yOxide=-14*(1-approach);
  const annotate=ease(t,4.3,8.2);
  const symbols=ease(t,9,13);
  return <g>
    <path d="M0 112H660V238l-13 13H0Z" transform="translate(3 5)" fill="#051D23" opacity=".42"/>
    <path d="M0 112H660V238l-13 13H0Z" fill="url(#af-silicon)" stroke="#553F33" strokeWidth="1.7"/>
    <path d="M0 234H648l12-12v16l-13 13H0Z" fill="#A58774"/>
    <path d="M0 233.5h648l12-12" fill="none" stroke="#FBE1BC" strokeWidth="1.3" opacity=".72"/>
    <path d="M0 234H648l12-12v16l-13 13H0Z" fill="url(#af-hatch)" opacity=".68"/>
    <g fill="url(#af-doped)" stroke="#2A5C63" strokeWidth="1.6">
      <path d="M18 112h152v39q0 14-15 14H31q-13 0-13-13Z"/>
      <path d="M490 112h152v40q0 13-13 13H505q-15 0-15-14Z"/>
    </g>
    <path d="M18 114h152v8H18Zm472 0h152v8H490Z" fill="url(#af-contact-finish)" opacity=".65"/>
    <path d="M18 112H170M490 112H642" stroke={blue} strokeWidth="2.4"/>
    <g opacity={annotate}>
      <Label x={mix(92,142,zoom)} y={148} size={19} fill={blue} align="middle">N⁺</Label>
      <Label x={mix(566,518,zoom)} y={148} size={19} fill={blue} align="middle">N⁺</Label>
    </g>
    <g opacity={annotate*(1-ease(zoom,.18,.73))} stroke="#BED0C6" strokeWidth="2" fill="none">
      <path d="M87 111V73M573 111V73"/>
      <circle cx="87" cy="73" r="3" fill="#D4DFD1"/><circle cx="573" cy="73" r="3" fill="#D4DFD1"/>
      <Label x={87} y={59} size={17} fill="#F1F0E0" align="middle">源极 S</Label>
      <Label x={573} y={59} size={17} fill="#F1F0E0" align="middle">漏极 D</Label>
    </g>
    <g transform={`translate(0 ${yGate})`}>
      <path d="M330 57V27" stroke={gold} strokeWidth="3.2"/><circle cx="330" cy="27" r="3.6" fill={gold}/>
      <path d="M171 55l10-6h305l3 6Z" fill="#F5D490" stroke="#685735" strokeWidth="1.15"/>
      <rect x="171" y="55" width="318" height="45" rx="1.8" fill="url(#af-metal)" stroke="#6C552D" strokeWidth="1.7"/>
      <path d="M173 57H487M173 60H487" stroke="#F9E9AE" strokeWidth=".7" opacity=".72"/>
      <path d="M173 98H487" stroke="#816027" strokeWidth="1" opacity=".85"/>
      <Label x={330} y={84} align="middle" size={21}>栅极 G</Label>
      <g opacity={field} fill="none" stroke="#604215" strokeWidth="1.55">
        {Array.from({length:12},(_,i)=><path key={i} d={`M${181+i*26.3} 94h6m-3-3v6`}/>)}
      </g>
    </g>
    <g transform={`translate(0 ${yOxide})`}>
      <rect x="170" y="100" width="320" height="12" fill="url(#af-oxide)" stroke="#54676A" strokeWidth="1"/>
      <path d="M171 102h318" stroke="#FFFDF0" strokeWidth="1.5"/>
    </g>
    <g opacity={annotate*(1-ease(t,19.2,21.4))}>
      <path d="M485 106h9l11-13V14h9" fill="none" stroke="#EDE6C6" strokeWidth="1.3"/>
      <Label x={519} y={19} size={15} fill="#FAF2D4">栅氧层</Label>
    </g>
    <g opacity={symbols}>
      <path d={`M170 113h320v${front-surface}H170Z`} fill="url(#af-depletion)" opacity={.03+.42*field}/>
      {fixed.map((p,i)=><Charge key={'ion'+i} x={p.x} y={p.y} kind="ion" r={3.7} opacity={.89*ease(front,p.y-4,p.y+5)}/>)}
      {bulkHoles.map((p,i)=><Charge key={'bulk'+i} x={p.x+Math.sin(t*.91+i)*1.5} y={p.y+Math.cos(t*.79+i)*1.5} kind="hole" r={4.15} opacity={.76}/>)}
      {Array.from({length:11},(_,i)=>{
        const retreat=ease(t,23.7+(i%4)*.71,31.4+(i%4)*.9);
        const x=187+i*28.7+Math.sin(i*3.2+t*.89)*(1.6+retreat);
        const moveY=(54+(i%4)*7.5)*retreat;
        const y=129+(i%3)*10+moveY+1.5*Math.sin(t+2*i);
        return <Charge key={'surf-hole'+i} x={x-4.8*Math.sin(i)*retreat} y={y} kind="hole" r={5.1}/>;
      })}
      <g opacity={field*(1-.69*inversion)} stroke="#987111" strokeWidth="1.65" fill="none">
        {[0,1,2,3,4].map(i=>{
          const x=211+58*i, y=119+(front-surface)*.53;
          return <g key={i}><path d={`M${x} 97V${y}`} strokeDasharray="3.5 3" strokeDashoffset={-t*4.4}/><path d={`M${x-3.5} ${y-5}l3.5 5 3.5-5`}/></g>;
        })}
      </g>
      <g fill="url(#af-inversion)" opacity={formation*.78}>
        <path d={`M170 113h${width*.5*formation}v8H170Z M490 113h-${width*.5*formation}v8H490Z`}/>
      </g>
      <g opacity={1-flow}>
        {Array.from({length:22},(_,i)=>{
          const j=Math.floor(i/2);
          const arrive=ease(t,35.35+j*.43,38.05+j*.59);
          const x=i%2?end+3-arrive*(10+j*14.3):start-3+arrive*(10+j*14.3);
          return <Charge key={i} x={x} y={surface+5.4+(1-arrive)*13+.48*Math.sin(t+i)} kind="electron" r={3.35} opacity={arrive}/>;
        })}
      </g>
      <g opacity={flow}>
        {Array.from({length:28},(_,i)=><Charge key={i} x={124+((t*19+i*14.65)%410)} y={surface+5.4+Math.sin(i+t)*.7} kind="electron" r={3.4}/>)}
      </g>
    </g>
    <path d="M173 113H487" fill="none" stroke={blue} opacity={turn*.32} strokeWidth="1"/>
    <g opacity={annotate}>
      <rect x="299" y="214" width="62" height="20" rx="3" fill="#EBD8BA"/>
      <Label x={330} y={230} size={17} align="middle">P 型硅</Label>
    </g>
  </g>;
}

function Sidebar({t}:{t:number}) {
  const u=ease(t,21.2,44.5),focus=ease(t,19.9,23.2);
  const effect=ease(t,24,30.2),inv=ease(t,36,44.2);
  return <g transform="translate(953 165)" opacity={ease(t,8,10.9)*(1-ease(t,47.8,50.3))}>
    <Label x={0} y={23} size={23} weight={700}>硅表面观察窗</Label>
    <path d="M0 38H262" stroke="#B9C4BA" strokeWidth="1.3"/>
    <g transform="translate(8 46)">
      <rect x="0" y="27" width="243" height="48" rx="2" fill="url(#af-silicon)" stroke="#61716B" strokeWidth="1"/>
      <path d="M4 27h58v17H4Zm177 0h58v17h-58Z" fill="url(#af-doped)" stroke="#486B6C" strokeWidth="1"/>
      <rect x="62" y="5" width="119" height="17" fill="url(#af-metal)" stroke="#766948" strokeWidth="1"/>
      <rect x="62" y="22" width="119" height="5" fill={oxide} stroke="#677E79" strokeWidth=".7"/>
      <rect x={mix(-3,57,focus)} y={mix(-2,19,focus)} width={mix(250,131,focus)} height={mix(80,34,focus)} fill="none" stroke={blue} strokeWidth="1.7" strokeDasharray="4 3"/>
    </g>
    <Label x={0} y={168} size={20} weight={650}>栅源电压</Label>
    <Label x={260} y={168} size={23} fill={ink} align="end">{t<21.8?'0 V':t<44?'升高':'高'}</Label>
    {Array.from({length:19},(_,i)=><path key={i} d={`M${7+i*13.6} 192v${i%3===0?13:7}`} stroke="#87948A" strokeWidth={i%3===0?1.5:1}/>)}
    <path d="M7 191h245" stroke="#ADB7A9" strokeWidth="2"/>
    <path d={`M7 191h${245*u}`} stroke={gold} strokeWidth="4"/>
    <g transform={`translate(${7+245*u} 191)`}><path d="m-5 -9 5 9 5 -9Z" fill={gold}/><circle r="3" fill={ink}/></g>
    <Label x={0} y={241} size={18} fill={soft}>源极与衬底接地</Label>
    <Label x={0} y={269} size={18} fill={soft}>漏极保持小正电压</Label>
    <path d="M0 293H262" stroke="#C3CBC0" strokeWidth="1"/>
    <g transform="translate(8 325)">
      <Charge x={0} y={0} kind="hole" r={7.5}/><Label x={16} y={6} size={17} fill={soft}>空穴</Label>
      <g opacity={effect}><Charge x={90} y={0} kind="ion" r={6.5}/><Label x={104} y={6} size={17} fill={soft}>固定受主离子</Label></g>
      <g opacity={inv}><Charge x={0} y={33} kind="electron" r={7}/><Label x={16} y={39} size={17} fill={soft}>电子</Label></g>
    </g>
  </g>;
}

function Header({t}:{t:number}) {
  const from=[0,10.2,21,35.2,50.3,59.7];
  const titles=['栅极怎样控制电流？','栅压为零时','只把栅压调高','沟道从哪里长出来？','电子往哪边走？','栅压怎样控制沟道'];
  return <g>
    <path d="M55 48H1208" stroke="#B6C0B4" strokeWidth="1"/>
    <path d="M55 47H170" stroke={gold} strokeWidth="3"/>
    <Label x={1209} y={34} align="end" size={17} fill={soft} weight={600}>增强型 N 沟道 MOSFET</Label>
    {titles.map((word,i)=>{
      const arrive=i?ease(t,from[i],from[i]+.48):1;
      const leave=i+1<titles.length?ease(t,from[i+1]-.3,from[i+1]+.08):0;
      return <g key={word} opacity={arrive*(1-leave)} transform={`translate(0 ${6*(1-arrive)-4*leave})`}>
        <Label x={54} y={122} size={49} weight={800}>{word}</Label>
      </g>;
    })}
  </g>;
}

function MaterialDefinitions(){
  return <defs>
    <linearGradient id="af-metal" x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#B58A44"/><stop offset=".24" stopColor="#DEC086"/><stop offset=".55" stopColor="#E1C18A"/><stop offset=".79" stopColor="#CEAA6B"/><stop offset="1" stopColor="#AD8245"/></linearGradient>
    <linearGradient id="af-silicon" x2=".16" y2="1"><stop stopColor="#F8E6CB"/><stop offset=".58" stopColor="#E1C9AB"/><stop offset="1" stopColor="#D0B79A"/></linearGradient>
    <linearGradient id="af-doped" x2=".14" y2="1"><stop stopColor="#D2EFEB"/><stop offset=".43" stopColor="#AFD6D6"/><stop offset="1" stopColor="#82AEB5"/></linearGradient>
    <linearGradient id="af-oxide" x2="0" y2="1"><stop stopColor="#F0F0D1"/><stop offset=".55" stopColor="#FFFEEC"/><stop offset="1" stopColor="#D1DFD2"/></linearGradient>
    <linearGradient id="af-depletion" x2="0" y2="1"><stop stopColor="#898A99"/><stop offset="1" stopColor="#B2A5AA"/></linearGradient>
    <linearGradient id="af-inversion" x2="0" y2="1"><stop stopColor="#4EBBBF"/><stop offset="1" stopColor="#88CED3"/></linearGradient>
    <radialGradient id="af-stage" cx="53%" cy="45%" r="78%"><stop stopColor="#274E51"/><stop offset=".60" stopColor="#1A3D40"/><stop offset="1" stopColor="#102E34"/></radialGradient>
    <pattern id="af-contact-finish" width="7" height="6" patternUnits="userSpaceOnUse"><path d="m-1 5 5-5M5 6l5-5" fill="none" stroke="#57999C" strokeWidth=".65"/></pattern>
    <pattern id="af-bench" width="27" height="27" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#83AAA3"/></pattern>
  </defs>;
}

function Stage({right}:{right:number}){
  return <g>
    <rect x="43" y="154" width={right-43} height="407" rx="5" fill="url(#af-stage)"/>
    <rect x="45" y="157" width={right-47} height="401" rx="4" fill="url(#af-bench)" opacity=".19"/>
    <path d={`M62 185v-12h12M${right-18} 185v-12h-12M62 531v12h12M${right-18} 531v12h-12`} stroke="#85A39B" opacity=".56" fill="none" strokeWidth="1.2"/>
  </g>;
}

export function ArtField({t}:{t:number}) {
  const into=ease(t,3.1,9.4), near=ease(t,20.4,29.5)*(1-ease(t,46.3,49.8));
  const wide=ease(t,48,51.1);
  const scale=mix(.70,mix(1.18,1.94,near),into)+.21*wide;
  const cx=mix(823,480,into)+157*wide;
  const cy=mix(363,375,into)-13*wide;
  const tx=cx-330*scale, ty=cy-mix(137,140,near)*scale;
  const right=mix(1215,908,into)+322*wide;
  const electronTravel=ease(t,50.75,55.25);
  const trackOpacity=ease(t,50.3,51.0)*(1-ease(t,59.8,60.4));
  const currentArrow=ease(t,55.2,56.7);
  const trackX=tx+mix(132,529,electronTravel)*scale;
  const trackY=ty+117.4*scale;
  const sync=ease(t,59.5,60.5);
  return <svg width="1280" height="720" viewBox="0 0 1280 720" style={{display:'block',fontFamily:font,background:paper}} fill={ink}>
    <defs>
      <pattern id="af-hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2 2-2M0 8 8 0m-2 10 4-4" stroke="#BC997C" fill="none" strokeWidth="1"/></pattern>
      <clipPath id="af-window"><rect x="43" y="153" width={right-43} height="408"/></clipPath>
    </defs>
    <rect width="1280" height="720" fill={paper}/>
    <MaterialDefinitions/>
    <Stage right={right}/>
    <Header t={t}/>
    <g opacity={1-ease(t,3.8,7.2)} transform={`translate(${175-110*into} 177) scale(${1.85-.42*into})`}><Symbol t={t}/></g>
    <g opacity={(1-ease(t,3.8,7.2))*ease(t,.5,1.5)}><Label x={343} y={537} size={20} align="middle" fill="#C8D8CC">电路符号</Label></g>
    <g opacity={ease(t,.55,2)*(1-ease(t,4.2,7.5))}>
      <path d="M470 345c35 0 22-48 69-48h42" stroke={gold} strokeWidth="2.4" fill="none" strokeDasharray="4 5"/>
      <path d="m574 291 7 6-7 6" stroke={gold} strokeWidth="2.4" fill="none"/>
      <Label x={823} y={500} size={20} align="middle" fill="#C8D8CC">沿硅片剖开</Label>
    </g>
    <g clipPath="url(#af-window)">
      <g transform={`translate(${tx} ${ty}) scale(${scale})`} opacity={.61+.39*ease(t,.85,3.7)}>
        <Silicon t={t} zoom={near}/>
      </g>
    </g>
    <Sidebar t={t}/>
    <g opacity={ease(t,29.7,30.5)*(1-ease(t,35,36))}>
      <path d={`M${tx+430*scale} ${ty+152*scale}l18 20V570h29`} stroke="#595568" strokeWidth="1.8" fill="none"/>
      <circle cx={tx+430*scale} cy={ty+152*scale} r="3.5" fill="#595568"/>
      <Label x={tx+430*scale+54} y={579} size={23} fill="#4d495c" weight={700}>耗尽区</Label>
    </g>
    <g opacity={ease(t,42.1,43.2)*(1-ease(t,48.1,49.1))}>
      <path d={`M${tx+420*scale} ${ty+117*scale}l-17 19V570h31`} stroke={blue} strokeWidth="1.8" fill="none"/>
      <circle cx={tx+420*scale} cy={ty+117*scale} r="4" fill={paper} stroke={blue} strokeWidth="2"/>
      <Label x={tx+420*scale+22} y={579} size={23} fill={blue} weight={750}>反型沟道</Label>
    </g>
    <g opacity={trackOpacity}>
      <path d={`M${Math.max(tx+132*scale,trackX-47)} ${trackY}H${trackX}`} fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round"/>
      <circle cx={trackX} cy={trackY} r="11.5" fill={paper} stroke={blue} strokeWidth="2.7"/>
      <Charge x={trackX} y={trackY} r={6} kind="electron"/>
    </g>
    <g opacity={ease(t,51.0,51.7)*(1-sync)}>
      <Label x={303} y={586} size={22} fill={blue}>电子运动</Label>
      <path d={`M411 579h${167*electronTravel}m-10-6 10 6-10 6`} stroke={blue} fill="none" strokeWidth="2.8" opacity={electronTravel}/>
      <g opacity={currentArrow}>
        <path d="M841 579H673m10-6-10 6 10 6" stroke={ink} fill="none" strokeWidth="2.8"/><Label x={871} y={586} size={22}>传统电流</Label>
      </g>
    </g>
    <g opacity={sync}>
      {['栅压','电场','沟道'].map((word,i)=><g key={word} opacity={.38+.62*ease(t,59.8+i*.72,60.25+i*.72)}>
        <Label x={490+i*146} y={586} size={23} fill={i===2?blue:ink} weight={750}>{word}</Label>
        {i<2&&<path d={`M${554+i*146} 578h53m-8-6 8 6-8 6`} stroke={gold} strokeWidth="2.2" fill="none"/>}
      </g>)}
    </g>
  </svg>;
}
