import {storage} from './storage'
import {useEffect,useRef,useState} from 'react'
import {useGame,hasOutfit,type Outfit} from './store'
import {coast,sea} from "./coast"
import {sites,oceanKeys} from './Ocean'
import {useLanguage,tr} from './Language'
import {elapsed,visits} from './Journey'
import {milestones} from './Awards'
import {level} from './Music'

export function SoundControls(){
 const es=useLanguage()==='es'
 const [mute,toggle]=useState(storage.getItem('felipe-sound')==='off')
 function save(key:string,value:string){
   storage.setItem('felipe-'+key,value)
   dispatchEvent(new Event('felipe-audio-change'))
 }
 return <><button aria-pressed={mute} onClick={()=>{toggle(!mute);save('sound',mute?'on':'off')}}>{mute?(es?'Activar sonido':'Unmute'):(es?'Silenciar':'Mute')}</button>
 {['music','effects'].map((key,i)=>key==='music'&&document.documentElement.classList.contains('touch-play')?null:<label className="volume" key={key}>{(es?['Música','Efectos']:['Music','Effects'])[i]}
 <input type="range" min="0" max="100" defaultValue={Math.round(100*level(key,100))} onChange={e=>save(key,e.target.value)}/></label>)}</>
}
const suits:Outfit[]=['Normal','Hero','Pirate','Skeleton','Alien','Statue']
export const complete=(u:string[])=>milestones.every(k=>u.includes(k))
export function Progress({skills,total}:{skills:number,total:number}){
 const es=useLanguage()==='es',u=useGame(g=>g.unlocked),drowned=useGame(g=>g.drowned)
 const count=(keys:string[])=>keys.filter(x=>u.includes(x)).length
 const rows=[
 [1+count(['FIRST SPARK','HELLO, ENGINEER','ENGLISH MODE ACTIVATED'])+Number(u.filter(k=>k.startsWith('CAREER: ')).length>=5),5],
 [suits.filter(o=>hasOutfit(o,{unlocked:u,drowned})).length,suits.length],
 [count(milestones),milestones.length],[skills,total],[count(oceanKeys),oceanKeys.length]]
 const pct=Math.floor(rows[2][0]*100/rows[2][1])
 return <div className="rc-progress"><strong>{es?'Progreso por logros':'Achievement progress'} · {pct}%</strong>
 {rows.map(([n,d],i)=><span key={i}>{(es?['Islas','Trajes','Logros','Habilidades','Secretos marinos']:['Islands','Outfits','Achievements','Skills','Ocean secrets'])[i]} <b>{n}/{d}</b><progress value={n} max={d}/></span>)}
 {pct===100&&<strong>★ {es?'¡Gracias por explorar hasta el último rincón!':'Thanks for exploring every last corner!'}</strong>}</div>
}
export function Radar(){
 const ref=useRef<HTMLCanvasElement>(null)
 const es=useLanguage()==='es'
 useEffect(()=>{
  const ctx=ref.current!.getContext('2d')!
  const shore=new Path2D(),grass=new Path2D()
  for(let n=0;n<128;n++){
    const a=2*Math.PI*n/128,x=Math.cos(a),z=Math.sin(a)
    for(const shape of [shore,grass]){
      let r=24
      while(r<43){
        const p=coast(r*x,r*z)
        if(shape===shore?p.y<sea:p.sand>.5)break
        r+=.3
      }
      shape.lineTo(r*x,r*z)
    }
  }
  function paint(){
    if(document.hidden)return
   const g=useGame.getState(),[x,,z]=g.playerPosition
   const scale=Math.hypot(x,z)>39?1.06:2.55
   ctx.clearRect(0,0,240,240);ctx.save();ctx.translate(120,120);ctx.scale(scale,scale)
   function dot(x:number,z:number,r:number,c:string){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle='#ecd096';ctx.fill(shore);ctx.fillStyle='#27665c';ctx.fill(grass)
   ctx.fillStyle='#192e43';ctx.fillRect(-2,-24,4,55)
   ctx.fillStyle='#99c3bb'
   for(const [a,b] of landmarks[g.zone])ctx.fillRect(a-3,b-2,6,4)
   if(g.zone!=='beginning')dot(0,31,2,'#83fbf4')
   if(g.zone==='beginning'&&g.powerOn)dot(0,-24,2,'#83fbf4')
   if(g.zone==='university'&&g.unlocked.includes('HELLO, ENGINEER')||g.zone==='bristol'&&g.unlocked.includes('ENGLISH MODE ACTIVATED'))dot(4,-13,2,'#83fbf4')
   if(g.zone==='developer-city'&&g.careerStep>=5)dot(0,-27,2,'#83fbf4')
   sites.forEach(([a,b],i)=>{if(g.unlocked.includes(oceanKeys[i===0?1:i===1?0:i]))dot(a,b,4/scale,'#ffd678')})
   if(g.unlocked.includes('BRISTOL: Telephone box')&&!g.driving)dot(nav.carX,nav.carZ,5/scale,'#ff977e')
   ctx.restore();ctx.save()
   const r=Math.min(scale,109/Math.max(1,Math.hypot(x,z)))
   ctx.translate(120+x*r,120+z*r);ctx.rotate(nav.angle)
   ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,9);ctx.lineTo(0,5);ctx.lineTo(-9,9);ctx.closePath()
   ctx.strokeStyle='#122333';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='white';ctx.fill();ctx.restore()
  }
  paint();const timer=setInterval(paint,130);return()=>clearInterval(timer)
 },[])
 return <canvas className="radar" ref={ref} width={240} height={240} aria-label={es?'Minimapa · norte arriba':'Minimap · north up'}/>
}
export const nav={angle:0,carX:0,carZ:0}
const landmarks:Record<string,number[][]>={beginning:[[-11,-17]],university:[[0,-17],[-10,-8],[10,-8]],'developer-city':[[-10,9],[10,3],[-10,-5],[10,-13],[-10,-21]],bristol:[[-12,-12],[-7.6,-12],[9,-15],[12,-3],[0,-18]],academy:[[-12,-12],[12,-12],[0,-25]]}
export function Finale(){
 const es=useLanguage()==='es',g=useGame.getState()
 return <div className="overlay ending"><section className="panel" role="dialog" aria-modal="true">
 <div className="eyebrow">{es?'Electricidad · Ingeniería · Desarrollo · Bristol · Educación':'Electricity · Engineering · Software · Bristol · Teaching'}</div>
 <h2>{es?'De construir circuitos a crear software. De crear software a formar a quienes lo harán mañana.':'From building circuits to building software. From building software to building futures.'}</h2>
 <p>{es?'Gracias por recorrer mi historia.':'Thank you for exploring my journey.'}</p>
 <div className="final-stats">
 {[[es?'Islas visitadas':'Islands visited',String(visits(g.zone))+'/5'],[tr('Achievements'),milestones.filter(k=>g.unlocked.includes(k)).length+'/'+milestones.length],[es?'Trajes':'Outfits',suits.filter(o=>hasOutfit(o,g)).length+'/'+suits.length],[es?'Tiempo desde RC8':'Time since RC8',Math.floor(elapsed()/60000)+' min '+Math.floor(elapsed()/1000%60)+' s']].map(([label,value])=><span key={label}>{label}<b>{value}</b></span>)}
 </div><strong>Felipe Mérida Palacios</strong><p>{tr('BUILD. LEARN. TEACH.')}</p>
 <div className="cv-links"><button autoFocus onClick={()=>useGame.setState({ending:false})}>{es?'Seguir explorando':'Continue exploring'}</button>
 <button onClick={()=>{useGame.setState({ending:false});g.toggleCv()}}>{tr('VIEW QUICK CV')}</button>
 <a href="mailto:felipemerp97@gmail.com">{es?'Contactar':'Contact'}</a></div></section></div>
}
