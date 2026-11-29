import type {ReactNode} from 'react';
import {ArtOpening} from './ArtBookends';

const paper='#F6F3E9', ink='#112F34', muted='#536866', gold='#B78B3D', copper='#AA5033', teal='#176A7B';
const font='"Microsoft YaHei","DengXian",sans-serif';
const ease=(t:number,a:number,b:number)=>{
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
const mix=(a:number,b:number,f:number)=>a+(b-a)*f;
function Text({x,y,children,size=22,color=ink,weight=550,align='start'}:{
  x:number;y:number;children:ReactNode;size?:number;color?:string;weight?:number;align?:'start'|'middle'|'end';
}){
  return <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} fontWeight={weight} textAnchor={align}>{children}</text>;
}
function Ground({x,y}:{x:number;y:number}){
  return <path d={`M${x-15} ${y}h30m-24 6h18m-13 6h8`} fill="none" stroke={ink} strokeWidth="2.3"/>;
}
function Package({x,y,p,dim=1}:{x:number;y:number;p:boolean;dim?:number}){
  return <g transform={`translate(${x} ${y})`} opacity={dim}>
    <path d="M-52-37H38l16 14v60L42 48H-40l-12-10Z" fill={p?'#984F3B':'#23576B'}/>
    <path d="M-52-37l12-12h82l12 12v60L42 36h-82l-12-12Z" fill={p?'url(#go-p)':'url(#go-n)'} stroke={p?copper:teal} strokeWidth="1.8"/>
    <path d="M-42-31l7-6h66l10 9v42l-7 8h-71l-5-6Z" fill="none" stroke="#FCF6E8" strokeOpacity=".78" strokeWidth="1.3"/>
    <Text x={0} y={13} size={40} weight={750} color="#FFF8E7" align="middle">{p?'P':'N'}</Text>
  </g>;
}
function graphV(t:number){
  return ease(t,22.2,25.8)*(1-ease(t,30.35,34.1));
}
function PairToOutput({t}:{t:number}){
  const select=ease(t,18,20.5), wiring=ease(t,19.15,21.4);
  const hiInput=ease(t,30.0,30.3), stable=ease(t,21.65,22.15);
  const focus=ease(t,35.1,37.7);
  const shared='#A4773C';
  const cx=mix(715,800,select), py=mix(236,227,select), ny=mix(374,456,select), node=341;
  const traceTime=Math.max(21.9,Math.min(t,35.6));
  const plotX=(sec:number)=>79+(sec-21.9)*24.6, plotY=(sec:number)=>452-91*graphV(sec);
  const trace=Array.from({length:100},(_,i)=>{
    const when=mix(21.9,traceTime,i/99);
    return (i===0?'M':'L')+plotX(when).toFixed(1)+' '+plotY(when).toFixed(1);
  }).join(' ');
  return <g>
    <g opacity={1-select}>
      {[887,1059].map(x=><g key={x}><Package x={x} y={236} p/><Package x={x} y={374} p={false}/></g>)}
    </g>
    <g opacity={wiring}>
      <path d={`M${cx} 148V${py-48}M${cx} ${py+47}V${ny-48}M${cx} ${ny+46}V543 M${cx} ${node}H1100`} fill="none" stroke="#83928B" strokeWidth="3"/>
      <path d={`M${cx-24} 148h48`} stroke={ink} strokeWidth="4"/>
      <Ground x={cx} y={544}/>
      <Text x={cx+39} y={157} size={24}>正电源</Text><Text x={cx+39} y={551} size={24}>地</Text>
      <path d={`M550 ${node}h78M628 ${ny}V${py}H${cx-53} M628 ${ny}H${cx-53}`} fill="none" stroke={gold} strokeWidth="2.6" strokeLinejoin="round"/>
      <circle cx="628" cy={node} r="4" fill={gold}/>
      <circle cx="550" cy={node} r="5.8" fill={paper} stroke={gold} strokeWidth="2.7"/>
      <Text x={532} y={node-37} color="#796038" size={22}>输入</Text>
      <Text x={534} y={node+42} size={24} color={hiInput>.5?copper:teal}>{stable>.05?(hiInput>.5?'高':'低'):''}</Text>
      <g opacity={stable}>
        <path d={`M${cx} 148V${py-49}M${cx} ${py+47}V${node}H1099`} fill="none" stroke={copper} opacity={1-hiInput} strokeWidth="5" strokeLinejoin="round"/>
        <path d={`M1099 ${node}H${cx}V${ny-48} M${cx} ${ny+46}V543`} fill="none" stroke={teal} opacity={hiInput} strokeWidth="5" strokeLinejoin="round"/>
      </g>
      <path d="M1021 341v64m-20 0h40m-40 9h40m-20 0v45" fill="none" stroke="#627979" strokeWidth="2.3"/>
      <Ground x={1021} y={460}/>
      <Text x={1056} y={415} size={19} color={muted}>这里能存少量电荷</Text>
      <circle cx={cx} cy={node} r="6" fill={ink}/><circle cx={1021} cy={node} r="4" fill={ink}/>
      <circle cx={1100} cy={node} r="9" fill={paper} stroke={shared} strokeWidth="3.5"/>
      <circle cx={1100} cy={node} r="3" fill={shared}/>
      <Text x={1100} y={309} size={23} align="middle">这一对的输出</Text>
    </g>
    <Package x={cx} y={py} p dim={1-.52*hiInput}/>
    <Package x={cx} y={ny} p={false} dim={1-.47*stable*(1-hiInput)}/>
    <g opacity={stable}>
      <Text x={cx+75} y={py+6} size={22} color={hiInput>.5?muted:copper}>{hiInput>.5?'关断':'导通'}</Text>
      <Text x={cx+75} y={ny+9} size={22} color={hiInput>.5?teal:muted}>{hiInput>.5?'导通':'关断'}</Text>
    </g>
    <g opacity={focus}>
      <circle cx={cx-54} cy={ny} r={12+4*Math.sin(t*2.7)} fill="none" stroke={gold} strokeWidth="2"/>
      <path d={`M${cx-55} ${ny+16}l-28 39h-64`} fill="none" stroke={gold} strokeWidth="1.7"/>
      <Text x={cx-153} y={ny+62} size={21} color="#765526" align="end">控制端</Text>
    </g>
    <g opacity={select}>
      <Text x={66} y={213} size={53} weight={730}>{t<30?'盯住一个输出点':t<35?'它怎样变低？':'谁打开了下管？'}</Text>
      <g opacity={wiring}>
        <circle cx="83" cy="310" r="8" fill={paper} stroke={shared} strokeWidth="3"/>
        <Text x={104} y={317} size={22} color={muted}>输出电压</Text>
        {[361,452].map(y=><path key={y} d={`M79 ${y}h347`} stroke="#ADBAAD" strokeDasharray="3 6" strokeWidth="1.4"/>)}
        <Text x={438} y={368} size={19} color={muted}>高</Text><Text x={438} y={459} size={19} color={muted}>低</Text>
        <path d={trace} fill="none" stroke={ink} strokeWidth="3.8" strokeLinejoin="round"/>
        <circle cx={plotX(traceTime)} cy={plotY(traceTime)} r="6" fill={shared} stroke={paper} strokeWidth="1.4"/>
        <Text x={79} y={511} size={20} color={muted}>示例中，先给低输入，再给高输入</Text>
      </g>
    </g>
  </g>;
}

