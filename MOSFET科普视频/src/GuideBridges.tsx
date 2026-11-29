import type {ReactNode} from 'react';

const paper = '#F6F3E9';
const ink = '#112F34';
const copper = '#B95233';
const teal = '#126A83';
const gold = '#BA8A39';
const muted = '#526769';
const rule = '#B5B9AB';
const font = '"Microsoft YaHei","Segoe UI",sans-serif';

function ease(t:number, a:number, b:number) {
  const p = Math.min(1, Math.max(0, (t-a)/(b-a)));
  return p*p*(3-2*p);
}

function Text({x,y,children,size=25,color=ink,strong=false,anchor='start'}:{
  x:number; y:number; children:ReactNode; size?:number; color?:string; strong?:boolean; anchor?:'start'|'middle'|'end';
}) {
  return <text x={x} y={y} fill={color} textAnchor={anchor} fontSize={size} fontWeight={strong?720:500}>{children}</text>;
}

function Drawing({title,section,children}:{title:string;section:string;children:ReactNode}) {
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',fontFamily:font,background:paper}}>
    <rect width="1280" height="720" fill={paper}/>
    <path d="M63 44h29" stroke={gold} strokeWidth="4"/>
    <Text x={106} y={51} size={19} color={muted}>{section}</Text>
    <Text x={61} y={118} size={48} strong>{title}</Text>
    <path d="M64 143h1152" stroke={rule} strokeWidth="1.1"/>
    {children}
  </svg>;
}

// This is a switch-equivalent circuit. The output capacitor starts charged.
export function GuidePullup({t}:{t:number}) {
  const open = ease(t,2.65,3.2);
  const upper = ease(t,4.70,5.65);
  const active = 1-open;
  const level = 1-ease(t,.18,2.38);
  const state = t<2.65?'导通':'关断';
  const tracePoints = [];
  const progress = Math.min(1,t/7.8);
  for(let i=0;i<=Math.ceil(180*progress);i++){
    const s=Math.min(i/180,progress)*7.8;
    const value=1-ease(s,.18,2.38);
    tracePoints.push(`${(799+s/7.8*326).toFixed(2)},${(451-value*104).toFixed(2)}`);
  }
  return <Drawing section="从沟道回到输出端" title="一条路能拉低，谁来拉高？">
    <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M307 342H599m-63 0v73m-18 0h36m-36 11h36m-18 0v70m-21 0h42m-35 8h28m-21 8h14" stroke={ink}/>
      <path d="M307 342v51m0 66v47m-23 0h46m-38 9h30m-22 9h14" stroke={ink}/>
      <path d="M307 393V342H531" stroke={teal} opacity={active}/>
      <path d="M307 459v45" stroke={teal} opacity={active}/>
      <path d={`M307 459L${307-open*29} ${396-open*2}`} stroke={open>.5?ink:teal} strokeWidth="6"/>
      <circle cx="307" cy="393" r="5" stroke={open>.5?ink:teal} fill={paper}/>
      <circle cx="307" cy="459" r="5" stroke={open>.5?ink:teal} fill={paper}/>
      <path d="M237 418h26" stroke={rule} strokeDasharray="4 5"/>
      <g opacity={upper}>
        <path d="M275 177h64m-32 0v43m0 56v66" stroke={copper}/>
        <path d="M307 220v56" stroke={copper} strokeDasharray="4 7"/>
        <circle cx="307" cy="220" r="3.5" stroke={copper} fill={paper}/>
        <circle cx="307" cy="276" r="3.5" stroke={copper} fill={paper}/>
      </g>
    </g>
    <circle cx="307" cy="342" r="7" fill={teal}/>
    <circle cx="536" cy="342" r="5" fill={ink}/>
    <circle cx="605" cy="342" r="7" fill={paper} stroke={ink} strokeWidth="3"/>
    <Text x={611} y={326} size={23} anchor="end">输出</Text>
    <Text x={564} y={429} size={21} color={muted}>输出电容</Text>
    <Text x={236} y={402} size={26} anchor="end" strong>N 管</Text>
    <Text x={236} y={444} size={23} anchor="end" color={t<2.65?teal:muted}>{state}</Text>
    <Text x={307} y={561} size={21} anchor="middle" color={muted}>地</Text>
    <g opacity={upper}>
      <Text x={359} y={185} size={22} color={copper}>电源</Text>
      <Text x={352} y={255} size={26} color={copper} strong>谁来接通这条路？</Text>
    </g>
    <g opacity={level*.9} fill={copper}>
      {[0,1,2].map(i=><path key={i} d={`M${519+i*16} 400h7m-3.5-3.5v7`} fill="none" stroke={copper} strokeWidth="1.7"/>)}
    </g>
    <path d="M736 211h442v304l-12 12H725V223Z" fill="#173C42"/>
    <Text x={760} y={254} size={25} color="#F2F0DE" strong>输出电压</Text>
    <Text x={1141} y={254} size={18} color="#C5D6CB" anchor="end">示意</Text>
    <path d="M760 273h383" stroke="#577775"/>
    <path d="M799 310v155h334" fill="none" stroke="#859F97" strokeWidth="1.2"/>
    {[347,399,451].map(y=><path key={y} d={`M799 ${y}h328`} fill="none" stroke="#77918C" strokeDasharray="3 6" opacity=".55"/>)}
    <Text x={785} y={351} size={17} color="#F0C99F" anchor="end">高</Text>
    <Text x={785} y={454} size={17} color="#C4E6DF" anchor="end">低</Text>
    <polyline points={tracePoints.join(' ')} fill="none" stroke="#BEEDD1" strokeWidth="4" strokeLinejoin="round"/>
    <circle cx={799+326*progress} cy={451-level*104} r="5" fill="#F5EBBF"/>
    <Text x={1137} y={495} size={17} color="#CDDAD2" anchor="end">时间 →</Text>
  </Drawing>;
}

