import {useEffect,useState,useRef,type PointerEvent} from 'react'
import {useGame} from './store'
import {useLanguage} from './Language'
import {key,tap,axis} from './touch'

function Pad(){
 const knob=useRef<HTMLSpanElement>(null), finger=useRef(-1),held=useRef(new Set<string>())
 function reset(){
   axis.x=axis.z=0;finger.current=-1
   for(const k of held.current)key(k,false)
   held.current.clear()
   if(knob.current)knob.current.style.transform=''
 }
 useEffect(()=>{
   window.addEventListener('blur',reset)
   return ()=>{window.removeEventListener('blur',reset);reset()}
 },[])
 function move(e:PointerEvent<HTMLDivElement>){
   if(e.pointerId!==finger.current)return
   const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
   const len=Math.hypot(x,y),scale=Math.min(1,r.width*.32/(len||1))
   knob.current!.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
   const radius=r.width*.32
   const analog=(v:number)=>Math.abs(v)<r.width*.066?0:v/Math.max(radius,len)
   axis.x=analog(x);axis.z=analog(y)
   const threshold=Math.max(r.width*.075,len*.38)
   for(const [k,d] of Object.entries({KeyW:-y,KeyS:y,KeyA:-x,KeyD:x})){
     if((d>threshold)===held.current.has(k))continue
     if(d>threshold)held.current.add(k);else held.current.delete(k)
     key(k,d>threshold)
   }
 }
 return <div className="stick" onPointerDown={e=>{
   if(finger.current!==-1)return
   finger.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e)
 }} onPointerMove={move} onLostPointerCapture={e=>{if(e.pointerId===finger.current)reset()}}>
 <span ref={knob}/></div>
}
function Jump({label}:{label:string}){
 const id=useRef(-1),time=useRef(0),timer=useRef(0)
 function release(){clearTimeout(timer.current);key('Space',false);id.current=-1}
 useEffect(()=>{window.addEventListener('blur',release);return ()=>{window.removeEventListener('blur',release);release()}},[])
 return <button className="lift" onPointerDown={e=>{
  if(id.current!==-1)return
  id.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
  time.current=performance.now();key('Space',true)
 }} onLostPointerCapture={e=>{
   if(id.current===e.pointerId)timer.current=window.setTimeout(release,Math.max(0,100-performance.now()+time.current))
 }}>{label}</button>
}
export function TouchControls(){
 const es=useLanguage()==='es',cinema=useGame(s=>!!s.cinematic),seat=useGame(s=>!!s.seat),pet=useGame(s=>!!s.pet)
 const drive=useGame(s=>s.driving),turbo=useGame(s=>s.turbo),fly=useGame(s=>s.flying),hero=useGame(s=>s.wearSuit)
 const wet=useGame(s=>s.playerPosition[1]<-1.6),outfit=useGame(s=>s.outfit),prompt=useGame(s=>s.prompt)
 if(cinema)return <button className="skip-touch" onClick={()=>useGame.getState().endCinematic()}>{es?'Saltar intro':'Skip intro'} ›</button>
 if(pet)return null
 const jump=hero?(fly?(es?'Aterrizar':'Land'):(es?'Volar':'Fly')):wet?(es?'Subir':'Rise'):(es?'Saltar':'Jump')
 return <div className="touch-deck">
 {!seat&&<Pad/>}
 <div className="touch-actions">
 {!seat&&<button className="pace" aria-pressed={!!turbo} onPointerDown={e=>{e.preventDefault();tap('KeyR')}} onClick={e=>{if(e.detail===0)tap('KeyR')}}>{turbo===2?'Mega':drive||hero?'Turbo':es?'Correr':'Run'}</button>}
 {!seat&&!drive&&outfit!=='Statue'&&!(wet&&outfit==='Skeleton')&&<Jump label={jump}/>}
 {(drive||seat||prompt&&!/^(LOCKED|WALK THROUGH)/.test(prompt))&&<button className="use" onClick={()=>tap('KeyE')}>{drive?(es?'Bajar':'Exit'):seat?(es?'Levantar':'Stand'):(es?'Interactuar':'Interact')}</button>}
 </div></div>
}

export function FullScreen(){
 const es=useLanguage()==='es'
 const doc=document as Document & {webkitFullscreenElement?:Element;webkitExitFullscreen?:()=>void}
 const root=doc.documentElement as HTMLElement & {webkitRequestFullscreen?:()=>void}
 const active=()=>Boolean(doc.fullscreenElement||doc.webkitFullscreenElement)
 const [full,setFull]=useState(active),[hint,setHint]=useState(false)
 useEffect(()=>{
   function update(){setFull(active());setHint(false)}
   doc.addEventListener('fullscreenchange',update)
   doc.addEventListener('webkitfullscreenchange',update)
   return ()=>{doc.removeEventListener('fullscreenchange',update);doc.removeEventListener('webkitfullscreenchange',update)}
 },[])
 useEffect(()=>{if(hint){const t=setTimeout(()=>setHint(false),4200);return ()=>clearTimeout(t)}},[hint])
 async function toggle(){
   try{
     if(active())await (doc.exitFullscreen||doc.webkitExitFullscreen)!.call(doc)
     else await (root.requestFullscreen||root.webkitRequestFullscreen)!.call(root)
   }catch{setHint(true)}
 }
 const title=full?(es?'Salir de pantalla completa':'Exit fullscreen'):(es?'Pantalla completa':'Fullscreen')
 return <><button className="expand-view" aria-label={title} title={title} onClick={toggle}>
 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
 <path d={full?'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6'}/></svg>
 </button>{hint&&<span className="expand-hint" role="status">{es?'Este navegador no permite la pantalla completa aquí.':'Fullscreen is unavailable in this browser here.'}</span>}</>
}
