const cream='#f8ecd3', gold='#ecc48c', teal='#9fd8cd', dark='#102e2e';
const sans='"Microsoft YaHei","DengXian",sans-serif';
const serif='"STSong","SimSun",serif';
function ease(t:number,a:number,b:number){
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
}

function RememberTheTrace({t}:{t:number}){
  const vanish=ease(t,4.22,5.55);
  const path='M86 371h45q4 0 5-5l4-62q0-4 5-4h44q4 0 5 5l4 61q0 5 5 5h39q4 0 5-5l4-62q0-4 5-4h44q4 0 5 5l4 61q0 5 5 5h39q4 0 5-5l4-62q0-4 5-4h44q4 0 5 5l4 61q0 5 5 5h53';
  const trace=ease(t,.12,3.05);
  return <g opacity={1-vanish} transform={`translate(0 ${-12*vanish})`}>
    <text x="85" y="236" fill={cream} fontSize="29">A 点的电压</text>
    <path d="M86 282h395m-395 108h395" fill="none" stroke="#65857a" strokeWidth="1" strokeDasharray="2 6"/>
    <path d={path} pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}
      fill="none" stroke="#93d7bd" strokeWidth="8" opacity=".15"/>
    <path d={path} pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}
      fill="none" stroke="#b8ecc7" strokeWidth="3.1" strokeLinecap="round"/>
  </g>;
}

function Device({t}:{t:number}){
  const charge=ease(t,5.15,7.0), field=charge*(1-.72*ease(t,7.15,8.8));
  const channel=ease(t,6.55,8.85), label=ease(t,8.3,9.55);
  const drift=Math.max(0,t-7.7)*.054;
  return <g transform="translate(590 80)" fontFamily={sans}>
    <path d="M0 291 12 282H613L601 291Z" fill="#cbb695" stroke="#505c50" strokeWidth="1.4"/>
    <path d="M601 291l12-9v123l-12 10Z" fill="#8a795f" stroke="#505c50" strokeWidth="1.4"/>
    <path d="M0 291H601v124H0Z" fill="url(#coda-silicon)" stroke="#625f4f" strokeWidth="1.4"/>
    <path d="M0 291H601v124H0Z" fill="url(#coda-grain)"/>
    <g fill="#a8c8ba" stroke="#405c54" strokeWidth="1.6">
      <path d="M16 291h122v39q0 14-13 14H29q-13 0-13-14Z"/>
      <path d="M464 291h121v39q0 14-13 14h-95q-13 0-13-14Z"/>
    </g>
    <g fill="#284740" textAnchor="middle" fontSize="21"><text x="77" y="324">N⁺</text><text x="525" y="324">N⁺</text></g>
    <text x="31" y="394" fill="#554c3d" fontSize="19">P 型硅</text>

    <path d="m131 244 12-8h341l-12 8Z" fill="#e1b77d" stroke="#625a46" strokeWidth="1.3"/>
    <path d="m472 244 12-8v36l-12 8Z" fill="#9b744c" stroke="#625a46" strokeWidth="1.3"/>
    <rect x="131" y="244" width="341" height="36" fill="url(#coda-gate)" stroke="#625a46" strokeWidth="1.3"/>
    <rect x="132" y="245" width="339" height="34" fill="#f5c17a" opacity={charge*.5}/>
    <path d="M131 280h341v11H131Z" fill="#f9f2d9" stroke="#655e4e" strokeWidth="1.2"/>
    <path d="m472 280 12-8v11l-12 8Z" fill="#ddd3b4" stroke="#655e4e" strokeWidth="1.2"/>
    <g stroke={gold} fill="none" strokeWidth="2.3">
      <path d="M301 236v-51"/><circle cx="301" cy="181" r="4.2"/>
    </g>
    <text x="301" y="163" textAnchor="middle" fill={gold} fontSize="25">栅极</text>
    <g fill="#513c24" strokeWidth="1.6" stroke="#68451f" opacity={charge}>
      {Array.from({length:9},(_,i)=><path key={i} d={`M${146+i*38} 269h8m-4-4v8`}/>)}
    </g>
    <g stroke="#b9cfc0" strokeWidth="1.7" fill="none">
      <path d="M77 289v-41m448 41v-41"/>
      <path d="M56 288h43m404 0h43" strokeWidth="5"/>
    </g>
    <g textAnchor="middle" fill={cream} fontSize="22">
      <text x="77" y="214">源极</text><text x="525" y="214">漏极</text>
    </g>
    <g textAnchor="middle" fill="#b5ccbb" fontSize="16">
      <text x="77" y="237">0 V</text><text x="525" y="237">小正电压</text>
    </g>
    <g stroke="#8a542d" strokeWidth="1.3" fill="none" opacity={field*.9}>
      {[169,232,301,367,435].map(x=><g key={x}>
        <path d={`M${x} 277v32`} strokeDasharray="3 3"/><path d={`m${x-3.7} 305 3.7 5 3.7-5`}/>
      </g>)}
    </g>
    <rect x="136" y="292" width="331" height="10" rx="3" fill="#40878b" opacity={channel*.95}/>
    <g>{Array.from({length:20},(_,i)=>{
      const birth=ease(t,6.47+(i*7%20)*.094,7.19+(i*7%20)*.094);
      const u=(i/20+drift)%1;
      return <g key={i} transform={`translate(${131+340*u} ${297+(1-birth)*(9+i%4)})`} opacity={birth}>
        <circle r="3.6" fill="#153e47"/><path d="M-1.8 0h3.6" stroke="#d4f4ed" strokeWidth=".9"/>
      </g>;
    })}</g>
    <g opacity={label}>
      <path d="m327 299 25 31h35" stroke="#315d60" strokeWidth="1.4" fill="none"/>
      <text x="397" y="337" fill="#294e51" fontSize="20">沟道</text>
    </g>
    <text x="302" y="458" textAnchor="middle" fill="#a9bfb1" fontSize="18">增强型 N 沟道 MOSFET 剖面</text>
  </g>;
}

