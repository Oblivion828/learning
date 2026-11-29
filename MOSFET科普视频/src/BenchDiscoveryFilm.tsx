import {AbsoluteFill,staticFile} from 'remotion';
import {CinemaHead} from './CinemaHead';
import {BenchOpening} from './BenchScope';
import {BenchFilm} from './BenchFilm';
import {WhyTwoPaths} from './WhyTwoPaths';
import {RevealedSwitches} from './RevealedSwitches';
import {BenchEveryday} from './BenchEveryday';
import {LifeTail} from './BenchLifeTitles';
import {MosfetCoda} from './MosfetCoda';
import {CutTimeline,prepareCuts} from './BenchLifeFilm';
import opening from './bench-discovery.json';
import life from './bench-life-cues.json';
import bench from './bench-plan.json';
import coda from './mosfet-coda.json';

function ease(t:number,a:number,b:number){
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);
}
function ChipHead({t}:{t:number}){
  return <AbsoluteFill>
    <CinemaHead t={t} plate={staticFile('pulse-cinema/die-macro.png')}/>
    <AbsoluteFill style={{opacity:ease(t,169/30,179/30)}}><BenchOpening t={0} showTitle={false} stayOnBoard/></AbsoluteFill>
  </AbsoluteFill>;
}
function Observe({t}:{t:number}){
  const scope=ease(t,10.4,12.5)*(1-ease(t,15.9,17.9));
  const pad=ease(t,16.4,19.0);
  const highlight=ease(t,17.5,20.8);
  const traceToDiagram=ease(t,19.5,21.85);
  const scale=1+.18*scope+.25*pad;
  const left=-63*scope-240*pad-544.25*traceToDiagram;
  const top=-55*scope-86*pad-103.75*traceToDiagram;
  const ax=left+scale*1057, ay=top+scale*403;
  return <AbsoluteFill style={{background:'#f4efe4',overflow:'hidden'}}>
    <AbsoluteFill style={{transformOrigin:'0 0',opacity:1-ease(t,19.9,21.75),transform:
      `translate(${left}px,${top}px) scale(${scale})`}}>
      <BenchOpening t={t} showTitle={false} stayOnBoard/>
      <svg width="1280" height="720" viewBox="0 0 1280 720" style={{position:'absolute',inset:0}} fill="none">
        <g opacity={scope} fontFamily='"Microsoft YaHei",sans-serif' fontSize="16" textAnchor="middle" fill="#fce5b4">
          <path d="M196 286v13m69 106v-15" stroke="#fce5b4" strokeWidth="1.7"/>
          <text x="196" y="280">高</text><text x="265" y="424">低</text>
        </g>
        <g opacity={pad}>
          <circle cx="1057" cy="403" r={14+4*ease(t,16.5,17.6)} stroke="#ffc881" strokeWidth="2.4"/>
          <path d="M1057 403h-31l-16 16h-12" stroke="#ffca8a" strokeWidth="4.1" strokeLinecap="round" strokeLinejoin="round"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1-highlight}/>
          <rect x="936" y="380" width="63" height="74" rx="7" stroke="#ffca8a" strokeWidth="2" opacity={ease(t,19.6,21.1)}/>
        </g>
      </svg>
    </AbsoluteFill>
    {traceToDiagram>0 && <svg viewBox="0 0 1280 720" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
      <g transform={`translate(${ax} ${ay})`} opacity={ease(t,19.55,20.75)}>
        <circle r="20" fill="#faf0d4" stroke="#b95838" strokeWidth="2.6"/>
        <circle r="6.3" fill="#b95838"/>
        <text y="-24" textAnchor="middle" fontFamily="Consolas, monospace" fontWeight="700" fontSize="29" fill="#b95838">A</text>
      </g>
    </svg>}
  </AbsoluteFill>;
}
function FromSilicon(){return <BenchFilm fromField continued/>;}
function FromSiliconClean(){return <BenchFilm fromField continued showCaptions={false}/>;}
function Closing({t}:{t:number}){return <LifeTail t={t} title="硅上心跳"/>;}
const views={chiphead:ChipHead,observe:Observe,paths:WhyTwoPaths,reveal:RevealedSwitches};
const body=[
  ...opening.map(s=>({View:views[s.scene as keyof typeof views],seconds:s.duration,cues:s.cues,lightText:false})),
  {View:FromSilicon,seconds:life.benchDuration-bench[0].duration,cues:[],lightText:false},
  {View:BenchEveryday,seconds:life.life.duration,cues:life.life.cues,lightText:false},
];
const film=prepareCuts([
  ...body, {View:Closing,seconds:life.tail.duration,cues:life.tail.cues,lightText:true},
]);
const codaFilm=prepareCuts([
  ...body, {View:MosfetCoda,seconds:coda.duration,cues:coda.cues,lightText:true},
]);
const cleanCodaTimeline=codaFilm.timeline.map(cut=>({
  ...cut, View:cut.View===FromSilicon?FromSiliconClean:cut.View, cues:[],
}));
export const benchDiscoveryFrames=film.total;
export const benchCodaFrames=codaFilm.total;
export function BenchDiscoveryFilm(){return <CutTimeline timeline={film.timeline}/>;}
export function BenchCodaFilm(){return <CutTimeline timeline={codaFilm.timeline}/>;}
export function BenchCodaClean(){return <CutTimeline timeline={cleanCodaTimeline}/>;}
