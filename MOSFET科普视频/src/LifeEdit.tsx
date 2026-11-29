import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {storyFrame} from './LifeApplicationsFootage';

const ink = '#102b36';
const dark = '#0e202c';
const pale = '#f3f3eb';
const mint = '#81edce';
const green = '#116e63';
const amber = '#ffd390';
const sans = '"Microsoft YaHei","Segoe UI",sans-serif';
const numeric = '"Bahnschrift","Segoe UI","Microsoft YaHei",sans-serif';
const limit = (x:number) => Math.max(0,Math.min(1,x));
function ease(t:number,a:number,b:number) {
  const p=limit((t-a)/(b-a));
  return p*p*(3-2*p);
}
const place = (left:number,top:number,extra:CSSProperties={}):CSSProperties =>
  ({position:'absolute',left,top,...extra});

function Photo({src,style}:{src:string;style?:CSSProperties}) {
  return <Img src={src} style={{width:'100%',height:'100%',objectFit:'cover',...style}}/>;
}
function Footage({file,t,first,last,style}:{file:string;t:number;first:number;last:number;style?:CSSProperties}) {
  return <Photo src={storyFrame(file,Math.min(last,first+Math.max(0,Math.round(t*30))))} style={style}/>;
}
function Label({text,y=58}:{text:string;y?:number}) {
  return <div style={place(64,y,{color:mint,fontWeight:700,fontSize:19,letterSpacing:1.6})}>{text}</div>;
}
function Title({children,y=95}:{children:ReactNode;y?:number}) {
  return <div style={place(61,y,{fontSize:54,fontWeight:800,lineHeight:1.23,letterSpacing:-1,color:'#fff',textShadow:'0 2px 15px #07141aaa'})}>{children}</div>;
}
function IntroFan({t}:{t:number}) {
  return <AbsoluteFill>
    <Footage file="fan-cooler.mp4" t={t} first={39} last={243} style={{transform:`scale(${1.03+.035*ease(t,0,4)})`}}/>
    <AbsoluteFill style={{background:'linear-gradient(90deg,#071720e3, #07172055 45%, transparent 73%)'}}/>
    <Label text="电脑散热风扇"/>
    <Title>开关，也能调速？</Title>
    <div style={place(66,535,{fontSize:20,color:'#fff',opacity:ease(t,.4,.9)})}>四线风扇的 PWM 控制</div>
  </AbsoluteFill>;
}

function PulseTraces({duty,t}:{duty:number;t:number}) {
  const x=23, high=32, low=95, period=152;
  let trace=`M${x} ${high}`;
  for(let i=0;i<3;i++) {
    const end=x+(i+1)*period;
    trace+= duty>.998?` H${end}`:` H${end-period*(1-duty)} V${low} H${end}${i<2?` V${high}`:''}`;
  }
  const phase=(Math.max(0,t)*.37)%1;
  const markerX=x+period*(1+phase);
  return <svg viewBox="0 0 545 165" style={place(56,261,{width:545,height:165})} fontFamily={sans}>
    {[0,1,2,3].map(i=><line key={i} x1={x+i*period} y1="13" x2={x+i*period} y2="120" stroke="#8aa99d" strokeDasharray="3 5"/>)}
    <path d={`M${x} ${low}h${period*3}`} stroke="#aac1b4" fill="none"/>
    <path d={trace} fill="none" stroke={green} strokeWidth="5" strokeLinejoin="round"/>
    <circle cx={markerX} cy={phase<duty?high:low} r="6" fill="#174e47" stroke={pale} strokeWidth="2"/>
    <path d={`M${x} 122v8h${period}v-8`} fill="none" stroke="#638c7e" strokeWidth="1.6"/>
    <text x={x+period/2} y="155" textAnchor="middle" fontSize="18" fill="#385e54">一个周期</text>
  </svg>;
}

