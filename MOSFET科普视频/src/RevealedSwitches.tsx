import {AbsoluteFill} from 'remotion';
import {BenchPaper, BenchTransistorPair} from './BenchScope';
import {BenchSilicon} from './BenchSilicon';
import {WhyTwoPaths} from './WhyTwoPaths';

const ink='#193b3b', paper='#f4efe4', copper='#c85a38', mint='#32776b', slate='#587067';
const sans='"Microsoft YaHei","DengXian",sans-serif';
const mono='"Bahnschrift","Consolas","Microsoft YaHei",sans-serif';
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
function ease(t:number,a:number,b:number){
  const u=Math.max(0, Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
function InputLever({t,x,y}:{t:number;x:number;y:number}){
  const high=ease(t,16.25,16.87);
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-144" y="-26" width="144" height="52" rx="26" fill="#d9d6c8" stroke="#83948a" strokeWidth="1.5"/>
    <rect x="-132" y="-11" width="121" height="22" rx="11" fill="#324841"/>
    <g transform={`translate(${-104+66*high} 0)`}>
      <rect x="-19" y="-22" width="39" height="44" rx="7" fill="#f4eedc" stroke={ink} strokeWidth="1.8"/>
      {[-6,0,6].map(n=><path key={n} d={`M${n} -9v18`} stroke="#a6a795" strokeWidth="1.5"/>)}
    </g>
    <text x="-73" y="-48" fontSize="21" textAnchor="middle" fill={slate}>手调输入</text>
    <text x="-103" y="57" fontSize="19" textAnchor="middle" fill={high<.5?mint:slate}>低</text>
    <text x="-38" y="57" fontSize="19" textAnchor="middle" fill={high>.5?copper:slate}>高</text>
  </g>;
}
function VoltageTrace({t}:{t:number}){
  const grow=ease(t,14.6,18.35);
  // Time runs from left to right. The drawn trace crosses half height after the lever moves.
  const limit=238*grow;
  const pts=Array.from({length:80},(_,i)=>{
    const x=limit*i/79;
    return `${i===0?'M':'L'}${(913+x).toFixed(1)} ${(281+89*ease(x,143,172)).toFixed(1)}`;
  });
  return <g opacity={ease(t,13.9,15.0)}>
    <rect x="849" y="203" width="335" height="230" rx="14" fill="#1c3e36"/>
    <text x="873" y="241" fontSize="23" fill="#e9ecda">A 点电压</text>
    <path d="M913 281h244m-244 89h244" stroke="#668277" strokeWidth="1.2" strokeDasharray="3 6"/>
    <text x="873" y="288" fill="#c7d6be" fontSize="18">高</text>
    <text x="873" y="376" fill="#c7d6be" fontSize="18">低</text>
    <path d={pts.join(' ')} fill="none" stroke="#f3be87" strokeWidth="3.6" strokeLinejoin="round"/>
    <circle cx={913+limit} cy={281+89*ease(limit,143,172)} r="4" fill="#ffd69c"/>
  </g>;
}

function PairStudy({t}:{t:number}){
  const wide=ease(t,6.0,8.4)*(1-ease(t,12.55,14.35));
  const stageX=mix(mix(574,620,ease(t,2.0,4.8)),294,wide);
  const stageY=mix(316,308,wide);
  const size=mix(mix(1.805,1.35,ease(t,1.15,4.85)),.75,wide);
  const input=stageX-91*size, output=stageX+80*size;
  const extra=ease(t,6.55,7.95)*(1-ease(t,12.55,13.25));
  const rail=ease(t,7.35,8.8)*(1-ease(t,12.4,13.2));
  const selected=ease(t,10,11.2)*(1-ease(t,13.15,13.95));
  const detach=ease(t,12.0,12.63);
  const lever=ease(t,13.4,14.53);
  const hi=ease(t,16.25,16.87), falling=ease(t,16.7,17.25);
  const tracing=ease(t,19.55,20.5), approach=ease(t,20.25,22.75);
  const fadeSide=1-ease(t,19.9,21.05);
  const angle=t<13?1:hi;
  const pixelGateX=stageX-23*size, pixelGateY=stageY+65*size;
  const magnify=1+.72*approach;
  const centerX=mix(pixelGateX,654,approach), centerY=mix(pixelGateY,315,approach);
  const wires=`M${output} ${stageY}H${640-91*.75} M${640+80*.75} ${stageY}H${986-91*.75}
    M${986+80*.75} ${stageY}H1121V495H161V${stageY}H${input-39*detach}`;
  const study=ease(t,.55,1.8)*(1-ease(t,5.8,6.6));
  const captionOpacity=(1-wide)*ease(t,.35,1.7)*fadeSide;
  return <BenchPaper><g fontFamily={sans} fill={ink} transform={`translate(${centerX} ${centerY}) scale(${magnify}) translate(${-pixelGateX} ${-pixelGateY})`}>
    <g opacity={rail} stroke={slate} fill="none" strokeWidth="2.6" strokeLinejoin="round">
      <path d={wires}/>
      <circle cx={input-39*detach} cy={stageY} r="4" fill={paper} stroke={mint} opacity={detach}/>
    </g>
    <g opacity={extra}>
      {[640,986].map(x=><BenchTransistorPair key={x} x={x} y={stageY} scale={.75} detail={false} manual={0} hi={0}/>)}
    </g>
    <BenchTransistorPair x={stageX} y={stageY} scale={size} manual={0} hi={angle} detail={wide<.4}/>
    <g opacity={1-approach}>
      <circle cx={output} cy={stageY} r={4+2*size} fill={copper} stroke={paper} strokeWidth="2"/>
      <text x={output+9} y={stageY-14} fontFamily={mono} fill={copper} fontSize={23+5*size} fontWeight="650">A</text>
    </g>
    <g opacity={captionOpacity}>
      <text x={stageX+27*size} y={stageY-139*size} fontSize="22" fill={slate}>电源</text>
      <text x={stageX+27*size} y={stageY+154*size} fontSize="22" fill={slate}>地</text>
      <text x={stageX+31*size} y={stageY-59*size} fontSize="21" fill={slate}>P 管</text>
      <text x={stageX+31*size} y={stageY+74*size} fontSize="21" fill={slate}>N 管</text>
    </g>
    <g opacity={study}>
      <text x="848" y="294" fill={ink} fontFamily={mono} fontSize="64" fontWeight="650">MOSFET</text>
      <path d="M849 316h235" fill="none" stroke="#baa884" strokeWidth="1.4"/>
      <text x="848" y="358" fontSize="25" fill={slate}>电压控制的开关</text>
      <g opacity={ease(t,2.45,3.36)}>
        <path d={`M275 ${stageY}H${input}`} fill="none" stroke={mint} strokeWidth="3"/>
        <text x="272" y={stageY-24} fontSize="23" fill={mint}>共用输入</text>
      </g>
    </g>
    <g opacity={selected} stroke="#bb9467" fill="none" strokeWidth="2" strokeLinecap="round">
      <rect x={stageX-102*size} y={stageY-171*size} width={208*size} height={344*size} rx="11" strokeDasharray="7 7"/>
    </g>
    <g opacity={lever*fadeSide}>
      <path d={`M307 ${stageY}H${input}`} fill="none" stroke={ink} strokeWidth="3"/>
      <InputLever x={307} y={stageY} t={t}/>
      <VoltageTrace t={t}/>
    </g>
    <g opacity={falling} transform={`translate(${stageX} ${stageY}) scale(${size})`} stroke={mint} strokeLinejoin="round" fill="none">
      <path d="M78 0H0V37h-14v56H0v58" strokeWidth="3.8"/>
    </g>
    <g opacity={tracing}>
      <path d={`M307 ${stageY}H${stageX-67*size}V${pixelGateY}H${pixelGateX}`}
        pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,19.6,20.96)}
        fill="none" stroke={copper} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"/>
      <circle cx={pixelGateX} cy={pixelGateY} r={13+2*approach} stroke={copper} strokeWidth="2" fill="none" opacity={ease(t,20.65,21.15)}/>
    </g>
  </g></BenchPaper>;
}
export function RevealedSwitches({t}:{t:number}){
  const reveal=ease(t,.05,1.03), section=ease(t,21.85,23.7);
  return <AbsoluteFill style={{background:paper}}>
    {reveal<1&&<AbsoluteFill><WhyTwoPaths t={22}/></AbsoluteFill>}
    {section<1&&<AbsoluteFill style={{opacity:reveal}}><PairStudy t={t}/></AbsoluteFill>}
    {section>0&&<AbsoluteFill style={{opacity:section}}><BenchSilicon t={0}/></AbsoluteFill>}
  </AbsoluteFill>;
}
