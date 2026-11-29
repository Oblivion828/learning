import {AbsoluteFill, Img} from 'remotion';

const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function ease(t: number, a: number, b: number) {
  const s = ramp(t, a, b);
  return s * s * (3 - 2 * s);
}

const start = 32;
const pitch = 125;
const period = 6 * pitch;
const half = start + period / 2;
const end = start + period;
const high = 57;
const low = 167;

// The midpoint of each finite edge marks the transition. Rising-edge to
// rising-edge is exactly one period, containing two three-stage traversals.
function voltageY(x: number) {
  const edge = 7;
  return low - (low - high) * (ease(x, start - edge, start + edge)
    - ease(x, half - edge, half + edge) + ease(x, end - edge, end + edge));
}
const width = end + 31;
const path = Array.from({length: width + 1}, (_, x) =>
  (x ? 'L' : 'M') + x + ' ' + voltageY(x).toFixed(2)).join('');

function PeriodTrace({t, pullback}: {t: number; pullback: number}) {
  const cursor = width * ramp(t, .13, 2.46);
  const finish = ease(t, 2.53, 3.37);
  const titleRoom = .92 - .35 * pullback;
  const x = 258 - 182 * pullback;
  const y = 191 - 96 * pullback;
  return <g transform={`translate(${x} ${y}) scale(${titleRoom})`}>
    <defs>
      <clipPath id="tail-written"><rect x="-5" y="0" width={cursor+5} height="236"/></clipPath>
      <linearGradient id="tail-beam"><stop stopColor="#88c7bf"/><stop offset=".52" stopColor="#bbebcb"/><stop offset="1" stopColor="#f2d5a1"/></linearGradient>
    </defs>
    <g opacity={.37 - .14 * pullback} stroke="#7fa897" strokeWidth="1">
      <path d={`M0 ${high}H${width}M0 ${low}H${width}`} fill="none" strokeDasharray="2 7"/>
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M${start+i*pitch} 37v153`} strokeDasharray="2 7"/>)}
    </g>
    <g clipPath="url(#tail-written)" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={path} stroke="#92f3b5" strokeWidth="15" opacity=".06"/>
      <path d={path} stroke="#98efbc" strokeWidth="8" opacity=".12"/>
      <path d={path} stroke="url(#tail-beam)" strokeWidth="4.2"/>
    </g>
    {[0, 3, 6].map(i => {
      const center = start + i*pitch;
      const arrival = ease(cursor, center - 12, center + 12);
      const label = i===0 ? '0' : i===3 ? 'T/2' : 'T';
      return <g key={i} opacity={arrival}>
        <path d={`M${center} 184v${i===3?9:14}`} stroke="#e3c48e" strokeWidth="2.3"/>
        <text x={center} y="225" fill="#e9d7b1" fontFamily="Georgia, serif" fontSize="28" fontStyle={i?'italic':'normal'} textAnchor="middle">{label}</text>
      </g>;
    })}
    <g opacity={1 - finish} transform={`translate(${cursor} ${voltageY(cursor)})`}>
      <circle r="17" fill="#d4f9b7" opacity=".077"/><circle r="8" fill="#cbf8ba" opacity=".27"/>
      <circle r="3.5" fill="#fff2c8"/>
    </g>
  </g>;
}

export function CinemaTail({t, plate}: {t: number; plate: string}) {
  const reveal = ease(t, .82, 3.85);
  const pullback = ease(t, 2.07, 3.86);
  const scale = 1.52 - .52 * ease(t, .2, 4.93);
  const title = ease(t, 2.68, 3.36);
  const answer = ease(t, 3.18, 4.02);
  const endFade = 1 - ease(t, 5.63, 5.962);
  const sweep = -30 + 133*ease(t, 1.65, 3.75);
  const imageTransform = `translate(${-30+30*reveal}px, ${14*(1-reveal)}px) scale(${scale})`;
  const imageStyle = {width:'100%', height:'100%', objectFit:'cover' as const, transformOrigin:'75% 52%', transform:imageTransform};
  const headline = '"Microsoft YaHei","DengXian",sans-serif';
  return <AbsoluteFill style={{backgroundColor:'#020a0c'}}>
    <AbsoluteFill style={{opacity:endFade, overflow:'hidden', background:'radial-gradient(ellipse at 56% 45%, #153b39 0%, #0c2427 50%, #071419 100%)'}}>
      <AbsoluteFill style={{opacity: .11 + .89*reveal}}>
        <Img src={plate} style={imageStyle}/>
      </AbsoluteFill>
      {t>1.65 && t<3.75 && <AbsoluteFill style={{opacity:.38, mixBlendMode:'screen', maskImage:`linear-gradient(105deg, transparent ${sweep-9}%, black ${sweep}%, transparent ${sweep+7}%)`}}>
        <Img src={plate} style={{...imageStyle,filter:'brightness(1.6) saturate(.75)'}}/>
      </AbsoluteFill>}
      <AbsoluteFill style={{background:'linear-gradient(90deg,rgba(2,14,17,.78),rgba(4,23,25,.54) 36%,rgba(3,14,17,.06) 70%,transparent)'}}/>
      <svg width="100%" height="100%" viewBox="0 0 1280 720" style={{position:'absolute',inset:0}}>
        <defs>
          <linearGradient id="tail-type"><stop stopColor="#fff7dc"/><stop offset=".45" stopColor="#f0d6a5"/><stop offset="1" stopColor="#d79964"/></linearGradient>
        </defs>
        <PeriodTrace t={t} pullback={pullback}/>
        <g opacity={title} transform={`translate(0 ${14*(1-title)})`}>
          <text x="83" y="315" fontFamily={headline} fill="#b2d4c8" fontSize="25" letterSpacing="4">三级环形振荡器</text>
          <text x="76" y="424" fontFamily={headline} fill="#f8f0dd" fontWeight="680" fontSize="79">一圈翻转，</text>
        </g>
        <g opacity={answer} transform={`translate(0 ${15*(1-answer)})`}>
          <text x="73" y="539" fontFamily={'"SimSun","Microsoft YaHei",serif'} fontSize="97" fontWeight="600" fill="url(#tail-type)">两圈一拍。</text>
        </g>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>;
}