function ManufacturerData({t}:{t:number}) {
  const next=ease(t,5.48,6.38);
  const showHigh=next===1;
  const changing=next>0 && !showHigh;
  const states=[{ratio:'50%',rpm:'≈ 1,100',value:1100,color:'#468e7f'},{ratio:'100%',rpm:'2,000',value:2000,color:'#f0ad56'}];
  return <AbsoluteFill style={{background:pale,color:ink}}>
    <div style={place(62,46,{fontSize:19,color:green,fontWeight:750})}>厂商数据   /   Noctua NF-A12x25 PWM</div>
    <div style={place(60,82,{fontSize:47,fontWeight:800})}>同一台风扇，两档指令</div>
    <div style={place(66,191,{fontSize:23,color:'#496963'})}>控制输入的高电平占比</div>
    <div style={place(67,222,{fontSize:43,fontWeight:800,fontFamily:numeric,color:green})}>{Math.round(50+50*next)}%</div>
    <PulseTraces duty={.5+next*.5} t={t}/>
    <div style={place(67,460,{fontSize:19,color:'#48645d'})}>{showHigh?'整个周期维持高电平':changing?'高电平时间变长':'高电平持续半个周期'}</div>
    <div style={place(620,173,{width:2,height:351,background:'#c3d4c9'})}/>
    <div style={place(677,189,{fontSize:23,color:'#496963'})}>风扇转速</div>
    <div style={place(674,220,{fontFamily:numeric,fontSize:100,fontWeight:760,lineHeight:1.12,letterSpacing:-3,opacity:changing?0:1})}>{showHigh?'2,000':'≈ 1,100'}</div>
    <div style={place(685,337,{fontSize:24,color:'#48645d'})}>转 / 分</div>
    {states.map((s,i)=>{
      const opacity=i===0?1:ease(t,5.56,6.18);
      return <div key={s.ratio} style={place(681,400+i*57,{width:510,height:42,opacity})}>
        <div style={{fontFamily:numeric,fontWeight:700,fontSize:22}}>{s.ratio}</div>
        <div style={place(84,5,{width:273,height:13,background:'#d9e3d9',borderRadius:7})}/>
        <div style={place(84,5,{width:273*s.value/2000*ease(t,i?5.5:.3,i?6.5:1.05),height:13,background:s.color,borderRadius:7})}/>
        <div style={place(372,-3,{fontFamily:numeric,fontWeight:700,fontSize:21})}>{s.rpm}</div>
      </div>;
    })}
    <div style={place(64,566,{color:'#556e66',fontSize:17})}>来源   Noctua PWM Specifications White Paper，第 7 页</div>
  </AbsoluteFill>;
}

function FanDrive({t}:{t:number}) {
  const labels=['PWM 指令','控制器','功率级','电机'];
  return <AbsoluteFill>
    <Footage file="fan.mp4" first={45} last={160} t={t*.75} style={{transform:`scale(${1.04+.035*ease(t,0,5)})`}}/>
    <AbsoluteFill style={{background:'linear-gradient(180deg,#07141acd, transparent 42%, #07141ac9 72%)'}}/>
    <Label text="散热风扇实拍"/>
    <Title>指令怎样带动叶片？</Title>
    <div style={place(65,469,{display:'flex',alignItems:'center',gap:12,background:'#0a1924e8',padding:'19px 24px',borderRadius:10})}>
      {labels.map((label,i)=>{
        const passed=ease(t,i*.54,i*.54+.4);
        return <div key={label} style={{display:'flex',gap:15,alignItems:'center'}}>
          {i>0&&<span style={{fontSize:26,color:mint,opacity:.5+.5*passed}}>→</span>}
          <span style={{fontSize:28,color:i===2?amber:'#fff',fontWeight:700,opacity:.4+.6*passed}}>{label}</span>
        </div>;
      })}
    </div>
  </AbsoluteFill>;
}