function Gate({x,y,scale,opacity=1}:{x:number;y:number;scale:number;opacity?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} stroke={ink} strokeWidth="4" strokeLinejoin="round">
    <path d="M0 -52l87 52-87 52Z" fill="#F8F8EA"/>
    <circle cx="97" r="9" fill={paper}/>
  </g>;
}

export function GuideFeedback({t}:{t:number}) {
  const chain = ease(t,4.95,6.15);
  const kick = ease(t,.75,1.05);
  const reaction = ease(t,1.55,1.86);
  const x = 255 - 25*chain;
  const y = 352;
  const scale = 1.47-.57*chain;
  const gateEnd = x+106*scale;
  const addSecond = ease(t,5.4,6.3);
  const addThird = ease(t,6.85,7.72);
  const feedback = ease(t,8.30,10.85);
  const names = 1-ease(t,4.76,5.5);
  const source = 1-ease(t,7.53,8.14);
  const inputColor = kick<.5?teal:copper;
  const outputColor = reaction<.5?copper:teal;
  return <Drawing section="从一对管子回到三对" title="下一次翻转从哪里来？">
    <g strokeWidth="4" fill="none" strokeLinecap="round">
      <path d={`M125 ${y}H${x}`} stroke={source>.5?inputColor:ink}/>
      <path d={`M${gateEnd} ${y}H${553-30*chain}`} stroke={outputColor}/>
      <g opacity={addSecond}><path d={`M523 ${y}h54m95 0h75`} stroke={ink}/></g>
      <g opacity={addThird}><path d={`M747 ${y}h177m95 0h100`} stroke={ink}/></g>
      <path d={`M1119 ${y}v97q0 18-18 18H149q-24 0-24-24v-56`} stroke={gold}
        strokeDasharray="1" strokeDashoffset={1-feedback} pathLength={1} opacity={feedback>0?1:0}/>
    </g>
    <Gate x={x} y={y} scale={scale}/>
    <Gate x={577} y={y} scale={.9} opacity={addSecond}/>
    <Gate x={924} y={y} scale={.9} opacity={addThird}/>
    <circle cx="125" cy={y} r="6" fill={paper} stroke={source>.5?inputColor:ink} strokeWidth="3"/>
    <circle cx={553-30*chain} cy={y} r="5.5" fill={outputColor}/>
    <g opacity={names}>
      <Text x={125} y={294} size={23} color={muted} anchor="middle">外部输入</Text>
      <Text x={125} y={403} size={28} anchor="middle" strong color={inputColor}>{kick<.5?'低':'高'}</Text>
      <Text x={552} y={294} size={23} color={muted} anchor="middle">输出</Text>
      <Text x={552} y={403} size={28} anchor="middle" strong color={outputColor}>{reaction<.5?'高':'低'}</Text>
      <Text x={326} y={496} size={23} anchor="middle" color={muted}>一对 MOSFET</Text>
      <path d="M732 239v224" stroke={rule}/>
      <Text x={782} y={300} size={22} color={muted}>输入</Text>
      <Text x={782} y={416} size={22} color={muted}>输出</Text>
      <path d="M850 305h316m-316 112h316" stroke={rule} strokeWidth="1" strokeDasharray="4 7"/>
      <g fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M853 309h67l10-40h232" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,.08,3.75)} stroke={copper}/>
        <path d="M853 376h111l10 40h188" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,.08,3.75)} stroke={teal}/>
      </g>
    </g>
    <g opacity={chain}>
      {[x+37,614,961].map((center,i)=><g key={i} opacity={[1,addSecond,addThird][i]}>
        <Text x={center} y={272} size={23} anchor="middle" color={muted}>第{['一','二','三'][i]}对</Text>
      </g>)}
      <g opacity={ease(t,9.5,10.72)}><circle cx="125" cy="387" r="4.5" fill={paper} stroke={gold} strokeWidth="2.3"/>
        <Text x={620} y={537} size={25} anchor="middle" color={muted}>把末端送回起点？</Text>
      </g>
    </g>
  </Drawing>;
}
