import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

const paper='#f4efe4',ink='#173c38',orange='#bd5635',pale='#fff9e9';
const font='"Microsoft YaHei","DengXian",sans-serif';
const serif='"SimSun","Microsoft YaHei",serif';

function ease(t:number,a:number,b:number){
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
function block(left:number,top:number,width:number,height:number):CSSProperties{
  return {position:'absolute',left,top,width,height};
}
function Label({x,y,children,style}:{x:number;y:number;children:ReactNode;style?:CSSProperties}){
  return <div style={{position:'absolute',left:x,top:y,...style}}>{children}</div>;
}
function Still({src,x,y,w,h,scale=1,position='50% 50%',style}:{
  src:string;x:number;y:number;w:number;h:number;scale?:number;position?:string;style?:CSSProperties;
}){
  return <div style={{...block(x,y,w,h),overflow:'hidden',...style}}>
    <Img src={staticFile(src)} style={{width:'100%',height:'100%',display:'block',objectFit:'cover',
      objectPosition:position,transform:'scale('+scale+')',transformOrigin:position}}/>
  </div>;
}
function recorded(folder:string,t:number,max:number){
  const f=Math.max(0,Math.min(max,Math.floor(t*30+.001)));
  return 'bench-life/'+folder+'/'+String(f).padStart(3,'0')+'.jpg';
}
function existing(name:string,frame:number){
  return 'story-frames/'+name+'/'+String(frame).padStart(4,'0')+'.jpg';
}
const small={fontSize:17,letterSpacing:.4};
function credit(name:string){return <Label x={58} y={566} style={{fontSize:15,color:'#515e53'}}>{name} · CC BY-SA 4.0</Label>;}

function Part({t}:{t:number}){
  const arrive=ease(t,0,.8),pan=ease(t,0,5.5);
  return <AbsoluteFill style={{background:paper}}>
    <Still src="life-footage/mosfet.jpg" x={482} y={40} w={720} h={528} position="50% 50%" scale={1.57+.14*pan}
      style={{border:'1px solid #c6cabb',boxShadow:'4px 7px 0 #d8d9c8'}}/>
    <div style={{...block(68,157,68,3),background:orange,transformOrigin:'left center',transform:'scaleX('+arrive+')'}}/>
    <Label x={65} y={192} style={{fontSize:24,color:'#4e6355'}}>一只功率 MOSFET</Label>
    <Label x={61} y={229} style={{fontSize:69,fontFamily:serif,letterSpacing:-2}}>IRFZ44N</Label>
    <Label x={67} y={334} style={{...small,color:'#557265'}}>独立封装的实物</Label>
    {credit('Suyash Dwivedi')}
  </AbsoluteFill>;
}
function Charging({t}:{t:number}){
  const phone=54+Math.min(196,Math.floor(t*22.8));
  const release=ease(t,4.3,5.25);
  return <AbsoluteFill style={{background:paper}}>
    <div style={{...block(47,44,355,472),background:'#fcfaf2',border:'1px solid #cdcbbf'}}/>
    <Still src="life-footage/charger-photo.jpg" x={59} y={56} w={331} h={333} scale={1.1+.04*ease(t,0,8.5)}/>
    <Label x={78} y={414} style={{fontSize:26,fontWeight:650}}>USB 充电器</Label>
    <Label x={80} y={462} style={{...small,color:'#666f64'}}>电源适配器外观</Label>
    {credit('Gregory Varnum')}
    <Still src={existing('phone.mp4',phone)} x={428} y={44} w={805} h={449} scale={1.03+.04*ease(t,2,8)}/>
    <div style={{...block(428,507,805,89),background:'#183e39',color:'#f8f0dc'}}>
      <div style={{...block(24,15,190,54),borderRight:'1px solid #59766b',display:'flex',alignItems:'center',fontSize:18}}>反激电源原理</div>
      <div style={{...block(240,16,530,55),display:'flex',alignItems:'center',gap:19,fontSize:22}}>
        <span style={{opacity:1-.45*release}}>导通 · 磁场储能</span>
        <span style={{opacity:.65}}>→</span>
        <span style={{opacity:.4+.6*release,color:'#ffce9e'}}>关断 · 向输出放能</span>
      </div>
    </div>
  </AbsoluteFill>;
}

function Fans({t}:{t:number}){
  const close=ease(t,6.04,6.65),enter=ease(t,5.4,7.15);
  const w=1280-420*enter;
  const first=39+Math.min(204,Math.floor(t*30));
  return <AbsoluteFill style={{background:'#122e2a'}}>
    {close<1&&<Still src={existing('fan-cooler.mp4',first)} x={0} y={0} w={w} h={620} scale={1.02+.07*ease(t,0,6.5)}/>}
    {close>0&&<Still src={recorded('fan',Math.max(0,t-6.04),214)} x={0} y={0} w={w} h={620} position="44% 50%"
      style={{opacity:close}} scale={1.03+.05*ease(t,6,12.5)}/>}
    <div style={{...block(0,0,w,155),background:'linear-gradient(#111b1abf, transparent)'}}/>
    <Label x={56} y={39} style={{fontSize:32,fontWeight:650,color:pale,textShadow:'0 2px 8px #17251c'}}>电脑散热风扇</Label>
    {enter>0&&<div style={{...block(1280-420*enter,0,420,620),background:'#193c35',color:pale,opacity:enter}}>
      <Label x={37} y={68} style={{fontSize:29,fontWeight:650}}>扇叶背后的换相</Label>
      <Label x={39} y={118} style={{...small,color:'#b5c5b5'}}>三相无刷电机 · 六步换相示意</Label>
      <Motor t={t-6}/>
    </div>}
  </AbsoluteFill>;
}

// Two energized phases at a time; each sector changes either the high or low winding.
function Motor({t}:{t:number}){
  const states=[[1,-1,0],[1,0,-1],[0,1,-1],[-1,1,0],[-1,0,1],[0,-1,1]];
  const progress=Math.max(0,t)*1.2;
  const state=states[Math.floor(progress)%6];
  return <svg style={block(18,165,382,370)} viewBox="0 0 382 370">
    <g transform="translate(191 160)">
      <circle r="127" stroke="#658174" strokeWidth="1.6" fill="none"/>
      {[0,1,2].map((i)=>{
        const on=state[i]!==0,stroke=on?(state[i]>0?'#edb581':'#96cdc0'):'#577267';
        return <g key={i} transform={'rotate('+i*120+')'} stroke={stroke} fill="none" strokeWidth="4">
          <path d="M-20 -115h40v30h-40Z" fill="#21443a"/>
          {[-12,-4,4,12].map(x=><path d={'M'+x+' -119l5 38'} key={x}/>)}
        </g>;
      })}
      <circle r="66" fill="#f0e5c9" stroke="#94a495" strokeWidth="3"/>
      <g transform={'rotate('+(progress*60+15)+')'}>
        <path d="M-32 -57A66 66 0 0 1 32 57Z" fill="#c86a46"/>
        <circle r="11" fill="#234239" stroke="#faf1d6" strokeWidth="3"/>
      </g>
      <path d="M-75 23a81 81 0 0 1 24-85m1 0-1 12m1-12-12 2" stroke="#f1c480" strokeWidth="2.6" fill="none"/>
    </g>
    <text x="191" y="345" textAnchor="middle" fontSize="21" fill="#e5eddd">绕组轮流通电</text>
  </svg>;
}
function Currents({t}:{t:number}){
  const colors=['#ffbb84','#a2d3bb','#f8ebc4'];
  const line=(k:number,x:number)=>70-36*Math.sin((x/250)*Math.PI*2.4-k*Math.PI*2/3-t*1.38);
  return <svg width="328" height="161" viewBox="0 0 328 161" style={block(17,404,328,161)}>
    <path d="M12 70H312 M12 26v90" stroke="#82968a" strokeWidth="1.3" fill="none"/>
    {[0,1,2].map(k=>{
      const pts=Array.from({length:141},(_,i)=>(i?'L':'M')+(12+i*2.12).toFixed(1)+' '+line(k,i*2.12).toFixed(1)).join(' ');
      return <path key={k} d={pts} fill="none" stroke={colors[k]} strokeWidth="2.9"/>;
    })}
    <text x="12" y="145" fill="#d7e3d2" fontSize="17">电机三相电流示意</text>
  </svg>;
}
function Drive({t}:{t:number}){
  const interior=ease(t,7.1,7.7), panel=ease(t,6.6,8.4);
  const w=1280-373*panel;
  return <AbsoluteFill style={{background:'#173a32'}}>
    {interior<1&&<Still src={recorded('road',t,229)} x={0} y={0} w={w} h={620}
      position="50% 48%" scale={1.015+.095*ease(t,0,7.4)}/>}
    {interior>0&&<Still src={recorded('drive',t-7.1,279)} x={0} y={0} w={w} h={620} position="50% 51%"
      style={{opacity:interior}} scale={1.02+.04*ease(t,8,16)}/>}
    <div style={{...block(0,0,w,175),background:'linear-gradient(#1c2b2ac4,transparent)'}}/>
    <Label x={58} y={40} style={{fontSize:32,color:pale,fontWeight:650,textShadow:'0 1px 6px #263128'}}>电动车驱动系统</Label>
    {panel>0&&<div style={{...block(1280-373*panel,0,373,620),color:pale,background:'#173a32',opacity:panel}}>
      <Label x={31} y={68} style={{fontSize:29,fontWeight:650}}>主驱逆变器</Label>
      <Label x={32} y={128} style={{...small,color:'#b9ccbb'}}>部分电驱采用 SiC MOSFET</Label>
      <svg style={block(22,186,333,189)} viewBox="0 0 333 189" fill="none">
        <rect x="18" y="26" width="54" height="30" rx="4" stroke="#d7e3ce" strokeWidth="2.6"/>
        <path d="M73 34h5v13h-5m-45-7h12m-6-6v12m11-6h11M45 58v39h61m-9-5 9 5-9 5" stroke="#ecb789" strokeWidth="2.2"/>
        <text x="97" y="49" fontSize="22" fill="#f3e9ce">电池直流</text>
        <rect x="108" y="75" width="111" height="44" rx="4" stroke="#a6bba8" strokeWidth="2"/>
        <text x="163" y="105" textAnchor="middle" fontSize="21" fill="#fff1d7">逆变器</text>
        <path d="M164 121v34m-5-8 5 8 5-8" stroke="#b9d1bc" strokeWidth="2.2"/>
      </svg>
      <Currents t={t}/>
    </div>}
  </AbsoluteFill>;
}
export function BenchEveryday({t}:{t:number}){
  const shots=[{from:0,to:5,View:Part},{from:5,to:13.5,View:Charging},{from:13.5,to:26,View:Fans},{from:26,to:42,View:Drive}];
  return <AbsoluteFill style={{background:paper,color:ink,fontFamily:font,overflow:'hidden'}}>
    <div style={{...block(0,0,1280,620),overflow:'hidden'}}>
      {shots.map(({from,to,View})=>t<from||t>=to+.32?null:
        <AbsoluteFill key={from} style={{opacity:from===0?1:ease(t,from,from+.32)}}>
          <View t={Math.min(t-from,to-from-.001)}/>
        </AbsoluteFill>)}
    </div>
  </AbsoluteFill>;
}