export function MosfetCoda({t}:{t:number}){
  const name=ease(t,5.0,7.4), detail=ease(t,8.25,10.0);
  return <svg viewBox="0 0 1280 720" width="1280" height="720" style={{display:'block',fontFamily:sans}}>
    <defs>
      <radialGradient id="coda-ground" cx=".70" cy=".42" r=".86">
        <stop stopColor="#1a3e38"/><stop offset=".53" stopColor="#102d2a"/><stop offset="1" stopColor="#071c1c"/>
      </radialGradient>
      <linearGradient id="coda-gate" x2="0" y2="1"><stop stopColor="#ebc28a"/><stop offset="1" stopColor="#b68b5a"/></linearGradient>
      <linearGradient id="coda-silicon" x2=".15" y2="1"><stop stopColor="#e4d1ae"/><stop offset="1" stopColor="#bfa685"/></linearGradient>
      <pattern id="coda-grain" width="13" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".75" fill="#685f4b" opacity=".24"/></pattern>
    </defs>
    <rect width="1280" height="720" fill={dark}/><rect width="1280" height="720" fill="url(#coda-ground)"/>
    <g fill={gold} opacity={ease(t,0,.8)}>
      <path d="M86 129h43" stroke={gold} strokeWidth="1.6"/>
      <text x="146" y="136" fontFamily={serif} fontSize="21" letterSpacing="4">硅上心跳</text>
    </g>
    <RememberTheTrace t={t}/>
    <g transform={`translate(0 ${13*(1-name)})`} opacity={name}>
      <text x="79" y="350" fill={cream} fontFamily='"Georgia","Times New Roman",serif' fontSize="104" letterSpacing="-3.5">MOSFET</text>
      <path d="M87 380h398" fill="none" stroke={gold} strokeWidth="1.3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-name}/>
      <text x="85" y="426" fill={teal} fontSize="23" letterSpacing=".8" opacity={detail}>金属氧化物半导体场效应晶体管</text>
    </g>
    <g opacity={.46+.54*ease(t,.4,3.15)} transform={`translate(0 ${7*(1-ease(t,.2,3.1))})`}><Device t={t}/></g>
  </svg>;
}