function Plug({t}:{t:number}) {
  return <AbsoluteFill>
    <Footage file="phone.mp4" t={t} first={54} last={250} style={{transform:`scale(${1.025+.05*ease(t,0,3.5)})`}}/>
    <AbsoluteFill style={{background:'linear-gradient(120deg,#071722cc,transparent 65%)'}}/>
    <Label text="手机充电器"/>
    <Title>给手机提供直流电</Title>
  </AbsoluteFill>;
}
function Charger({t}:{t:number}) {
  const bright=(t*1.4)%1<.48;
  const component=ease(t,1.1,1.55);
  return <AbsoluteFill style={{background:'#f2f0e9',color:ink}}>
    <div style={place(568,-40,{width:748,height:747,maskImage:'radial-gradient(ellipse,#000 42%,transparent 71%)'})}>
      <Photo src={staticFile('life-footage/charger-photo.jpg')} style={{transform:`scale(${1.07+.06*ease(t,0,4.5)})`}}/>
    </div>
    <div style={place(690,72,{width:506,height:450,opacity:component,overflow:'hidden',borderRadius:12,background:'#e7eeef'})}>
      <Photo src={staticFile('life-footage/mosfet.jpg')} style={{transform:`scale(${1.48+.05*ease(t,1.2,4.5)})`}}/>
      <div style={place(17,12,{fontSize:18,color:ink,fontWeight:700})}>独立器件示例 · IRFZ44N</div>
    </div>
    <div style={place(63,62,{fontSize:20,fontWeight:700,color:green})}>开关电源</div>
    <div style={place(61,104,{fontSize:47,fontWeight:800})}>能量分次传递</div>
    <svg viewBox="0 0 615 308" style={place(63,210,{width:615,height:308})} fontFamily={sans}>
      <text x="0" y="31" fill={ink} fontWeight="750" fontSize="26">功率 MOSFET</text>
      <path d="M3 96h79" stroke={green} strokeWidth="5"/><circle cx="85" cy="96" r="6" fill={green}/>
      <path d={`M88 96L145 ${bright?96:65}`} stroke={green} strokeWidth="5" strokeLinecap="round"/>
      <circle cx="150" cy="96" r="6" fill={green}/><path d="M154 96h64" stroke={green} strokeWidth="5"/>
      <text x="1" y="158" fill="#4e685d" fontSize="19">开关状态示意</text>
      <g opacity={ease(t,.45,1)}>
        <path d="M233 96h58m-9-6 9 6-9 6" stroke="#828e78" strokeWidth="3" fill="none"/>
        <rect x="301" y="60" width="171" height="72" rx="12" fill="#dce8de"/>
        <text x="387" y="106" textAnchor="middle" fill={ink} fontSize="23" fontWeight="700">储能与滤波</text>
      </g>
      <g opacity={ease(t,1.1,1.75)}>
        <path d="M387 139v44m-6-9 6 9 6-9" stroke={green} strokeWidth="3" fill="none"/>
        <text x="319" y="231" fill={green} fontWeight="750" fontSize="26">直流输出</text>
        <path d="M305 256h168" stroke={green} strokeWidth="4" strokeLinecap="round"/>
      </g>
    </svg>
    <div style={place(65,576,{fontSize:16,color:'#4f645a'})}>充电器照片   Gregory Varnum · CC BY-SA 4.0</div>
    <div style={place(690,553,{fontSize:16,color:'#405966',opacity:component})}>器件照片   Suyash Dwivedi · CC BY-SA 4.0</div>
  </AbsoluteFill>;
}

function Car({t}:{t:number}) {
  return <AbsoluteFill>
    <Footage file="ev-road.mp4" first={11} last={106} t={t} style={{objectPosition:'50% 48%',transform:`scale(${1.005+.03*ease(t,0,3.5)})`}}/>
    <AbsoluteFill style={{background:'linear-gradient(180deg,#081720b8,transparent 60%)'}}/>
    <Label text="电动车"/>
    <Title>从电池到电机</Title>
  </AbsoluteFill>;
}

