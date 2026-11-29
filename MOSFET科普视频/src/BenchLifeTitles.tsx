import {AbsoluteFill, Img} from 'remotion';
import {storyFrame} from './LifeApplicationsFootage';
import {BenchOpening} from './BenchScope';

const ink='#0a201d', cream='#fff4d8', amber='#ffc88a', phosphor='#c2efb8';
const sans='"Microsoft YaHei","DengXian",sans-serif';
const serif='"STSong","SimSun",serif';
const eng='"Bahnschrift","Arial",sans-serif';
const unit=(x:number)=>Math.max(0,Math.min(1,x));
function ease(x:number,a:number,b:number){
  const u=unit((x-a)/(b-a));return u*u*(3-2*u);
}
const blend=(a:number,b:number,p:number)=>a+(b-a)*p;
const full={position:'absolute' as const,inset:0,width:'100%',height:'100%'};
type Props={t:number};

// The existing image sequences are 30 fps transcodes of the licensed live shots.
function Shot({kind,n,zoom=1,origin='center',dim=1}:{kind:'phone'|'fan-cooler';n:number;zoom?:number;origin?:string;dim?:number}){
  const [start,end]=kind==='phone'?[54,250]:[39,243];
  const frame=Math.max(start,Math.min(end,Math.round(n)));
  return <Img src={storyFrame(kind+'.mp4',frame)} style={{...full,objectFit:'cover',
    transform:`scale(${zoom})`,transformOrigin:origin,
    filter:`saturate(${kind==='phone'?.89:.77}) brightness(${dim})`}}/>;
}

function Shade({opacity=1}:{opacity?:number}){
  return <div style={{...full,opacity,background:'linear-gradient(0deg,rgba(3,15,13,.97) 0%,rgba(3,15,13,.81) 8%,rgba(3,15,13,.4) 20%,transparent 43%)'}}/>;
}
function CableTrace({t}:{t:number}){
  const reveal=ease(t,1.72,2.87), vanish=ease(t,2.95,3.09);
  if(!reveal||vanish===1) return null;
  return <svg viewBox="0 0 1280 720" style={full} fill="none" opacity={.67*(1-vanish)}>
    <path d="M1290 704Q1152 674 1038 630T861 560" stroke="#ffdea6" strokeWidth="2.2"
      strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-reveal}/>
  </svg>;
}
function ScreenPrint({t}:{t:number}){
  const enter=ease(t,4.65,6.55);
  const name=ease(t,5.29,6.62);
  const trace=ease(t,5.04,7.89);
  const end=ease(t,9.35,10.95);
  const radius=blend(1100,215,enter), center=943;
  const cy=356;
  const path='M0 511H98q15 0 24-7l52-37q10-7 22-7h349q14 0 22-8l33-32q7-7 19-7h74';
  const division='M746 414h53l7-98q1-6 6-6h44l5 100q1 4 6 4h48l7-98q1-6 6-6h44l5 100q1 4 6 4h48l7-98q1-6 6-6h44l5 100q1 4 6 4h182';
  return <AbsoluteFill>
    <div style={{...full,clipPath:`circle(${radius}px at ${center}px ${cy}px)`}}>
      <Shot kind="fan-cooler" n={43+(t-2.75)*25} zoom={1.026+.045*ease(t,3,8)} origin="72% 52%" dim={1-.25*enter}/>
    </div>
    <div style={{...full,background:'linear-gradient(90deg,#0b211e 6%,#112d28e6 41%,#102b2510 67%,#102c26aa)',opacity:enter}}/>
    <svg viewBox="0 0 1280 720" style={full} fill="none">
      <defs><linearGradient id="title-round-print" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#355145"/><stop offset=".52" stopColor="#f1cf9a"/><stop offset="1" stopColor="#57755e"/>
      </linearGradient></defs>
      <g opacity={enter*(1-end*.5)}>
        <circle cx={center} cy={cy} r="221" stroke="url(#title-round-print)" strokeWidth="1.2"/>
        {Array.from({length:28},(_,i)=><line key={i} x1={center} y1={cy-230} x2={center} y2={cy-230-(i%7===0?9:4)}
          transform={`rotate(${i*360/28} ${center} ${cy})`} stroke="#e7d7ad" opacity={i%7===0?.75:.41}/>)}
      </g>
      <g transform={`translate(0 ${15*(1-name)})`} opacity={name}>
        <text x="83" y="260" fontSize="52" fill={cream} fontFamily={serif} letterSpacing="3">探头下的</text>
        <text x="80" y="394" fontSize="94" fill={cream} fontFamily={sans} fontWeight="750">六只</text>
        <text x="287" y="394" fontSize="111" fill={cream} fontFamily={eng} fontWeight="700" letterSpacing="-5">MOSFET</text>
      </g>
      <path d={path} stroke={amber} opacity={trace*.8} strokeWidth="2" pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}/>
      <path d={division} stroke="#102a24" opacity={.80*trace} strokeWidth="7" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,7.2,9.4)}/>
      <path d={division} stroke={phosphor} opacity={trace} strokeWidth="2.6" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,7.2,9.4)}/>
    </svg>
  </AbsoluteFill>;
}
export function LifeHead({t}:Props){
  const fan=ease(t,2.85,3.16);
  const bench=ease(t,10.55,11.99);
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    {fan<1&&<><Shot kind="phone" n={56+t*30} origin="64% 61%" zoom={1.055+.042*ease(t,0,2.9)}/><CableTrace t={t}/></>}
    {fan>0&&<AbsoluteFill style={{opacity:fan}}><ScreenPrint t={t}/></AbsoluteFill>}
    {bench>0&&<AbsoluteFill style={{opacity:bench}}><BenchOpening t={0} showTitle={false}/></AbsoluteFill>}
    <Shade opacity={1-ease(t,11.55,11.99)}/>
  </AbsoluteFill>;
}

export function LifeTail({t,title="探头下的六只 MOSFET"}:Props & {title?:string}){
  const finish=ease(t,3.4,5.95), glow=ease(t,.4,2.4), mark=ease(t,5.15,6.43);
  const photoWidth=blend(1280,860,finish);
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,width:photoWidth,overflow:'hidden'}}>
      <Shot kind="phone" n={76+t*28} zoom={1.02+.10*ease(t,0,6.8)} origin="53% 62%" dim={1-.13*finish}/>
    </div>
    <div style={{...full,opacity:finish,background:'linear-gradient(90deg,transparent 47%,#0a201d33 59%,#0a201d 67%,#0a201d 100%)'}}/>
    <svg viewBox="0 0 1280 720" style={full} fill="none">
      <g opacity={finish}>
        <path d="M812 403h56q5 0 6-5l4-28q1-5 5-5h20l3 33q0 5 5 5h70" stroke={phosphor} strokeWidth="2.4"
          strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,3.9,5.8)}/>
        <circle cx="983" cy="403" r="4" fill={amber} opacity={mark}/>
        <text x="912" y="257" fill="#e5dbb8" fontSize="23" fontFamily={serif} letterSpacing="2">{title}</text>
        <text x="982" y="365" fill={cream} fontSize="81" textAnchor="middle" fontFamily={serif} opacity={mark}>完</text>
      </g>
      <rect width="1280" height="720" fill="#031513" opacity={.19*(1-glow)}/>
    </svg>
    <Shade/>
  </AbsoluteFill>;
}
