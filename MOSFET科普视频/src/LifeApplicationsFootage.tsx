import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const fontFamily = '"Microsoft YaHei", "Segoe UI", sans-serif';
const clamp = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;

type Shot = {
  start: number;
  file: string;
  title: string;
  detail?: string;
  trim?: number;
  position?: string;
  zoom?: number;
  photo?: 'component' | 'charger' | 'drive' | 'wafer';
  credit?: string;
};

const shots: Shot[] = [
  {start:0, file:'phone.mp4', trim:1.8, title:'给手机充电', zoom:.035},
  {start:3.55, file:'mosfet.jpg', title:'功率 MOSFET 实物', detail:'IRFZ44N · 独立器件封装示例', photo:'component', credit:'Suyash Dwivedi · CC BY-SA 4.0'},
  {start:6.45, file:'charger-photo.jpg', title:'手机充电器实物', detail:'开关电源提供稳定直流', photo:'charger', credit:'Gregory Varnum · CC BY-SA 4.0'},
  {start:8.9, file:'phone.mp4', trim:6.5, title:'手机充电中', zoom:.12},
  {start:10.5, file:'fan-cooler.mp4', trim:1.3, title:'直流风扇调速', detail:'PWM · 调节每周期内的导通时间', zoom:.07},
  {start:17.25, file:'fan.mp4', trim:1.5, title:'电脑散热风扇实拍', detail:'导通时间比例会影响电机转速', zoom:.08},
  {start:21, file:'ev-road.mp4', trim:.35, title:'电动车在行驶', detail:'动力电池输出直流电', zoom:.015, position:'50% 47%'},
  {start:24.05, file:'inverter.jpg', title:'逆变器实物', detail:'第三代丰田 Prius 混动系统', photo:'drive', credit:'KaiBorgeest · CC BY-SA 4.0'},
  {start:27.3, file:'ev.mp4', trim:23, title:'电动车的电驱系统', detail:'部分车型采用碳化硅 MOSFET', zoom:.11, position:'38% 50%'},
  {start:31.5, file:'chip.mp4', trim:1.2, title:'芯片封装实拍', zoom:.31},
  {start:36.45, file:'wafer.jpg', title:'通用硅晶圆实物', detail:'工艺实例 · 台积电 N2（全环绕栅）', photo:'wafer', credit:'Inductiveload · 公有领域'},
];

export function storyFrame(file:string,frame:number) {
  return staticFile(`story-frames/${file}/${String(frame).padStart(4,'0')}.jpg`);
}

function ShotImage({shot, progress, frame, useFrames}: {shot: Shot; progress: number; frame: number; useFrames: boolean}) {
  const src = staticFile('life-footage/' + shot.file);
  if (shot.photo === 'wafer') {
    return <AbsoluteFill style={{background:'#fff'}}>
      <Img src={src} style={{position:'absolute',left:621,top:37,width:601,height:637,objectFit:'contain',
        transform:`translateX(${-14*progress}px) scale(${1+.065*progress})`}}/>
    </AbsoluteFill>;
  }
  if (shot.photo === 'charger') {
    return <AbsoluteFill style={{background:'#eeede6'}}>
      <Img src={src} style={{position:'absolute',left:520,top:22,width:700,height:676,objectFit:'contain',
        maskImage:'radial-gradient(ellipse at center, #000 48%, transparent 72%)',
        transform:`translateX(${-17*progress}px) scale(${1+.09*progress})`}}/>
    </AbsoluteFill>;
  }
  if (shot.photo === 'component') {
    return <Img src={src} style={{width:'100%',height:'100%',objectFit:'cover',
      transform:`translateX(${152-15*progress}px) scale(${1.28+.13*progress})`}}/>;
  }
  if (shot.photo === 'drive') {
    return <Img src={src} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 35%',
      transform:`scale(${1.01+.11*progress})`,transformOrigin:'64% 34%'}}/>;
  }
  const scale = 1 + (shot.zoom ?? 0) * (.4 + progress);
  const style = {width:'100%',height:'100%',objectFit:'cover' as const,objectPosition:shot.position ?? '50% 50%',
    transform:`scale(${scale})`,transformOrigin:shot.position ?? '50% 50%'};
  const trim = Math.round((shot.trim ?? 0)*30);
  return useFrames ? <Img src={storyFrame(shot.file,frame+trim)} style={style}/> :
    <OffthreadVideo src={src} trimBefore={trim} muted style={style}/>;
}

