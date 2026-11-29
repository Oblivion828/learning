import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import timing from './timing.json';

const navy='#172640', cyan='#18a6a6', blue='#3278be', orange='#df8a3c';
const font='Microsoft YaHei, PingFang SC, sans-serif';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const words = [
['01 / 问题','芯片里的微小开关','复杂计算，由许多基本器件协同完成'],
['01 / 问题','用电信号控制','微小开关是集成电路的重要组成部分'],
['01 / 问题','认识 MOSFET','金属氧化物半导体场效应晶体管'],
['02 / 结构','从剖面看器件','以增强型 N 沟道 MOSFET 为例'],
['02 / 结构','P 型衬底','多数载流子为空穴'],
['02 / 结构','源极 S 与漏极 D','两侧是 N 型源区和漏区'],
['02 / 结构','栅极 G 与绝缘层','栅极与半导体之间隔着栅氧化层'],
['02 / 结构','电场穿过绝缘层','栅极主要通过电场影响下方半导体'],
['03 / 初始状态','设置电压参考','源极和衬底接地，漏极加小正电压'],
['03 / 初始状态','栅源电压为零','源极与漏极之间没有明显电子沟道'],
['03 / 初始状态','近似关闭','源漏电流很小，并非绝对等于零'],
['04 / 耗尽','逐渐提高栅压','栅极正电荷产生电场'],
['04 / 耗尽','表面空穴减少','电场使带正电的空穴远离表面'],
['04 / 耗尽','出现耗尽区','表面露出带负电的固定受主离子'],
['04 / 耗尽','固定电荷 ≠ 电子流','此时源漏电流仍然较小'],
['05 / 反型','继续提高栅压','半导体表面聚集越来越多的电子'],
['05 / 反型','形成电子沟道','强反型后，沟道连接源区与漏区'],
['05 / 反型','阈值电压','形成强反型沟道的重要参考值'],
['05 / 反型','阈值并非绝对界线','阈值以下仍可能存在亚阈值电流'],
['06 / 导电','电子的净运动','漏极为正时，电子从源极趋向漏极'],
['06 / 导电','传统电流方向','传统电流方向与电子净运动方向相反'],
['06 / 导电','栅压调节沟道','其他条件不变且源漏电压较小时'],
['07 / 类比','像电控水龙头','控制部分改变通道的通畅程度'],
['07 / 类比','类比的边界','栅极隔着绝缘层，通过电场控制'],
['08 / 回顾','电压如何控制电流？','从栅极开始，沿着因果链理解'],
['08 / 回顾','栅压 → 沟道 → 电流','栅压改变表面电荷和沟道导电能力'],
['08 / 回顾','MOSFET','一个由电场控制沟道的基本电子器件'],
];
const items=timing.items;
const callouts = [
  '许多开关共同工作','电信号控制电流','今天认识 MOSFET',
  '剖面结构示意','空穴是多数载流子','源极与漏极','中间隔着绝缘层','电场进行控制',
  '先设定电压','沟道尚未形成','电流很小，不是绝对为零',
  '施加正栅压','空穴远离表面','固定离子显露','离子不会跟着电流流动',
  '电子在表面增加','导电通路出现','强反型的参考电压','低于阈值仍有微弱电流',
  '蓝色：电子净运动','橙色：传统电流','栅压调节导电能力',
  '控制通路的通畅程度','类比不等于真实结构',
  '从电压到电流','栅压 → 表面 → 沟道','电场控制的基本器件'
];

