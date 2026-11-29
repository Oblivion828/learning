const ink='#193b3b', paper='#f4efe4', orange='#c85a38', blue='#216c77', muted='#566c65';
const font='"Microsoft YaHei","DengXian",sans-serif';
const handwriting='"KaiTi","STKaiti","Microsoft YaHei",serif';

function ease(t:number,a:number,b:number){
  const v=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return v*v*(3-2*v);
}
function presence(t:number,from:number,until:number){
  return ease(t,from,from+0.65)*(1-ease(t,until,until+.65));
}
function Charge({x,y,type,r=7,alpha=1}:{x:number;y:number;type:'hole'|'ion'|'electron';r?:number;alpha?:number}){
  const hole=type==='hole', ion=type==='ion';
  return <g transform={`translate(${x} ${y})`} opacity={alpha}>
    {ion?<rect x={-r} y={-r} width={2*r} height={2*r} rx="2" fill="#746f70"/>:
      <circle r={r} fill={hole?'#fff2d8':blue} stroke={hole?orange:blue} strokeWidth="1.8"/>}
    <path d={hole?`M${-.48*r} 0h${.96*r}M0 ${-.48*r}v${.96*r}`:`M${-.48*r} 0h${.96*r}`} stroke={hole?orange:paper} strokeWidth="1.45" strokeLinecap="round"/>
  </g>;
}
function Ground({x,y}:{x:number;y:number}){
  return <path transform={`translate(${x} ${y})`} d="M0 0v10m-13 0h26m-21 5h16m-12 5h8" fill="none" stroke={ink} strokeWidth="2.3" strokeLinecap="round"/>;
}
function Dial({t,level}:{t:number;level:number}){
  const angle=-127+246*level;
  return <g transform="translate(1073 333)" opacity={ease(t,15,17)}>
    <rect x="-116" y="-126" width="232" height="264" rx="16" fill="#d2c9b5" opacity=".5" transform="translate(2 5)"/>
    <rect x="-116" y="-126" width="232" height="264" rx="16" fill="#e7e0cf" stroke="#9d9c89" strokeWidth="1.8"/>
    <rect x="-108" y="-118" width="216" height="248" rx="12" fill="none" stroke="#f8f6e9" strokeWidth="2"/>
    <text y="-77" fontSize="23" textAnchor="middle" fontWeight="650">栅源电压</text>
    <g transform="translate(0 13)">
      {Array.from({length:21},(_,i)=><path key={i} transform={`rotate(${-127+i*12.3})`} d={i%5===0?'M0 -78v10':'M0 -75v5'} stroke={muted} strokeWidth={i%5===0?2.3:1.4}/>)}
      <circle r="59" cy="2" fill="#9caa94" stroke="#677363" strokeWidth="2"/>
      <circle r="55" fill="url(#bench-knob)" stroke="#eef2d9" strokeWidth="2"/>
      <circle r="44" fill="none" stroke="#889887" strokeWidth="1.3"/>
      <g transform={`rotate(${angle})`}>
        <path d="M-3 -44l3-9 3 9v16h-6Z" fill={orange}/>
        <path d="M0 -44v13" stroke="#ffce95" strokeWidth="1.4"/>
      </g>
      <text x="-70" y="69" textAnchor="middle" fontSize="18">0 V</text>
      <text x="68" y="69" textAnchor="middle" fontSize="18">高</text>
    </g>
  </g>;
}

