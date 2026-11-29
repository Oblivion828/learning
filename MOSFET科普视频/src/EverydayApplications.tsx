import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const mint = '#73ebdc';
const gold = '#ffd28a';
const violet = '#b7a5ff';
const ink = '#f0f8ff';
const dim = '#a6bfce';
const panel = '#10283b';
const line = '#35566d';
const font = '"Microsoft YaHei", "Segoe UI", sans-serif';
const labels = [
  {tag:'电源转换', title:'充电器里的小开关', note:'快速通断，控制能量传递'},
  {tag:'电机调速', title:'风扇怎么越转越快？', note:'调节每个周期内的导通比例'},
  {tag:'汽车电驱', title:'电池的电，怎么让车轮转？', note:'牵引逆变器：直流 → 交流'},
  {tag:'逻辑芯片', title:'芯片里的栅极，也在换形状', note:'从鳍式晶体管到全环绕栅'},
];
export const applicationSeconds = 42;
const shotSeconds = applicationSeconds / labels.length;
const unit = (n:number) => Math.min(1, Math.max(0, n));
const smooth = (n:number) => { const t=unit(n); return t*t*(3-2*t); };
const appear = (s:number,at:number,span=.5) => smooth((s-at)/span);

function Label({x,y,children,color=dim,size=20}:{x:number;y:number;children:React.ReactNode;color?:string;size?:number}) {
  return <text x={x} y={y} fill={color} textAnchor="middle" fontSize={size} fontWeight="650">{children}</text>;
}

function Flow({d,s,color=mint,opacity=1}:{d:string;s:number;color?:string;opacity?:number}) {
  return <g opacity={opacity}>
    <path d={d} fill="none" stroke={line} strokeWidth="5" strokeLinecap="round"/>
    <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray="3 20" strokeDashoffset={-s*88}/>
  </g>;
}

function Charger({s}:{s:number}) {
  const period = s % 1.2;
  const on = period < .58;
  const reveal = appear(s,.52);
  const steady = appear(s,6.3,.5);
  return <>
    <Flow d="M152 181H292" s={s} opacity={reveal}/>
    <Flow d="M665 181H852" s={s} color={gold} opacity={reveal}/>
    <g transform="translate(28 100)">
      <rect width="124" height="160" rx="22" fill={panel} stroke={line} strokeWidth="2"/>
      <rect x="22" y="35" width="80" height="76" rx="28" fill="#19384c"/>
      <path d="M46 55v18m32-18v18m-21 17h10" stroke={dim} strokeWidth="7" strokeLinecap="round"/>
      <Label x={62} y={145}>插座</Label>
    </g>
    <g transform="translate(292 53)">
      <rect width="374" height="257" rx="29" fill="#153146" stroke={line} strokeWidth="2"/>
      <Label x={187} y={44} color={ink} size={23}>开关电源</Label>
      <rect x="35" y="70" width="304" height="118" rx="16" fill="#0b1e2d" stroke={on?mint:line} strokeWidth="2"/>
      <path d="M57 120h86m86 0h88" stroke={on?mint:line} strokeWidth="4"/>
      <line x1="143" y1="120" x2="229" y2={on?120:94} stroke={on?mint:dim} strokeWidth="5" strokeLinecap="round"/>
      <circle cx="143" cy="120" r="6" fill={on?mint:dim}/><circle cx="229" cy="120" r="6" fill={on?mint:dim}/>
      <Label x={187} y={164} color={on?mint:dim} size={19}>MOSFET · {on?'导通':'关断'}</Label>
      <Label x={187} y={230} color={dim} size={18}>开关动作 · 慢速示意</Label>
    </g>
    <g transform="translate(851 42)">
      <rect width="168" height="276" rx="27" fill="#0a1b2b" stroke="#688497" strokeWidth="3"/>
      <rect x="11" y="14" width="146" height="246" rx="21" fill="#142d40"/>
      <rect x="59" y="26" width="50" height="7" rx="3.5" fill={line}/>
      <circle cx="84" cy="125" r="49" fill="#204252" stroke={mint} strokeWidth="3" opacity={.65+.35*steady}/>
      <path d="M92 91 62 132h21l-7 28 30-43H84Z" fill={mint}/>
      <Label x={84} y={210} color={ink} size={20}>充电中</Label>
    </g>
    <g opacity={steady} transform={`translate(0 ${(1-steady)*10})`}>
      <rect x="690" y="218" width="138" height="58" rx="13" fill="#243342" stroke="#79694f"/>
      <path d="M724 237h70" stroke={gold} strokeWidth="3" strokeLinecap="round"/>
      <Label x={759} y={261} color={gold} size={16}>稳定直流</Label>
    </g>
  </>;
}