const Charge: React.FC<{x:number;y:number;kind:'hole'|'electron'|'ion';opacity?:number}> = ({x,y,kind,opacity=1}) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={kind==='ion'?7:9} fill={kind==='hole'?'#fff':kind==='electron'?blue:'#a7b4c2'} stroke={kind==='hole'?orange:'none'} strokeWidth="2.5"/>
    <text x={x} y={y+4} textAnchor="middle" fontFamily="Arial" fontSize="12" fontWeight="bold" fill={kind==='hole'?orange:'#fff'}>{kind==='hole'?'+':'−'}</text>
  </g>
);
const Device:React.FC<{scene:string;index:number;frame:number}> = ({scene,index,frame})=>{
  const depleted=scene==='depletion', channel=scene==='inversion'||scene==='flow', flow=scene==='flow';
  const start=items.find(x=>x.scene===scene)?.startFrame??0;
  const phase=interpolate(frame,[start,start+120],[0,1],clamp);
  const pulse=.55+.32*Math.sin(frame/14);
  const focus=index===4?'body':index===5?'source':index===6?'gate':index===7?'oxide':null;
  return <svg viewBox="0 0 760 435" width="100%" height="100%" role="img">
    <defs>
      <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={blue}/></marker>
      <marker id="arrowOrange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={orange}/></marker>
      <marker id="fieldArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#b181d1"/></marker>
    </defs>
    <rect x="36" y="152" width="688" height="245" rx="14" fill="#eef3f6" stroke="#bfccd4" strokeWidth="2"/>
    <text x="380" y="370" textAnchor="middle" fill="#66798a" fontSize="22" fontFamily={font}>P 型衬底 B</text>
    <rect x="65" y="152" width="190" height="90" rx="6" fill="#cee8f6" stroke="#87bfdc" strokeWidth="2"/>
    <rect x="505" y="152" width="190" height="90" rx="6" fill="#cee8f6" stroke="#87bfdc" strokeWidth="2"/>
    <text x="160" y="207" textAnchor="middle" fontSize="23" fontFamily={font} fill={navy}>N⁺ 源区</text>
    <text x="600" y="207" textAnchor="middle" fontSize="23" fontFamily={font} fill={navy}>N⁺ 漏区</text>
    <rect x="255" y="135" width="250" height="17" rx="2" fill="#efd6a9" stroke="#d4b581"/>
    <rect x="255" y="65" width="250" height="70" rx="7" fill="#354b65"/>
    {focus==='body'&&<rect x="36" y="152" width="688" height="245" rx="14" fill="none" stroke={cyan} strokeWidth="4" opacity={pulse}/>}
    {focus==='source'&&<g fill="none" stroke={blue} strokeWidth="4" opacity={pulse}><rect x="65" y="152" width="190" height="90" rx="6"/><rect x="505" y="152" width="190" height="90" rx="6"/></g>}
    {focus==='gate'&&<rect x="252" y="62" width="256" height="76" rx="9" fill="none" stroke={cyan} strokeWidth="4" opacity={pulse}/>}
    {focus==='oxide'&&<rect x="252" y="132" width="256" height="23" rx="4" fill="none" stroke={orange} strokeWidth="4" opacity={pulse}/>}
    <text x="380" y="106" textAnchor="middle" fill="white" fontFamily={font} fontSize="23">栅极 G</text>
    <text x="380" y="130" textAnchor="middle" fill="#e3eaf2" fontFamily={font} fontSize="13">{depleted||channel?'＋    ＋    ＋    ＋    ＋':''}</text>
    <line x1="380" y1="65" x2="380" y2="24" stroke={navy} strokeWidth="3"/>
    <circle cx="380" cy="21" r="5" fill={navy}/><text x="398" y="29" fontFamily={font} fontSize="21" fill={navy}>{depleted||channel?'VGS ＞ 0':'VGS = 0'}</text>
    <line x1="160" y1="152" x2="160" y2="83" stroke={navy} strokeWidth="3"/><text x="146" y="69" fontFamily={font} fontSize="23" fill={navy}>S</text>
    <line x1="600" y1="152" x2="600" y2="83" stroke={navy} strokeWidth="3"/><text x="587" y="69" fontFamily={font} fontSize="23" fill={navy}>D</text>
    <text x="517" y="150" fill="#ad7b37" fontFamily={font} fontSize="16">栅氧化层</text>
    {(depleted||channel)&&<rect x="255" y="153" width="250" height="102" fill="#d2dbea" opacity={depleted?phase*.7:.6}/>}
    {!flow&&Array.from({length:15},(_,i)=><Charge key={'bulk'+i} x={92+(i%5)*138+Math.sin(frame/25+i)*3} y={280+Math.floor(i/5)*23+Math.cos(frame/29+i)*2} kind="hole" opacity={.65}/>)}
    {!channel&&Array.from({length:6},(_,i)=><Charge key={'surface'+i} x={275+i*42} y={169+(depleted?phase*35:0)} kind="hole" opacity={depleted?1-phase:.85}/>)}
    {depleted&&Array.from({length:12},(_,i)=><Charge key={'ion'+i} x={277+(i%6)*42} y={180+Math.floor(i/6)*33} kind="ion" opacity={phase}/>)}
    {channel&&!flow&&Array.from({length:15},(_,i)=><Charge key={'e'+i} x={264+i*16.5} y={164+Math.sin(frame/25+i)*1.4} kind="electron" opacity={phase}/>)}
    {channel&&<text x="380" y="210" textAnchor="middle" fill={blue} fontFamily={font} fontWeight="bold" fontSize="20" opacity={phase}>电子沟道（示意）</text>}
    {depleted&&[285,332,379,426,473].map((x,i)=><line key={'field'+x} x1={x} y1={157} x2={x} y2={193+((frame+i*9)%24)} stroke="#b181d1" strokeWidth="2.5" strokeDasharray="5 5" opacity={.4+phase*.5} markerEnd="url(#fieldArrow)"/>)}
    {flow&&<g><line x1="270" y1="265" x2="490" y2="265" stroke={blue} strokeWidth="4" strokeDasharray="12 7" strokeDashoffset={-frame%38} markerEnd="url(#arrowBlue)"/><text x="380" y="257" textAnchor="middle" fill={blue} fontFamily={font} fontSize="17">电子净运动</text><line x1="490" y1="304" x2="270" y2="304" stroke={orange} strokeWidth="4" strokeDasharray="12 7" strokeDashoffset={-frame%38} markerEnd="url(#arrowOrange)"/><text x="380" y="326" textAnchor="middle" fill={orange} fontFamily={font} fontSize="17">传统电流方向</text></g>}
    {flow&&Array.from({length:8},(_,i)=><Charge key={'moving'+i} x={95+((frame*1.4+i*70)%560)} y={166+Math.sin(frame/20+i)*2} kind="electron"/>)}
    {index>=8&&<><text x="76" y="111" fontFamily={font} fontSize="16" fill="#63758a">接地</text><text x="620" y="111" fontFamily={font} fontSize="16" fill="#63758a">小正电压</text></>}
    {depleted&&<text x="380" y="250" textAnchor="middle" fill="#9473b0" fontFamily={font} fontSize="15">虚线箭头：电场方向示意</text>}
  </svg>;
};
const waterPosition=(distance:number):[number,number]=>{
  if(distance<150)return [155+distance,260];
  if(distance<195)return [305,260-(distance-150)];
  if(distance<335)return [305+(distance-195),215];
  if(distance<380)return [445,215+(distance-335)];
  return [445+(distance-380),260];
};
const Water:React.FC<{frame:number}> = ({frame}) => <svg viewBox="0 0 760 435" width="100%" height="100%">
  <rect x="100" y="86" width="560" height="280" rx="24" fill="#edf8f7" stroke="#d1e9e5" strokeWidth="2"/>
  <text x="380" y="132" textAnchor="middle" fontFamily={font} fontSize="21" fontWeight="bold" fill={navy}>用水流帮助理解“控制通路”</text>
  <path d="M155 260 H305 V215 H445 V260 H600" fill="none" stroke="#72b5c3" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M155 260 H305 V215 H445 V260 H600" fill="none" stroke="#c6eef2" strokeWidth="35" strokeLinecap="round" strokeLinejoin="round"/>
  <rect x="352" y="164" width="45" height="75" rx="8" fill="#486b81"/>
  <rect x="322" y="148" width="105" height="18" rx="9" fill="#47677c"/>
  <text x="375" y="142" textAnchor="middle" fontFamily={font} fontSize="16" fill={navy}>控制</text>
  {Array.from({length:6},(_,i)=>{const [x,y]=waterPosition((frame*1.5+i*85)%535);return <circle key={i} cx={x} cy={y} r="9" fill={blue} opacity=".8"/>;})}
  <path d="M465 315 H590" fill="none" stroke={cyan} strokeWidth="4" strokeDasharray="10 6" strokeDashoffset={-frame%32} markerEnd="url(#waterArrow)"/>
  <defs><marker id="waterArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill={cyan}/></marker></defs>
  <text x="380" y="344" textAnchor="middle" fontFamily={font} fontSize="18" fill="#657d89">仅为类比：水流不等于电子流</text>
