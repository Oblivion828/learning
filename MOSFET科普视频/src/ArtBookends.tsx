import type {ReactNode} from 'react';
import {Img} from 'remotion';

const ink='#112F34', paper='#F6F3E9', copper='#B95233', teal='#126A83';
const gold='#BA8A39', mint='#B9F4CA', pale='#B8CBC0';
const sans='"Microsoft YaHei","DengXian",sans-serif';
const latin='"Bahnschrift","Segoe UI",sans-serif';
const serif='"SimSun","Microsoft YaHei",serif';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function ease(t:number,a:number,b:number){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
function Label({x,y,size,children,fill=ink,weight=500,anchor='start',face=sans}:{
  x:number;y:number;size:number;children:ReactNode;fill?:string;weight?:number;anchor?:'start'|'middle'|'end';face?:string;
}){
  return <text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} fontFamily={face} textAnchor={anchor}>{children}</text>;
}

function Defs(){
  return <defs>
    <linearGradient id="ab-night" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#17393D"/><stop offset=".46" stopColor="#0F2A2F"/><stop offset="1" stopColor="#0B2027"/></linearGradient>
    <linearGradient id="ab-ivory" x1="0" y1="0" x2="1" y2=".7"><stop stopColor="#FEFBF2"/><stop offset=".59" stopColor={paper}/><stop offset="1" stopColor="#E5E2D2"/></linearGradient>
    <linearGradient id="ab-alloy" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#829C92"/><stop offset=".08" stopColor="#627C73"/><stop offset=".48" stopColor="#46625B"/><stop offset=".95" stopColor="#344D49"/><stop offset="1" stopColor="#6D8277"/></linearGradient>
    <linearGradient id="ab-glass" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#214740"/><stop offset=".30" stopColor="#163A34"/><stop offset=".8" stopColor="#102F2B"/><stop offset="1" stopColor="#193B34"/></linearGradient>
    <linearGradient id="ab-brass" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#EBC783"/><stop offset=".45" stopColor="#C59546"/><stop offset="1" stopColor="#8F6529"/></linearGradient>
    <linearGradient id="ab-n" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#81C0C5"/><stop offset=".4" stopColor="#438F9E"/><stop offset="1" stopColor="#1D6075"/></linearGradient>
    <linearGradient id="ab-p" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#F7AA7D"/><stop offset=".4" stopColor="#D87C54"/><stop offset="1" stopColor="#AE4D34"/></linearGradient>
    <radialGradient id="ab-sheen" cx=".79" cy=".14" r=".9"><stop stopColor="#D3F9DA" stopOpacity=".19"/><stop offset=".5" stopColor="#A4CEA9" stopOpacity=".03"/><stop offset="1" stopColor="#0D221D" stopOpacity="0"/></radialGradient>
    <pattern id="ab-grid" width="37" height="32" patternUnits="userSpaceOnUse"><path d="M37 0H0V32" fill="none" stroke="#507668" strokeWidth=".9"/><circle cx="18.5" cy="16" r=".9" fill="#5E8170"/></pattern>
    <pattern id="ab-paperlines" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M-3 3l6-6m-3 16L13 0m-3 16l6-6" stroke="#6E8275" strokeWidth=".7"/></pattern>
    <pattern id="ab-hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7l7-7" stroke="#734E39" opacity=".42" strokeWidth=".9"/></pattern>
    <clipPath id="ab-screen"><rect x="0" y="0" width="594" height="302" rx="11"/></clipPath>
  </defs>;
}
const waveAt=(x:number,shift:number,period:number,amplitude:number)=>{
  const phase=((x+shift)%period+period)%period/period;
  const level=phase<.065?ease(phase,0,.065):phase<.49?1:phase<.555?1-ease(phase,.49,.555):0;
  return -amplitude*level;
};
function waveform(width:number,shift:number,period:number,amplitude:number,base:number){
  let d='';
  for(let x=0;x<=width;x+=2)d+=(x?'L':'M')+x+' '+(base+waveAt(x,shift,period,amplitude)).toFixed(1);
  return d;
}
function Phosphor({d}:{d:string}){
  return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke="#75DEC0" strokeWidth="13" opacity=".09"/><path d={d} stroke="#94EABB" strokeWidth="7" opacity=".20"/><path d={d} stroke={mint} strokeWidth="3.8"/></g>;
}
function Screw({x,y}:{x:number;y:number}){
  return <g transform={`translate(${x} ${y})`}><circle r="4.7" fill="#5F746C" stroke="#304843" strokeWidth="1.2"/><path d="m-2.4 2.4 4.8-4.8" stroke="#BCC6AA" strokeWidth="1.1"/></g>;
}
function Scope({t}:{t:number}){
  const reveal=ease(t,4.5,6.0);
  const drift=ease(t,0,6.8);
  const d=waveform(544,t*34,127,68,237);
  return <g>
    <rect width="1280" height="720" fill="url(#ab-night)"/>
    <path d="M65 82H406" stroke="#617E75" strokeWidth="1"/>
    <Label x={65} y={65} size={20} fill={pale}>MOSFET</Label><Label x={405} y={65} size={19} fill={pale} anchor="end">电路观察室</Label>
    <Label x={60} y={220} size={60} weight={720} fill="#FFF1DA">只接直流电，</Label>
    <Label x={60} y={310} size={63} weight={720} fill="#FFF1DA">输出会怎样？</Label>
    <path d="M68 389h26" stroke="#E3B671" strokeWidth="4"/>
    <Label x={108} y={397} size={23} fill="#EDC685">电源</Label><Label x={197} y={397} size={23} fill="#BDCDC1">恒定直流</Label>
    <path d="M68 442h26" stroke={mint} strokeWidth="4"/>
    <Label x={108} y={451} size={23} fill={mint}>输出 A</Label>
    <g opacity={1-reveal}><Label x={211} y={451} size={23} fill="#BDCDC1">待观察</Label></g>
    <g opacity={reveal}><Label x={211} y={451} size={23} fill="#BDCDC1">高低交替</Label></g>
    <g transform={`translate(${497-6*drift} ${114-5*drift})`}>
      <rect x="10" y="17" width="711" height="423" rx="25" fill="#09191C" opacity=".55"/>
      <rect width="711" height="423" rx="23" fill="url(#ab-alloy)" stroke="#89A196" strokeWidth="2"/>
      <rect x="9" y="8" width="693" height="406" rx="18" stroke="#466059" fill="none"/>
      <rect x="20" y="25" width="625" height="341" rx="20" fill="#243D36" stroke="#A3AD94" strokeWidth="1.5"/>
      <rect x="26" y="29" width="612" height="331" rx="17" fill="#102823" stroke="#31483D" strokeWidth="2"/>
      <g transform="translate(35 42)" clipPath="url(#ab-screen)">
        <rect width="594" height="302" fill="url(#ab-glass)"/><rect width="594" height="302" fill="url(#ab-grid)"/>
        <rect width="594" height="302" fill="url(#ab-sheen)"/>
        <path d="M0 150h594M297 0v302" stroke="#73937C" strokeOpacity=".5" strokeWidth="1"/>
        {Array.from({length:33},(_,i)=><path key={i} d={`M${i*18.5} 147v6`} stroke="#8AA58A" strokeWidth=".9"/>)}
        <path d="M23 88H570" stroke="#E7C37D" strokeWidth="8" opacity=".13"/><path d="M23 88H570" stroke="#E7C37D" strokeWidth="3.6"/>
        <text x="9" y="93" fill="#EBD6A6" fontWeight="700" fontSize="16" fontFamily={latin}>+</text>
        <text x="9" y="239" fill={mint} fontWeight="700" fontSize="16" fontFamily={latin}>A</text>
        <g opacity={1-reveal}><path d="M23 238H570" stroke="#90A690" strokeDasharray="4 9" strokeWidth="1.5"/><circle cx="301" cy="236" r="23" fill="#173C31"/><Label x={301} y={247} size={31} face={latin} fill={mint} anchor="middle">?</Label></g>
        <g transform="translate(24 0)"><svg width={544*reveal} height={282} overflow="hidden"><Phosphor d={d}/></svg></g>
        <path d="M0 0H230L106 302H0Z" fill="#D5E7D5" opacity=".024"/>
      </g>
      <g transform="translate(671 88)">
        {[-1,1].map((i)=><g key={i} transform={`translate(0 ${(i+1)*45})`}>
          <circle cy="3" r="17" fill="#304841"/><circle r="15.5" fill="#6E8072" stroke="#243D37" strokeWidth="2"/>
          <circle r="12.5" fill="none" stroke="#A4AE91"/><path d={i>0?'M0 0l8 -7':'M0 0l-7 -9'} stroke="#DFDCC0" strokeWidth="2"/>
        </g>)}
        <circle cy="177" r="7" fill="#233E36" stroke="#8A9E83" strokeWidth="2"/><circle cy="177" r="3.5" fill="#E7DB97"/>
      </g>
      <path d="M38 386h162m-162 5h162m-162 5h162" fill="none" stroke="#2C463E" strokeWidth="1.5"/>
      <Label x={628} y={396} size={18} fill="#F2F1D7" anchor="end">电压随时间变化 · 示意慢放</Label>
      {[[14,16],[698,16],[14,408],[698,408]].map(([x,y])=><Screw key={x+'-'+y} x={x} y={y}/>)}
    </g>
  </g>;
}
function DieTile({x,y,p,t,delay}:{x:number;y:number;p:boolean;t:number;delay:number}){
  const f=ease(t,10.0+delay,10.9+delay);
  const k=p?copper:teal;
  return <g transform={`translate(${x} ${y+22*(1-f)})`} opacity={f}>
    <path d="M-52-37H38l16 14v60L42 48H-40l-12-10Z" fill={p?'#97472F':'#285767'}/>
    <path d="M-52-37l12-12h82l12 12v60L42 36h-82l-12-12Z" fill={p?'url(#ab-p)':'url(#ab-n)'} stroke={k} strokeWidth="1.8"/>
    <path d="M-42-31l7-6h66l10 9v42l-7 8h-71l-5-6Z" stroke={paper} strokeOpacity=".75" fill="none" strokeWidth="1.4"/>
    <path d="M-36 5v-24h18m45 27H12v12" stroke={paper} strokeOpacity=".50" fill="none" strokeWidth="1.4"/>
    <Label x={0} y={11} size={40} fill="#FCF4DA" weight={650} anchor="middle" face={latin}>{p?'P':'N'}</Label>
  </g>;
}
function OpenDie({t}:{t:number}){
  const open=ease(t,19,23.5);
  const oxide=9+open*16, gate=oxide+10+open*25;
  return <g transform={`translate(859 ${385-8*open})`}>
    <ellipse rx="249" ry="38" cy="100" fill="#8A9A8C" opacity=".11"/>
    <g transform="translate(-161 -8)">
      <path d="M0 0l80-43h322l-80 43Z" fill="#E7C7A4" stroke="#936E53" strokeWidth="2"/>
      <path d="M0 0h322v91H0Z" fill="#D3AC88" stroke="#936E53" strokeWidth="2"/>
      <path d="M322 0l80-43v90l-80 44Z" fill="#B68B70" stroke="#936E53" strokeWidth="2"/>
      <path d="M0 61h322v30H0Z" fill="url(#ab-hatch)" opacity=".64"/>
      {[13,256].map(x=><g key={x} transform={`translate(${x} 0)`}>
        <path d="M0 0l80-43h53L53 0Z" fill="#8BB9B8"/><path d="M0 0h53v21q0 9-10 9H10Q0 30 0 20Z" fill="#5C98A6"/>
      </g>)}
      <g transform={`translate(0 ${-oxide})`}>
        <path d="M66 0l80-43h190l-80 43Z" fill="#C5D7CE" stroke="#66877A" strokeWidth="1.5"/>
        <path d="M66 0h190v8H66Z" fill="#F1E0AA" stroke="#7A805F" strokeWidth="1"/>
      </g>
      <g transform={`translate(0 ${-gate})`}>
        <path d="M72 0l80-43h178l-80 43Z" fill="#D8AD61" stroke="#8B743F" strokeWidth="1.5"/>
        <path d="M72 0h178v11H72Z" fill="url(#ab-brass)"/><path d="M250 0l80-43v11l-80 43Z" fill="#9A743F"/>
      </g>
      <g opacity={ease(t,22.5,24.2)}>
        <path d={`M254 ${-oxide+4}h61l38-28h65`} fill="none" stroke="#785F2E" strokeWidth="1.5"/>
        <Label x={420} y={-oxide-19} size={20} fill="#705628">栅介质</Label>
      </g>
    </g>
  </g>;
}
function Cover({t}:{t:number}){
  const cut=ease(t,18.35,19.45);
  return <g>
    <rect width="1280" height="720" fill="url(#ab-ivory)"/>
    <path d="M66 84H1211" stroke="#A2AC99" strokeWidth="1.1"/>
    <Label x={69} y={65} size={20} weight={700} fill={teal} face={latin}>MOSFET</Label>
    <Label x={1208} y={65} size={19} weight={550} fill="#50675E" anchor="end">金属–氧化物–半导体场效应晶体管</Label>
    <g opacity={1-cut} transform={`translate(${-24*cut} 0)`}>
      <Label x={64} y={230} size={75} weight={800}>六只晶体管</Label>
      <Label x={63} y={339} size={81} weight={780}>怎样自己</Label>
      <Label x={59} y={464} size={112} fill={copper} weight={730} face={serif}>打拍子？</Label>
      <path d="M70 525H482" stroke="#A4A895" strokeWidth="1.4"/>
      {[0,1,2].map(i=>{
        const select=ease(t,13.6+i*.75,14.6+i*.75);
        const x=715+i*172;
        return <g key={i}>
          <rect x={x-65} y="153" width="130" height="292" rx="14" fill="none" stroke="#C1BAA4" strokeDasharray="2 7" strokeWidth="1.3" opacity={.24+.76*select}/>
          <path d={`M${x-60} 454v12h120v-12`} fill="none" stroke="#827E62" strokeWidth="2" opacity={select}/>
          <DieTile x={x} y={236} p t={t} delay={i*.32}/><DieTile x={x} y={374} p={false} t={t} delay={i*.32+.18}/>
        </g>;
      })}
      <g opacity={ease(t,14.5,16.2)}><Label x={887} y={523} size={26} fill="#586C60" anchor="middle">三对互补器件</Label></g>
    </g>
    <g opacity={cut}>
      <Label x={63} y={233} size={63} weight={720}>先拆开一只</Label>
      <Label x={59} y={328} size={82} weight={730} fill={teal}>N 型管。</Label>
      <path d="M69 395H144" stroke={gold} strokeWidth="4"/>
      <Label x={69} y={452} size={29} fill="#495C53">栅极隔着绝缘层，</Label>
      <Label x={69} y={503} size={29} fill="#495C53">怎样控制电流？</Label>
      <OpenDie t={t}/>
    </g>
  </g>;
}
const Canvas=({children}:{children:ReactNode})=><svg viewBox="0 0 1280 720" width="1280" height="720" fontFamily={sans} style={{display:'block'}}>{children}</svg>;
export function ArtOpening({t}:{t:number}){
  const turn=ease(t,9.45,10.36);
  return <Canvas><Defs/>{turn<1&&<Scope t={t}/ >}{turn>0&&<g opacity={turn} transform={`translate(0 ${12*(1-turn)})`}><Cover t={t}/></g>}</Canvas>;
}

