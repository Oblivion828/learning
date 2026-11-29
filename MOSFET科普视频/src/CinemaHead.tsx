import {AbsoluteFill, Img} from 'remotion';
import type {CSSProperties} from 'react';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ramp=(t:number,a:number,b:number)=>clamp((t-a)/(b-a));
function smooth(t:number,a:number,b:number){
  const x=ramp(t,a,b);
  return x*x*(3-2*x);
}
function settle(t:number,a:number,b:number){
  return 1-(1-ramp(t,a,b))**3;
}
const plateStyle:CSSProperties={
  display:'block',position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',
};
const serif='"SimSun","Songti SC","STSong",serif';
const sans='"Microsoft YaHei","DengXian",sans-serif';

/** A macro pullback, then an optical slit aligned with the first scope's DC trace. */
export function CinemaHead({t,plate}:{t:number;plate:string}){
  const pull=settle(t,0,2.55);
  const glide=smooth(t,1.65,4.88);
  const slit=smooth(t,4.69,5.69);
  const scale=2.36-1.29*pull-.06*glide;
  const camera=`translate(${-192*(1-pull)-8*glide}px,${61*(1-pull)-6*glide}px) scale(${scale}) rotate(${-4.9*(1-pull)+.35*glide}deg)`;
  const scan=settle(t,.16,1.86);
  const lightCenter=21+87*scan;
  const sheen=Math.sin(Math.PI*ramp(t,.1,1.95))*.78;
  const imgOpacity=1-smooth(t,5.30,5.70);
  const copyOpacity=1-smooth(t,4.56,5.10);
  const reveal=settle(t,1.27,2.22);
  const accent=settle(t,1.60,2.57);
  const subtitle=smooth(t,1.26,1.91);
  const glow=smooth(t,4.82,5.38);
  const lineStart=773-218*settle(t,4.88,5.62);
  const lineEnd=859+243*settle(t,4.88,5.62);
  const lineY=290-46*slit;
  const titleMask=(x:number)=>`inset(0 ${(1-x)*100}% 0 0)`;

  return <AbsoluteFill style={{background:'linear-gradient(115deg,#071719,#102C30 68%,#10262B)',overflow:'hidden'}}>
    <AbsoluteFill style={{
      overflow:'hidden', opacity:imgOpacity, clipPath:`inset(${slit*33.85}% 0 ${slit*66}% 0)`,
    }}>
      <AbsoluteFill style={{transform:camera,transformOrigin:'73% 48%'}}>
        <Img src={plate} style={plateStyle}/>
        {sheen>.005&&<Img src={plate} style={{
          ...plateStyle,opacity:sheen,mixBlendMode:'screen',
          filter:'grayscale(.52) sepia(.53) brightness(1.68) contrast(1.08)',
          maskImage:`linear-gradient(112deg,transparent ${lightCenter-19}%,#000 ${lightCenter-1.5}%,rgba(0,0,0,.55) ${lightCenter+2}%,transparent ${lightCenter+14}%)`,
        }}/>}
      </AbsoluteFill>
      <AbsoluteFill style={{background:'linear-gradient(90deg,rgba(4,15,18,.58) 0%,rgba(4,15,18,.19) 36%,transparent 63%),linear-gradient(0deg,rgba(4,18,21,.25),transparent 26%,transparent 88%,rgba(4,18,21,.15))'}}/>
    </AbsoluteFill>
    <svg viewBox="0 0 1280 720" width="1280" height="720" style={{position:'absolute',inset:0}}>
      <defs>
        <linearGradient id="cinema-head-cream" x1="0" x2=".3" y1="0" y2="1"><stop stopColor="#FFF3D8"/><stop offset="1" stopColor="#D6BB8D"/></linearGradient>
        <linearGradient id="cinema-head-copper" x1="0" x2="1" y1=".1" y2=".83"><stop stopColor="#FCD3AB"/><stop offset=".53" stopColor="#F2AB77"/><stop offset="1" stopColor="#CD805B"/></linearGradient>
        <linearGradient id="cinema-head-mark"><stop stopColor="#ECBB7C"/><stop offset="1" stopColor="#779F97"/></linearGradient>
      </defs>
      <g opacity={copyOpacity}>
        <g opacity={subtitle} transform={`translate(${72-12*(1-subtitle)} 0)`}>
          <path d="M0 237h46" stroke="url(#cinema-head-mark)" strokeWidth="2.5"/>
          <text x="64" y="245" fontFamily='"Bahnschrift","Segoe UI",sans-serif' fontSize="24" fontWeight="600" letterSpacing="6.7" fill="#DBE9D9">MOSFET</text>
        </g>
        <g style={{clipPath:titleMask(reveal),transformBox:'fill-box'}}>
          <text x="65" y="354" fontFamily={sans} fontSize="96" fontWeight="750" letterSpacing="3" fill="url(#cinema-head-cream)" transform={`translate(0 ${19*(1-reveal)})`}>硅上</text>
        </g>
        <g style={{clipPath:titleMask(accent),transformBox:'fill-box'}}>
          <text x="61" y="517" fontFamily={serif} fontSize="166" fontWeight="700" letterSpacing="6" fill="url(#cinema-head-copper)" transform={`translate(0 ${22*(1-accent)})`}>心跳</text>
        </g>
      </g>
      <g opacity={glow}>
        <path d={`M${lineStart} ${lineY}H${lineEnd}`} stroke="#EDBB77" strokeWidth="11" opacity=".10" strokeLinecap="round"/>
        <path d={`M${lineStart} ${lineY}H${lineEnd}`} stroke="#E7C37D" strokeWidth="3.6" strokeLinecap="round"/>
      </g>
    </svg>
  </AbsoluteFill>;
}