function Fan({s}:{s:number}) {
  const up = appear(s,4.4,2.4);
  const duty = .28+.47*up;
  const rampTime = s-4.4;
  const ramp = unit(rampTime/2.4);
  const angle = 80*s+145*(2.4*(ramp**3-.5*ramp**4)+Math.max(0,rampTime-2.4));
  const wave = Array.from({length:4},(_,i) => {
    const x=34+i*102;
    return `H${x}V75H${x+102*duty}V143H${x+102}`;
  }).join('');
  return <>
    <g transform="translate(32 14)">
      <circle cx="213" cy="159" r="143" fill="#0c2235" stroke={line} strokeWidth="3"/>
      {[121,98,74].map(r=><circle key={r} cx="213" cy="159" r={r} fill="none" stroke="#24465b" strokeWidth="1.5"/>)}
      <g transform={`translate(213 159) rotate(${angle})`}>
        {[0,90,180,270].map(d=><path key={d} d="M2-15C-23-83 10-119 51-103c30 13 4 68-29 95Z" transform={`rotate(${d})`} fill="#3faeaf" stroke={mint} strokeWidth="2"/>)}
      </g>
      <circle cx="213" cy="159" r="24" fill={panel} stroke={mint} strokeWidth="3"/>
      <path d="M194 302v14h-54m92-14v14h54" fill="none" stroke={line} strokeWidth="6" strokeLinecap="round"/>
      <g opacity={up} stroke={mint} strokeLinecap="round">
        <path d="M68 95q-15 20-19 49m297 84q13-19 18-48" fill="none" strokeWidth="3"/>
        <path d="M54 85q-18 24-23 59m331 96q15-25 20-52" fill="none" strokeWidth="2" opacity=".5"/>
      </g>
    </g>
    <g transform="translate(516 43)">
      <rect width="504" height="272" rx="22" fill={panel} stroke={line} strokeWidth="2"/>
      <Label x={252} y={40} color={ink} size={23}>开关信号（PWM）</Label>
      <path d="M33 75h437M33 143h437" stroke={line} strokeDasharray="5 7" strokeWidth="2"/>
      {Array.from({length:4},(_,i)=><rect key={i} x={34+i*102} y="75" width={102*duty} height="68" fill={mint} opacity=".14"/>)}
      <path d={`M33 143${wave}H470`} fill="none" stroke={mint} strokeWidth="4" strokeLinejoin="round"/>
      <path d={`M34 174h${102*duty}m0-8v16M34 166v16`} fill="none" stroke={gold} strokeWidth="2.5"/>
      <Label x={252} y={217} color={gold} size={24}>导通占比 · {Math.round(duty*100)}%</Label>
      <Label x={252} y={248} size={16}>每周期时长相同 · 数值为示意</Label>
    </g>
  </>;
}

function ElectricCar({s}:{s:number}) {
  const blocks = appear(s,1.6);
  const chip = appear(s,5.6);
  const sine = Array.from({length:87},(_,i)=>{
    const x=587+i*2;
    return `${i===0?'M':'L'}${x} ${179+11*Math.sin(i/5-s*5)}`;
  }).join('');
  return <>
    <path d="M128 192 153 158 264 134l116-83q34-23 83-23h177q57 0 105 37l95 72 100 23q35 8 43 43l7 43h-54q-7-53-62-53t-65 53H316q-9-53-65-53t-64 53h-69v-23q0-16 10-31Z" fill="#11283b" stroke="#67859c" strokeWidth="3.5" opacity={1-.24*blocks}/>
    <path d="M383 127l57-57q10-10 31-10h159q44 0 86 31l51 36Z" fill="#1d3b50" stroke={line} strokeWidth="2"/>
    {[252,873].map(x=><g key={x}>
      <circle cx={x} cy="252" r="47" fill="#0a1d2e" stroke="#4f748d" strokeWidth="3"/>
      <circle cx={x} cy="252" r="24" fill="#1c384d" stroke={line} strokeWidth="2"/>
      <path d={`M${x-15} 252h30m-15-15v30`} stroke="#6c8d9d" strokeWidth="3" transform={`rotate(${s*110} ${x} 252)`}/>
    </g>)}
    <path d="M100 303h920" stroke={line} strokeWidth="2"/>
    <g opacity={blocks}>
      <Flow d="M318 179h83" s={s}/>
      <path d={sine} fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round"/>
      <Flow d="M906 179h40" s={s} color={gold}/>
      {[{x:161,w:158,label:'动力电池',sub:'直流输出',tone:mint},{x:400,w:188,label:'牵引逆变器',sub:'开关变换',tone:gold},{x:759,w:147,label:'电机',sub:'交流驱动',tone:gold}].map(b=><g key={b.x}>
        <rect x={b.x} y="136" width={b.w} height="87" rx="13" fill="#0b1d2b" stroke={b.tone} strokeWidth="2"/>
        <Label x={b.x+b.w/2} y={173} size={21} color={ink}>{b.label}</Label>
        <Label x={b.x+b.w/2} y={202} size={16} color={b.tone}>{b.sub}</Label>
      </g>)}
      <g opacity={chip}>
        <path d="M494 223v34" stroke={gold} strokeWidth="2"/>
        <rect x="338" y="258" width="312" height="58" rx="15" fill="#342e2a" stroke={gold} strokeWidth="1.5"/>
        <Label x={494} y={295} color={gold} size={22}>一些车型采用 SiC MOSFET</Label>
      </g>
    </g>
  </>;
}