function EnergyPath({t}:{t:number}) {
  return <div style={place(62,453,{width:710,height:106,background:'#081b28ed',borderRadius:12,border:'1px solid #8aafaf87',color:'#fff'})}>
    <svg viewBox="0 0 710 106" width="710" height="106" fontFamily={sans}>
      <text x="26" y="43" fill="#f3f8f6" fontWeight="700" fontSize="23">动力电池</text>
      <text x="27" y="77" fill={mint} fontSize="18">直流</text>
      <path d="M142 55H238" stroke="#73a7ad" strokeWidth="3" strokeLinecap="round"/>
      {[0,1,2].map(i=><circle key={i} cx={145+((t*28+i*29)%87)} cy="55" r="4" fill={mint}/>)}
      <rect x="247" y="24" width="128" height="62" rx="10" fill="#294555" stroke={amber}/>
      <text x="311" y="62" textAnchor="middle" fill={amber} fontWeight="700" fontSize="23">逆变器</text>
      {[0,1,2].map(i=>{
        const points = Array.from({length:94},(_,j)=>`${393+j*1.55},${55+14*Math.sin(j/93*2*Math.PI-i*2*Math.PI/3-t*2)}`).join(' ');
        return <polyline key={i} points={points} fill="none" stroke={[mint,amber,'#ccabff'][i]} strokeWidth="2"/>;
      })}
      <text x="565" y="43" fill="#fff" fontWeight="700" fontSize="23">驱动电机</text>
      <text x="565" y="77" fill={mint} fontSize="18">三相电流</text>
    </svg>
  </div>;
}
function Drive({t}:{t:number}) {
  const cabin=ease(t,4.7,5.05);
  return <AbsoluteFill>
    <Photo src={staticFile('life-footage/inverter.jpg')} style={{objectPosition:'50% 32%',transform:`scale(${1.015+.07*ease(t,0,5)})`,transformOrigin:'60% 32%'}}/>
    {cabin>0&&<AbsoluteFill style={{opacity:cabin}}><Footage file="ev.mp4" first={690} last={819} t={Math.max(0,t-4.7)} style={{objectPosition:'50% 58%'}}/></AbsoluteFill>}
    <AbsoluteFill style={{background:'linear-gradient(112deg,#061621ec, #06162190 25%,transparent 64%),linear-gradient(0deg,#0e1a2380,transparent 25%)'}}/>
    <div style={{opacity:1-cabin}}>
      <Label text="第三代丰田 Prius 混动系统"/>
      <Title>牵引逆变器</Title>
    </div>
    {cabin>0&&<div style={{opacity:cabin}}>
      <Label text="电驱功率器件"/>
      <Title>部分车型采用<br/>碳化硅 MOSFET</Title>
    </div>}
    <EnergyPath t={t}/>
    <div style={place(65,577,{color:'#fff',fontSize:16,textShadow:'0 1px 4px #000',opacity:1-cabin})}>逆变器照片   KaiBorgeest · CC BY-SA 4.0</div>
  </AbsoluteFill>;
}

const scenes = [
  {from:0,to:4,component:IntroFan},
  {from:4,to:14,component:ManufacturerData},
  {from:14,to:19,component:FanDrive},
  {from:19,to:22.5,component:Plug},
  {from:22.5,to:27,component:Charger},
  {from:27,to:30.5,component:Car},
  {from:30.5,to:38,component:Drive},
];
export function LifeEdit({t}:{t:number}) {
  return <AbsoluteFill style={{background:dark,fontFamily:sans,overflow:'hidden'}}>
    {scenes.map(({from,to,component:Scene})=>{
      const local=t-from;
      if(local<0 || t>=to+.25) return null;
      return <AbsoluteFill key={from} style={{opacity:from?ease(local,0,.25):1}}>
        <Scene t={Math.min(local,to-from)}/>
      </AbsoluteFill>;
    })}
  </AbsoluteFill>;
}