function InsideN({t}:{t:number}){
  const unpack=ease(t,39.25,41.85), gate=ease(t,42,44.3), oxide=ease(t,44.7,46.4);
  return <g>
    <Text x={66} y={177} size={44} weight={750}>把刚才导通的 N 管剖开</Text>
    <rect x="65" y="213" width="1143" height="371" rx="5" fill="#18383A"/>
    <g opacity={1-unpack} transform={`translate(${800-385*unpack} ${456-66*unpack})`}>
      <Package x={0} y={0} p={false}/>
    </g>
    <g opacity={unpack}>
      <g transform="translate(95 235)">
        <path d="M221 33v54h-46v19m0 16v26m0 18v22h46v51m0-51v-55h-43M64 134h80m0-53v107" stroke="#D8E6DA" strokeWidth="4.5" fill="none" strokeLinejoin="round"/>
        <path d="m180 133 14-7v14Z" fill="#E7EDDF"/>
        <circle cx="64" cy="134" r="5" fill={gold}/><circle cx="221" cy="33" r="5" fill="#D8E6DA"/><circle cx="221" cy="239" r="5" fill="#D8E6DA"/>
        <Text x={243} y={41} size={22} color="#EDF2DF">漏极 D</Text><Text x={243} y={248} size={22} color="#EDF2DF">源极 S</Text>
        <Text x={57} y={114} size={24} color="#EBC883">栅极 G</Text>
        <path d="M64 134h80m0-53v107" stroke="#E8B965" strokeWidth="5" fill="none" opacity={gate}/>
        <Text x={180} y={299} size={22} color="#BAD0C1" align="middle">电路中看到的 N 管</Text>
      </g>
      <path d="M450 397h97m-10-7 10 7-10 7" fill="none" stroke="#B0A17B" strokeWidth="2.2"/>
      <g transform="translate(606 299)">
        <rect x="0" y="89" width="492" height="107" fill="url(#go-si)" stroke="#9B8971" strokeWidth="1.5"/>
        <path d="M11 89h116v35q0 9-10 9H20q-9 0-9-9Zm355 0h115v35q0 9-10 9h-95q-10 0-10-9Z" fill="#81B7BC" stroke="#417C86" strokeWidth="1.6"/>
        <path d="M62 89V59M424 89V59" stroke="#DDE7DB" strokeWidth="2.3"/>
        <Text x={62} y={43} size={21} color="#E4EBDD" align="middle">源极</Text><Text x={424} y={43} size={21} color="#E4EBDD" align="middle">漏极</Text>
        <rect x="128" y="78" width="237" height="11" fill="#ECE8BF" stroke="#E4D69E" strokeWidth="1"/>
        <rect x="128" y="44" width="237" height="33" fill="url(#go-gold)" stroke="#BA9854" strokeWidth="1.6"/>
        <path d="M246 43V13" stroke="#E3B868" strokeWidth="3"/>
        <Text x={246} y={1} size={22} align="middle" color="#F0D092">栅极</Text>
        <path d="M132 84h228" stroke="#FFF6CB" strokeWidth="4.6" opacity={oxide}/>
        <g opacity={oxide}>
          <path d="M345 83l25 26v47h-19" stroke="#795B2C" fill="none" strokeWidth="1.8"/>
          <Text x={341} y={164} size={21} color="#564125" align="end">薄绝缘层</Text>
        </g>
        <Text x={246} y={237} size={22} color="#BAD0C1" align="middle">同一只管子的剖面</Text>
      </g>
    </g>
  </g>;
}
export function GuideOpening({t}:{t:number}){
  if(t<17.55) return <ArtOpening t={t}/>;
  const selected=ease(t,17.55,18.45), opened=ease(t,38.8,39.7);
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',background:paper}}>
    <defs>
      <linearGradient id="go-p" x2=".8" y2="1"><stop stopColor="#F5A57B"/><stop offset="1" stopColor={copper}/></linearGradient>
      <linearGradient id="go-n" x2=".9" y2="1"><stop stopColor="#81C0C5"/><stop offset="1" stopColor={teal}/></linearGradient>
      <linearGradient id="go-gold" x2=".8" y2="1"><stop stopColor="#F0D9A0"/><stop offset="1" stopColor="#C29C58"/></linearGradient>
      <linearGradient id="go-si" x2="0" y2="1"><stop stopColor="#EDCEAC"/><stop offset="1" stopColor="#CFAB8B"/></linearGradient>
    </defs>
    {selected<1&&<ArtOpening t={17.55}/>}
    <g opacity={selected}>
      <rect width="1280" height="720" fill={paper}/>
      <path d="M67 83H1210" stroke="#AAB2A3" strokeWidth="1.2"/>
      <Text x={67} y={64} size={20} color={teal} weight={730}>MOSFET</Text>
      <Text x={1208} y={64} size={19} color={muted} align="end">{opened>.5?'从电路到器件':'从六只管子到其中一对'}</Text>
      {opened<1&&<g opacity={1-opened}><PairToOutput t={t}/></g>}
      {opened>0&&<g opacity={opened}><InsideN t={t}/></g>}
    </g>
  </svg>;
}
