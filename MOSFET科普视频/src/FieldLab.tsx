import type {ReactNode} from 'react';

const paper = '#FBF7ED';
const ink = '#182C35';
const soft = '#586B6E';
const blue = '#1769AE';
const red = '#CF5936';
const gold = '#D99A26';
const oxide = '#F7CF73';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';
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
  const outline='M128 12v41H93v17 M93 102v18h35v47 M36 87h38m0-32v63';
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={outline} stroke={ink} strokeWidth="4.5"/>
    <path d="M93 53v16m0 10v17m0 10v14 M128 121V87H95" stroke={ink} strokeWidth="4.5"/>
    <path d="m101 87 12-7v14Z" fill={ink} stroke="none"/>
    {[[36,87,'G',gold],[128,12,'D',ink],[128,167,'S',ink]].map(([xx,yy,tag,color],i)=>{
      const x=Number(xx), y=Number(yy), a=ease(t,.15+i*.44,.68+i*.44);
      return <g key={tag} opacity={a}>
        <circle cx={x} cy={y} r="4.4" fill={paper} stroke={String(color)} strokeWidth="2.3"/>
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
    <path d="M0 112H660V238l-13 13H0Z" fill="#EDD8C3" stroke={ink} strokeWidth="2.1"/>
    <path d="M0 234H648l12-12v16l-13 13H0Z" fill="url(#fl-hatch)" opacity=".68"/>
    <path d="M18 112h152v39q0 14-15 14H31q-13 0-13-13Z" fill="#B9D9E6" stroke={ink} strokeWidth="1.75"/>
    <path d="M490 112h152v40q0 13-13 13H505q-15 0-15-14Z" fill="#B9D9E6" stroke={ink} strokeWidth="1.75"/>
    <path d="M18 112H170M490 112H642" stroke={blue} strokeWidth="2.4"/>
    <g opacity={annotate}>
      <Label x={mix(92,142,zoom)} y={148} size={19} fill={blue} align="middle">N⁺</Label>
      <Label x={mix(566,518,zoom)} y={148} size={19} fill={blue} align="middle">N⁺</Label>
    </g>
    <g opacity={annotate*(1-ease(zoom,.18,.73))} stroke={ink} strokeWidth="2" fill="none">
      <path d="M87 111V73M573 111V73"/>
      <circle cx="87" cy="73" r="3" fill={ink}/><circle cx="573" cy="73" r="3" fill={ink}/>
      <Label x={87} y={59} size={17} align="middle">源极 S</Label>
      <Label x={573} y={59} size={17} align="middle">漏极 D</Label>
    </g>
    <g transform={`translate(0 ${yGate})`}>
      <path d="M330 57V27" stroke={gold} strokeWidth="3.2"/><circle cx="330" cy="27" r="3.6" fill={gold}/>
      <path d="M173 55l9-6h305v7Z" fill="#F5C869" stroke={ink} strokeWidth="1.25"/>
      <rect x="171" y="55" width="318" height="45" rx="2" fill={gold} stroke={ink} strokeWidth="2.1"/>
      <Label x={330} y={84} align="middle" size={21}>栅极 G</Label>
      <g opacity={field} fill="none" stroke="#604215" strokeWidth="1.55">
        {Array.from({length:12},(_,i)=><path key={i} d={`M${181+i*26.3} 94h6m-3-3v6`}/>)}
      </g>
    </g>
    <rect x="170" y={100+yOxide} width="320" height="12" fill={oxide} stroke={ink} strokeWidth="1.1"/>
    <g opacity={annotate*(1-ease(t,19.2,21.4))}>
      <path d="M485 106h26l17-17h20" fill="none" stroke="#785214" strokeWidth="1.3"/>
      <Label x={551} y={93} size={13} fill="#775114">栅氧</Label>
    </g>
    <g opacity={symbols}>
      <path d={`M170 113h320v${front-surface}H170Z`} fill="#9C98AE" opacity={.03+.19*field}/>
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
      <g fill={blue} opacity={formation*.34}>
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
      <rect x="298" y="214" width="64" height="21" rx="4" fill="#EDD8C3"/>
      <Label x={330} y={230} size={17} align="middle">P 型硅</Label>
    </g>
  </g>;
}

function Sidebar({t}:{t:number}) {
  const u=ease(t,21.2,44.5),focus=ease(t,19.9,23.2);
  const effect=ease(t,24,30.2),inv=ease(t,36,44.2);
  return <g transform="translate(933 173)" opacity={ease(t,8,10.9)*(1-ease(t,47.8,50.3))}>
    <path d="M0-6v385" stroke="#98A6A1" strokeWidth="1.2"/>
    <Label x={27} y={22} size={21}>观察硅表面</Label>
    <g transform="translate(28 46)">
      <rect x="0" y="27" width="235" height="46" rx="2" fill="#EAD4C0" stroke={ink} strokeWidth="1.2"/>
      <path d="M6 27h55v17H6ZM174 27h55v17h-55Z" fill="#B7D6E3" stroke={ink} strokeWidth="1"/>
      <rect x="62" y="6" width="111" height="17" fill={gold} stroke={ink} strokeWidth="1"/>
      <rect x="62" y="23" width="111" height="4" fill={oxide} stroke={ink} strokeWidth=".8"/>
      <rect x={mix(-3,54,focus)} y={mix(-1,21,focus)} width={mix(241,126,focus)} height={mix(77,31,focus)} fill="none" stroke={blue} strokeWidth="1.9" strokeDasharray="5 4"/>
    </g>
    <Label x={27} y={158} size={18} fill={soft}>栅源电压</Label>
    <Label x={266} y={158} size={24} fill={ink} align="end">{t<21.8?'0 V':t<44?'升高':'高'}</Label>
    <path d="M31 182H265" stroke="#C8C8B8" strokeWidth="5" strokeLinecap="round"/>
    <path d={`M31 182h${234*u}`} stroke={gold} strokeWidth="5" strokeLinecap="round"/>
    <circle cx={31+234*u} cy="182" r="7" fill={gold} stroke={ink} strokeWidth="1.6"/>
    <Label x={27} y={230} size={19}>源极、衬底接地</Label>
    <Label x={27} y={260} size={19}>漏极保持小正电压</Label>
    <g transform="translate(34 306)">
      <Charge x={0} y={0} kind="hole" r={7.5}/><Label x={16} y={6} size={17} fill={soft}>空穴</Label>
      <g opacity={effect}>
        <Charge x={95} y={0} kind="ion" r={6.5}/><Label x={109} y={6} size={17} fill={soft}>固定受主离子</Label>
      </g>
      <g opacity={inv}><Charge x={0} y={37} kind="electron" r={7}/><Label x={16} y={43} size={17} fill={soft}>电子</Label></g>
    </g>
  </g>;
}

function Header({t}:{t:number}) {
  const titles=['栅极怎样控制电流？','栅压为零时','只把栅压调高','一条沟道正在形成','电子往哪边走？','栅压控制沟道'];
  const from=[0,10.2,21,35.2,50.3,59.7];
  return <g>
    <path d="M58 49h36" stroke={gold} strokeWidth="4"/>
    <Label x={106} y={56} size={21}>增强型 N 沟道 MOSFET</Label>
    {titles.map((s,i)=>{
      const show=i?ease(t,from[i],from[i]+.53):1;
      const hide=i+1<titles.length?ease(t,from[i+1]-.33,from[i+1]+.10):0;
      return <g key={s} opacity={show*(1-hide)} transform={`translate(0 ${6*(1-show)-5*hide})`}><Label x={55} y={123} size={48} weight={800}>{s}</Label></g>;
    })}
  </g>;
}

export function FieldLab({t}:{t:number}) {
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
      <pattern id="fl-hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2 2-2M0 8 8 0m-2 10 4-4" stroke="#BC997C" fill="none" strokeWidth="1"/></pattern>
      <clipPath id="fl-window"><rect x="43" y="153" width={right-43} height="408"/></clipPath>
    </defs>
    <rect width="1280" height="720" fill={paper}/>
    <Header t={t}/>
    <g opacity={1-ease(t,3.8,7.2)} transform={`translate(${175-110*into} 177) scale(${1.85-.42*into})`}><Symbol t={t}/></g>
    <g opacity={(1-ease(t,3.8,7.2))*ease(t,.5,1.5)}><Label x={343} y={558} size={22} align="middle" fill={soft}>电路符号</Label></g>
    <g opacity={ease(t,.55,2)*(1-ease(t,4.2,7.5))}>
      <path d="M470 345c35 0 22-48 69-48h42" stroke={gold} strokeWidth="2.4" fill="none" strokeDasharray="4 5"/>
      <path d="m574 291 7 6-7 6" stroke={gold} strokeWidth="2.4" fill="none"/>
      <Label x={823} y={490} size={22} align="middle" fill={soft}>沿硅片剖开</Label>
    </g>
    <g clipPath="url(#fl-window)">
      <g transform={`translate(${tx} ${ty}) scale(${scale})`} opacity={.43+.57*ease(t,.85,3.7)}>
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