</svg>;
const Chip:React.FC<{frame:number;recap:boolean}> = ({frame,recap}) => <svg viewBox="0 0 760 435" width="100%" height="100%">
  <rect x="198" y="65" width="370" height="300" rx="28" fill="#e6f4f2" stroke="#9acfc8" strokeWidth="3"/>
  {Array.from({length:7},(_,i)=><g key={i}><line x1={170} y1={104+i*34} x2={198} y2={104+i*34} stroke={cyan} strokeWidth="7"/><line x1={568} y1={104+i*34} x2={596} y2={104+i*34} stroke={cyan} strokeWidth="7"/></g>)}
  <rect x="255" y="122" width="255" height="186" rx="16" fill="#193c50"/>
  <text x="382" y="206" textAnchor="middle" fill="white" fontSize="47" fontWeight="bold" fontFamily={font}>{recap?'电场控制':'MOSFET'}</text>
  <text x="382" y="246" textAnchor="middle" fill="#93e0d9" fontSize="21" fontFamily={font}>{recap?'栅压  →  沟道  →  电流':'微小器件 · 基本开关'}</text>
  <circle cx={145+((frame*1.5)%475)} cy="386" r="5" fill={cyan}/>
  {Array.from({length:8},(_,i)=><circle key={i} cx={170+((frame*1.2+i*58)%426)} cy={80+(i%2)*273} r={3+(i%2)} fill={cyan} opacity={.3+.35*(1+Math.sin(frame/15+i))/2}/>)}