function Chips({s}:{s:number}) {
  const modern = appear(s,2.6,.65);
  const example = appear(s,6.9,.5);
  const scan = .66+.30*Math.sin(s*4);
  return <>
    <g transform="translate(44 0)">
      <rect width="428" height="257" rx="24" fill={panel} stroke={line} strokeWidth="2"/>
      <Label x={214} y={44} color={ink} size={25}>鳍式（FinFET）</Label>
      <path d="M85 205h258" stroke={line} strokeWidth="4" strokeLinecap="round"/>
      <path d="M180 204V116q0-18 18-18h32q18 0 18 18v88" fill="none" stroke={violet} strokeWidth="15" strokeLinejoin="round"/>
      <path d="M195 204v-88q0-3 3-3h32q3 0 3 3v88" fill={mint} opacity={scan}/>
      <Label x={214} y={237} size={18}>栅极从三面控制沟道</Label>
    </g>
    <g opacity={modern}>
      <path d="M495 132h51m-14-12 14 12-14 12" stroke={gold} strokeWidth="4" strokeLinecap="round" fill="none"/>
      <g transform="translate(566 0)">
        <rect width="428" height="257" rx="24" fill={panel} stroke={line} strokeWidth="2"/>
        <Label x={214} y={44} color={ink} size={25}>全环绕栅（GAA）</Label>
        {[100,139,178].map(y=><g key={y}>
          <rect x="132" y={y-13} width="164" height="26" rx="13" fill={violet}/>
          <rect x="139" y={y-8} width="150" height="16" rx="8" fill="#172a42"/>
          <rect x="142" y={y-5} width="144" height="10" rx="5" fill={mint} opacity={.84+.16*scan}/>
        </g>)}
        <Label x={214} y={237} size={18}>栅极绕住每一层纳米片沟道</Label>
      </g>
    </g>
    <g transform="translate(49 293)">
      <circle cx="8" cy="0" r="6" fill={mint}/><Label x={51} y={6} size={17}>沟道</Label>
      <circle cx="109" cy="0" r="6" fill={violet}/><Label x={152} y={6} size={17}>栅极</Label>
      <Label x={271} y={6} size={15}>剖面简图</Label>
    </g>
    <g opacity={example}>
      <rect x="572" y="269" width="421" height="52" rx="14" fill="#322d2b" stroke="#a78357"/>
      <Label x={783} y={302} color={gold} size={21}>台积电 N2 · 2025 年第四季度量产</Label>
    </g>
  </>;
}

const drawings = [Charger,Fan,ElectricCar,Chips];

export function EverydayApplications() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seconds = frame/fps;
  const idx = Math.max(0, Math.min(labels.length-1,Math.floor(seconds/shotSeconds)));
  const s = seconds-idx*shotSeconds;
  const current = labels[idx];
  const Art = drawings[idx];
  const fadeIn = appear(s,0,.34);
  const fadeOut = idx<labels.length-1 ? 1-appear(s,shotSeconds-.29,.29) : 1;
  const fade = fadeIn*fadeOut;
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 72% 45%, #142f43, #0c1c2c 62%, #081622)',fontFamily:font,color:ink}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(#52758d17 1px,transparent 1px),linear-gradient(90deg,#52758d17 1px,transparent 1px)',backgroundSize:'34px 34px'}}/>
    <div style={{position:'absolute',top:44,left:76,right:76,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <div style={{display:'flex',alignItems:'center',gap:14,fontSize:20,fontWeight:800,color:mint}}>
        <div style={{width:12,height:12,background:mint,borderRadius:3}}/>MOSFET 走进生活
      </div>
      <div style={{display:'flex',gap:7}}>{labels.map((item,i)=><div key={item.tag} style={{height:4,width:29,background:line,borderRadius:3,overflow:'hidden'}}><div style={{width:`${unit(seconds/shotSeconds-i)*100}%`,height:'100%',background:mint}}/></div>)}</div>
    </div>
    <div style={{position:'absolute',top:82,left:76,right:76,borderTop:`1px solid ${line}`}}/>
    <AbsoluteFill style={{opacity:fade}}>
      <div style={{position:'absolute',left:76,top:107,transform:`translateY(${10*(1-fadeIn)}px)`}}>
        <div style={{fontSize:18,color:gold,fontWeight:750,letterSpacing:1}}>{String(idx+1).padStart(2,'0')}  /  {current.tag}</div>
        <div style={{fontSize:48,fontWeight:800,lineHeight:1.3,marginTop:6}}>{current.title}</div>
        <div style={{fontSize:21,color:dim,marginTop:6}}>{current.note}</div>
      </div>
      <div style={{position:'absolute',left:76,right:76,top:244,height:366,border:`1px solid ${line}`,borderRadius:24,background:'#0b2131bf',overflow:'hidden'}}>
        <svg viewBox="0 0 1056 344" width="1056" height="344" style={{position:'absolute',left:36,top:12}} role="img" aria-label={current.title}>
          <Art s={s}/>
        </svg>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
}