function FootageShot({shot,duration,useFrames}: {shot: Shot;duration: number;useFrames:boolean}) {
  const frame = useCurrentFrame();
  const progress = frame / Math.max(1,duration-1);
  const darkInk = shot.photo === 'component' || shot.photo === 'charger' || shot.photo === 'wafer';
  const headingOpacity = interpolate(frame,[1,10],[0,1],clamp);
  const highlight = darkInk ? '#007267' : '#9df3e5';
  return <AbsoluteFill style={{background:'#0b1c2c',overflow:'hidden',fontFamily}}>
    <ShotImage shot={shot} progress={progress} frame={frame} useFrames={useFrames}/>
    {!darkInk&&<AbsoluteFill style={{background:'linear-gradient(115deg, rgba(4,14,22,.76), rgba(5,16,24,.35) 22%, transparent 52%), linear-gradient(0deg, #040e1970, transparent 19%)'}}/>}
    {shot.photo === 'component'&&<AbsoluteFill style={{background:'linear-gradient(90deg, #edf7fb 3%, #edf7fb20 43%, transparent 65%)'}}/>}
    <div style={{position:'absolute',top:51,left:57,opacity:headingOpacity,color:darkInk?'#10232e':'#fff'}}>
      <div style={{fontSize:17,fontWeight:750,color:highlight,letterSpacing:2}}>MOSFET 走进生活</div>
      <div style={{fontSize:41,fontWeight:800,marginTop:9,lineHeight:1.25,textShadow:darkInk?undefined:'0 2px 12px #0006'}}>{shot.title}</div>
      {shot.detail&&<div style={{fontSize:21,fontWeight:650,marginTop:11,opacity:.95}}>{shot.detail}</div>}
      {shot.file === 'chip.mp4'&&<div style={{fontSize:21,fontWeight:650,marginTop:11,
        opacity:interpolate(frame,[91,100],[0,1],clamp)}}>鳍式晶体管 → 全环绕栅</div>}
      {shot.photo === 'drive'&&<div style={{fontSize:19,fontWeight:700,marginTop:16,color:highlight}}>
        电池直流 → 逆变器 → 电机交流
      </div>}
      {shot.photo === 'wafer'&&frame>=61&&<div style={{fontSize:24,fontWeight:750,color:highlight,marginTop:17}}>
        2025 年第四季度量产
      </div>}
    </div>
    {shot.credit&&<div style={{position:'absolute',left:57,bottom:93,fontSize:15,fontWeight:600,
      color:darkInk?'#26404e':'#fff',background:darkInk?'#ffffffdd':'#0a1526b3',padding:'5px 9px',borderRadius:4}}>{shot.credit}</div>}
  </AbsoluteFill>;
}

export function LifeApplicationsFootage({useFrames=false}:{useFrames?:boolean}) {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const chapterCuts = [10.5,21,31.5].map(s=>Math.round(s*fps));
  const distance = Math.min(...chapterCuts.map(c=>Math.abs(c-frame)));
  const transition = interpolate(distance,[0,7],[.86,0],clamp);
  return <AbsoluteFill style={{background:'#0b1c2c'}}>
    {shots.map((shot,i)=>{
      const from = Math.round(shot.start*fps);
      const duration = Math.round((shots[i+1]?.start ?? 42)*fps)-from;
      return <Sequence key={shot.start} name={shot.title} from={from} durationInFrames={duration}>
        <FootageShot shot={shot} duration={duration} useFrames={useFrames}/>
      </Sequence>;
    })}
    {transition>0&&<AbsoluteFill style={{background:'#0b1c2c',opacity:transition}}/>}
  </AbsoluteFill>;
}