</svg>;
export const MyComposition:React.FC=()=>{
  const frame=useCurrentFrame();const {durationInFrames}=useVideoConfig();
  let index=items.findIndex((it,i)=>frame>=it.startFrame&&(i===items.length-1||frame<items[i+1].startFrame));
  if(index<0)index=0;
  const item=items[index], w=words[index], isChip=item.scene==='intro'||item.scene==='recap';
  const visualScene=item.scene;
  const enter=interpolate(frame,[item.startFrame,item.startFrame+14],[0,1],clamp);
  return <AbsoluteFill style={{backgroundColor:'#f8faf9',fontFamily:font,color:navy}}>
    <div style={{position:'absolute',left:64,top:42,fontSize:18,fontWeight:700,letterSpacing:2,color:cyan}}>MICROELECTRONICS / MOSFET</div>
    <div style={{position:'absolute',right:64,top:43,fontSize:18,color:'#75889a'}}>器件结构与沟道形成</div>
    <div style={{position:'absolute',left:64,top:94,width:1152,height:2,background:'#dce8e6'}}/>
    <div style={{position:'absolute',left:63,top:131,width:755,height:435,background:'#fff',border:'1px solid #e3edeb',borderRadius:24,overflow:'hidden'}}>
      {isChip?<Chip frame={frame} recap={item.scene==='recap'}/>:item.scene==='analogy'?<Water frame={frame}/>:<Device scene={visualScene} index={index} frame={frame}/>}
    </div>
    <div style={{position:'absolute',left:859,top:156,width:350,opacity:enter,translate:`0 ${(1-enter)*10}px`}}>
      <div style={{color:cyan,fontSize:19,fontWeight:700,letterSpacing:1}}>{w[0]}</div>
      <div style={{fontSize:38,fontWeight:800,lineHeight:1.3,marginTop:24}}>{w[1]}</div>
      <div style={{width:52,height:4,background:orange,marginTop:27,marginBottom:26}}/>
      <div style={{fontSize:25,lineHeight:1.6,color:'#51677b'}}>{w[2]}</div>
      {item.scene==='depletion'&&<div style={{marginTop:28,color:'#7264a8',fontSize:20}}>○ 空穴 ● 固定负离子</div>}
      {(item.scene==='inversion'||item.scene==='flow')&&<div style={{marginTop:28,color:blue,fontSize:20}}>● 电子（示意）</div>}
      <div style={{marginTop:34,display:'inline-block',background:'#e3f4f0',border:'1px solid #bce2db',borderRadius:18,padding:'12px 16px',fontSize:18,lineHeight:1.4,color:'#276c68'}}>💡 {callouts[index]}</div>
    </div>
    <div style={{position:'absolute',left:65,bottom:77,fontSize:18,color:'#75889a'}}>示意图：尺寸、电荷数量均不按实际比例</div>
    <div style={{position:'absolute',left:65,right:65,bottom:50,height:5,background:'#dce8e6',borderRadius:5}}><div style={{height:'100%',width:`${100*frame/durationInFrames}%`,background:cyan,borderRadius:5}}/></div>
  </AbsoluteFill>;
};