const fixed=Array.from({length:24},(_,i)=>({
  x:229+(i%8)*53+Math.sin(i*2.01)*8,
  y:284+Math.floor(i/8)*22+((i*5)%12),
}));
function Specimen({t}:{t:number}){
  const spread=ease(t,25.9,34.1), invert=ease(t,39.1,47.2);
  const labels=1-.48*ease(t,25.4,28.0)+.48*ease(t,49.1,51.4);
  const energy=ease(t,18.0,20.5);
  return <g>
    <path d="M45 259H803l19-12v163l-18 14H45Z" fill="#ccab88" stroke={ink} strokeWidth="1.8"/>
    <path d="M45 259H803v165H45Z" fill="url(#bench-si)" stroke={ink} strokeWidth="1.8"/>
    <path d="M45 259H803v165H45Z" fill="url(#bench-dots)" opacity=".42"/>
    <path d="M805 265l15-10m-15 25 15-10m-15 26 15-10m-15 26 15-10m-15 26 15-10m-15 26 15-10m-15 26 15-10m-15 26 15-10" stroke="#b39877" strokeWidth="1"/>
    <g fill="#a1c5c1" stroke={ink} strokeWidth="1.8">
      <path d="M62 259h150v44q0 17-16 17H78q-16 0-16-17Z"/>
      <path d="M636 259h150v44q0 17-16 17H653q-17 0-17-17Z"/>
    </g>
    <g fontSize="22" textAnchor="middle" fill={ink}><text x="138" y="300">N⁺</text><text x="713" y="300">N⁺</text></g>
    <g>
      <path d="M210 203H635l13-8H223Z" fill="#e6bc78" stroke={ink} strokeWidth="1.7"/>
      <path d="M635 203l13-8v43l-13 9Z" fill="#ad8156" stroke={ink} strokeWidth="1.4"/>
      <rect x="210" y="203" width="425" height="44" fill="url(#bench-gate)" stroke={ink} strokeWidth="1.7"/>
      <rect x="210" y="247" width="425" height="12" fill="#fffdf0" stroke={ink} strokeWidth="1.6"/>
      <path d="M636 247l12-8v12l-12 8Z" fill="#deddd0" stroke={ink} strokeWidth="1.3"/>
      <path d="M422 195v-48" stroke="#c17b4c" strokeWidth="3"/><circle cx="422" cy="145" r="5" stroke={orange} strokeWidth="2" fill={paper}/>
      <text x="422" y="132" fontSize="25" textAnchor="middle" fontWeight="700">栅极</text>
      <g opacity={spread} stroke="#6f4a24" strokeWidth="1.7">
        {Array.from({length:12},(_,i)=><path key={i} d={`M${224+i*35} 239h7m-3.5 -3.5v7`}/>)}
      </g>
    </g>
    <g opacity={labels}>
      <g stroke={ink} strokeWidth="2.4" fill="none"><path d="M134 256v-47"/><path d="M712 256v-47"/></g>
      <g fill="#baac94" stroke={ink} strokeWidth="1.7"><path d="M110 250h49v8h-49Z"/><path d="M687 250h50v8h-50Z"/></g>
      <text x="134" y="189" textAnchor="middle" fontSize="24" fontWeight="700">源极</text>
      <text x="712" y="189" textAnchor="middle" fontSize="24" fontWeight="700">漏极</text>
    </g>
    <g opacity={energy}>
      <path d="M134 209H83v17" fill="none" stroke={ink} strokeWidth="2"/><Ground x={83} y={223}/>
      <path d="M712 209h62" fill="none" stroke={orange} strokeWidth="2"/><circle cx="774" cy="209" r="3.5" fill={orange}/>
      <text x="782" y="201" textAnchor="middle" fontSize="16" fill={orange}>小正电压</text>
      <path d="M88 424v15" stroke={ink} strokeWidth="2"/><Ground x={88} y={436}/>
      <text x="112" y="453" fontSize="16" fill={muted}>衬底接地</text>
    </g>
    <g opacity={ease(t,16.5,20.8)}>
      <path d={`M212 260H636v${76*spread}q-196 17 -424 -1Z`} fill="#a99b94" opacity={.21*spread}/>
      {fixed.map((v,i)=><Charge key={i} x={v.x} y={v.y} type="ion" r={5.2} alpha={.22+.62*ease(263+spread*86,v.y-4,v.y+7)}/>)}
      {Array.from({length:18},(_,i)=>{
        const retreat=ease(t,26.0+(i%5)*.4,32+(i%5)*.6);
        return <Charge key={i} x={225+(i%9)*48+Math.sin(i*1.06+t)*2.2} y={278+Math.floor(i/9)*28+(i*7%13)+retreat*(74+(i%3)*8)+Math.sin(i*3+t)*2.2} type="hole" r={6.0}/>;
      })}
      <g opacity={spread*(1-.74*invert)} stroke={orange} strokeWidth="1.6" fill="none">
      {[262,345,425,509,595].map(x=><g key={x}><path d={`M${x} 244v40`} strokeDasharray="3 4"/><path d={`M${x-4} 277l4 7 4-7`}/></g>)}
      </g>
    </g>
    <g opacity={invert}>
      <rect x="211" y="260" width="426" height="13" rx="3" fill="#80b5b6" opacity={.72*invert}/>
      {Array.from({length:32},(_,i)=>{
        const travel=ease(t,48,51);
        const u=(i/32+Math.max(0,t-48)*.073*travel)%1;
        const arrival=ease(t,39.0+(i*13%32)*.195,40.0+(i*13%32)*.195);
        return <Charge key={i} x={206+438*u} y={266+(1-arrival)*(6+i%4)+.9*Math.sin(t+i*1.3)} alpha={arrival} type="electron" r={4.3}/>;
      })}
    </g>
    <text x="138" y="399" textAnchor="middle" fontSize="23" fill="#655e51">P 型硅</text>
    <text x="422" y="475" textAnchor="middle" fontSize="20" fill={muted} opacity={1-ease(t,18.3,20.6)}>增强型 N 沟道 MOSFET · 剖面示意</text>
    <g opacity={presence(t,31.2,39.4)}>
      <path d="M512 305q39 16 53 34" stroke="#746b70" fill="none" strokeWidth="1.6"/>
      <rect x="551" y="338" width="111" height="35" rx="3" fill="#f0e1c9"/>
      <text x="607" y="363" fontFamily={handwriting} textAnchor="middle" fontSize="26">耗尽区</text>
    </g>
    <g opacity={presence(t,43,50.4)}>
      <path d="M533 267q42 27 51 62" fill="none" stroke={blue} strokeWidth="1.8"/>
      <rect x="563" y="326" width="126" height="37" rx="3" fill="#e5e4cf"/>
      <text x="625" y="353" fontFamily={handwriting} textAnchor="middle" fontSize="26" fill={blue}>反型沟道</text>
    </g>
  </g>;
}
export function BenchSilicon({t}:{t:number}){
  const side=ease(t,14.8,18.3);
  const surfaceClose=ease(t,39.3,40.8)*(1-ease(t,48.3,50.5));
  const arrive=ease(t,.05,3.5);
  const scale=.64+.43*arrive-.10*side+.035*ease(t,23.3,28.5)-.11*surfaceClose;
  const x=385-218*arrive-99*side, y=169-122*arrive+2*side;
  const loupe=presence(t,9.7,14.8);
  const level=.46*ease(t,25.8,32.2)+.54*ease(t,38.0,46.5);
  const track=ease(t,50.8,55.4),arrow=presence(t,51.1,61.9);
  const tx=x+scale*(185+467*track),ty=y+scale*266;
  return <svg width="1280" height="720" viewBox="0 0 1280 720" style={{fontFamily:font,display:'block'}} fill={ink}>
    <defs>
      <pattern id="bench-dots" width="22" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".9" fill="#aa8767"/><circle cx="16" cy="12" r=".65" fill="#ae876c"/></pattern>
      <linearGradient id="bench-gate" x2="0" y2="1"><stop stopColor="#ebbd7c"/><stop offset="1" stopColor="#c9975b"/></linearGradient>
      <linearGradient id="bench-si" x2=".1" y2="1"><stop stopColor="#f3dec1"/><stop offset="1" stopColor="#e0c19f"/></linearGradient>
      <linearGradient id="bench-knob" x2=".7" y2="1"><stop stopColor="#f7f5df"/><stop offset=".56" stopColor="#cdd4bb"/><stop offset="1" stopColor="#a8b79e"/></linearGradient>
      <clipPath id="bench-lens"><circle cx="1044" cy="186" r="80"/></clipPath>
      <clipPath id="bench-charge-lens"><circle cx="1000" cy="317" r="140"/></clipPath>
    </defs>
    <rect width="1280" height="720" fill={paper}/>
    <g transform={`translate(${x} ${y}) scale(${scale})`}><Specimen t={t}/></g>
    <g opacity={loupe}>
      <path d={`M${x+scale*606} ${y+scale*253}Q929 310 981 236`} fill="none" stroke="#817d62" strokeWidth="1.7" strokeDasharray="5 5"/>
      <g clipPath="url(#bench-lens)"><rect x="960" y="102" width="170" height="96" fill="#c99d66"/>
        <rect x="960" y="197" width="170" height="23" fill="#fffdf0"/><rect x="960" y="220" width="170" height="70" fill="#e6c6a4"/>
        <path d="M960 197h170m-170 23h170" stroke={ink} strokeWidth="1.7"/></g>
      <circle cx="1044" cy="186" r="82" stroke={ink} strokeWidth="3.5" fill="none"/>
      <path d="m1102 246 26 26" stroke={ink} strokeWidth="8" strokeLinecap="round"/>
      <text x="1044" y="302" textAnchor="middle" fontFamily={handwriting} fontSize="29">栅氧化层</text>
    </g>
    <g opacity={1-surfaceClose}><Dial t={t} level={level}/></g>
    {surfaceClose>0&&<g opacity={surfaceClose}>
      <path d={`M${x+scale*486} ${y+scale*269} Q715 247 867 282`} fill="none" stroke="#758277" strokeWidth="1.7" strokeDasharray="5 5"/>
      <circle cx={x+scale*486} cy={y+scale*269} r="16" fill="none" stroke="#5f736c" strokeWidth="1.7"/>
      <g clipPath="url(#bench-charge-lens)">
        <rect x="850" y="166" width="300" height="302" fill={paper}/>
        <g transform="translate(1000 284) scale(2.35) translate(-486 -269)">
          <Specimen t={t}/>
        </g>
      </g>
      <circle cx="1000" cy="317" r="141" stroke={ink} strokeWidth="3.3" fill="none"/>
      <path d="m1101 419 28 28" stroke={ink} strokeWidth="9" strokeLinecap="round"/>
      <text x="999" y="503" textAnchor="middle" fontFamily={handwriting} fontSize="27">贴着绝缘层的一小片硅</text>
    </g>}
    <g opacity={presence(t,20.4,47.8)}>
      <Charge x={283} y={556} type="hole" r={8}/><text x="301" y="563" fontSize="19">空穴</text>
      <g opacity={ease(t,30.1,31.4)}><Charge x={405} y={556} type="ion" r={7}/><text x="425" y="563" fontSize="19">固定受主离子</text></g>
      <g opacity={ease(t,39.7,41.2)}><Charge x={604} y={556} type="electron" r={8}/><text x="624" y="563" fontSize="19">电子</text></g>
    </g>
    <g opacity={presence(t,50.8,56.0)}>
      <circle cx={tx} cy={ty} r="12" stroke={blue} fill="#fffaec" strokeWidth="2.6"/><Charge x={tx} y={ty} type="electron" r={6}/>
    </g>
    <g opacity={arrow}>
      <text x="220" y="565" fontSize="22" fill={blue}>电子</text>
      <path d="M283 557h103m-9-6 9 6-9 6" fill="none" stroke={blue} strokeWidth="2.8"/>
      <g opacity={ease(t,55.9,57.0)}><path d="M600 557H496m9-6-9 6 9 6" fill="none" stroke={orange} strokeWidth="2.8"/>
        <text x="622" y="565" fontSize="22" fill={orange}>电流</text></g>
    </g>
  </svg>;
}