function SiliconWafer({t}:{t:number}){
  const tilt=-11+ease(t,0,5)*2.5;
  return <g transform={`translate(311 269) rotate(${tilt}) scale(1 .84)`}>
    <defs>
      <linearGradient id="ab-wafer" x1=".07" x2=".92" y1=".90" y2=".06"><stop stopColor="#29495F"/><stop offset=".14" stopColor="#69949E"/><stop offset=".28" stopColor="#D0BB90"/><stop offset=".42" stopColor="#B88C91"/><stop offset=".54" stopColor="#9B9CBA"/><stop offset=".69" stopColor="#9CC9BC"/><stop offset=".84" stopColor="#EFD0A4"/><stop offset="1" stopColor="#537C83"/></linearGradient>
      <pattern id="ab-wafer-dies" width="37" height="36" patternUnits="userSpaceOnUse">
        <path d="M1 1H35V34H1Z" stroke="#183F49" strokeWidth="1.5" fill="#193C42" fillOpacity=".08"/>
        <path d="M4 5h17v12h-7v11H5z M23 7h8v21h-7v-5h-7" fill="none" stroke="#254654" strokeWidth="1.3" opacity=".76"/>
        <path d="M6 8h10m-10 3h10m-9 10h5m11-9h7m-7 3h7m-7 3h6" stroke="#E9DDC4" strokeWidth=".95" opacity=".72"/>
      </pattern>
      <clipPath id="ab-disc"><path d="M-245 0a245 245 0 1 1 264 244l-9-6-9 7A245 245 0 0 1-245 0Z"/></clipPath>
    </defs>
    <circle cy="6" r="246" fill="#0A262C" stroke="#566D6B" strokeWidth="2"/>
    <g clipPath="url(#ab-disc)"><rect x="-250" y="-250" width="500" height="500" fill="url(#ab-wafer)"/><rect x="-250" y="-250" width="500" height="500" fill="url(#ab-wafer-dies)"/>
      <rect x="-90" y="-360" width="31" height="720" fill="#FCF4CE" opacity=".16" transform={`rotate(33) translate(${t*12} 0)`}/>
    </g>
    <circle r="244" fill="none" stroke="#D3D5B7" strokeWidth="1.5"/>
    <g opacity={ease(t,.6,2.5)}><path d="M28-51h-9v10m47-10h9v10M19-15v8h9m47-8v8h-9" fill="none" stroke="#FFF0A1" strokeWidth="3.1"/></g>
  </g>;
}
function Rings({t}:{t:number}){
  const show=ease(t,4.1,5.5);
  const buffer=ease(t,6,7.8);
  const w=116;
  return <g opacity={show} transform="translate(180 333)">
    <path d="M-52 0H577V92H-52Z" fill="none" stroke="#94BCB0" strokeWidth="3.5"/>
    <path d="M243 86l-12 6 12 6" fill="none" stroke="#AACABD" strokeWidth="2.5"/>
    <g opacity={buffer}><path d="M577 0H891" stroke="#E6AF64" strokeWidth="3.5"/><circle cx="891" r="7" fill="#ECD39B"/><Label x={897} y={49} size={22} fill="#EED49C" anchor="end">接测量端</Label></g>
    {Array.from({length:6},(_,i)=>{
      const output=i===5;
      const x=output?743:15+i*w;
      const cycle=(Math.max(t-4,0)*1.32)%5;
      const active=output?0:Math.max(0,1-Math.min(Math.abs(cycle-i),5-Math.abs(cycle-i))*1.9);
      return <g key={i} transform={`translate(${x} 0)`} opacity={output?buffer:1}>
        <path d="M-31-30L25 0-31 30Z" fill={output?'#795237':'#1D5352'} stroke={output?'#EABD80':'#A1D9C6'} strokeWidth="3.5" strokeLinejoin="round"/>
        <path d="M-28-25L18 0-28 25Z" fill="#B9DD9F" opacity={active*.73}/>
        <circle cx="34" r="8" fill="#102C2E" stroke={output?'#EABD80':'#A1D9C6'} strokeWidth="3.5"/>
        <Label x={0} y={-54} size={output?31:27} weight={600} anchor="middle" face={latin} fill={output?'#F2CF93':'#B9D5C8'}>{i+1}</Label>
      </g>;
    })}
    <circle cx="577" r="5.5" fill="#A1D9C6"/>
    <Label x={265} y={145} size={26} fill="#AFDAC5" anchor="middle">反馈环内 · 五级</Label>
    <g opacity={buffer}><Label x={742} y={145} size={26} fill="#EDC383" anchor="middle">环外 · 输出缓冲</Label></g>
  </g>;
}
export function ArtCoda({t,waferImage}:{t:number;waferImage?:string}){
  const toRing=ease(t,3.8,5.6), toEnd=ease(t,17.3,18.45);
  const trace=waveform(802,t*35,173,76,288);
  return <Canvas><Defs/>
    <rect width="1280" height="720" fill="url(#ab-night)"/>
    <g opacity={1-toEnd}>
      <g opacity={1-toRing}>
        <g transform={`translate(${582+18*ease(t,0,5)} ${48-9*ease(t,0,5)})`}>
          {waferImage?<foreignObject x="-32" y="20" width="659" height="452" style={{mixBlendMode:'lighten'}}><Img src={waferImage} style={{width:'100%',height:'100%',objectFit:'cover',display:'block',maskImage:'radial-gradient(ellipse 74% 83% at 44% 50%,#000 68%,transparent 98%)'}}/></foreignObject>:<SiliconWafer t={t}/>}
        </g>
        <path d="M65 109H493" stroke="#739183" strokeWidth="1.2"/>
        <Label x={64} y={86} size={23} fill={pale}>佐治亚理工学院</Label>
        <Label x={63} y={221} size={59} weight={700} fill="#F9F2DF">把它做进</Label>
        <Label x={61} y={321} size={78} weight={740} fill="#F9F2DF">一片晶圆。</Label>
        <Label x={66} y={397} size={25} fill="#D2BE91" face={latin}>ECE4452</Label>
        <Label x={208} y={397} size={24} fill={pale}>教学晶圆测试电路</Label>
      </g>
      <g opacity={toRing}>
        <Label x={67} y={78} size={20} fill={pale}>佐治亚理工学院 · ECE4452 测试电路</Label>
        <path d="M65 99H1212" stroke="#58796F" strokeWidth="1"/>
        <Label x={65} y={193} size={60} weight={720} fill="#FAF0D9">哪一级算进一圈？</Label>
      </g>
      <Rings t={t}/>
      <g opacity={ease(t,12.4,13.8)}>
        <path d="M177 516H1074" stroke="#54776C"/>
        <Label x={624} y={567} size={34} weight={700} fill="#EBD09A" anchor="middle">五级环的周期 ÷ 10 ≈ 单级平均延迟</Label>
      </g>
      <Label x={1209} y={607} size={18} fill="#BACABD" anchor="end">{t<5.8?'晶圆为 AI 生成的材质示意图':'测试电路据实验讲义重绘'}</Label>
    </g>
    <g opacity={toEnd}>
      <Label x={641} y={119} size={21} fill={pale} anchor="middle">回到开头的输出 A</Label>
      <g transform="translate(239 0)"><path d="M0 211h802m-802 77h802" stroke="#58786D" strokeDasharray="2 8" strokeWidth="1.5"/><Phosphor d={trace}/></g>
      <Label x={640} y={429} size={51} fill="#E7E4D2" anchor="middle" face={serif}>你看见的节拍，</Label>
      <Label x={640} y={516} size={62} weight={700} fill="#F6F0DA" anchor="middle">量的是每一级的传播延迟。</Label>
    </g>
  </Canvas>;
}
