import {storage,bounded,useSessionOnly} from './storage'
import {useEffect,useRef,useState} from 'react'
import {useLanguage,tr} from './Language'
import {useGame,type Zone,readZones,writable,changedElsewhere,SAVE_KEY,SEEN_KEY} from './store'
import './journey.css'

const stops:Partial<Record<Zone,[string,string[],string,string]>>={
 university:['SKILL: ',['PROGRAMMING','WEB','DATA'],'Gradúate en la universidad','Graduate at the university'],
 'developer-city':['CAREER: ',['CTI','SPAI innova','innovAhead','Altia','Balidea'],'Sube al avión hacia Bristol','Board the plane to Bristol'],
 bristol:['BRISTOL: ',['Arrival','Telephone box','Intensive English','International Mode'],'Recoge el certificado B2','Claim your B2 certificate'],
 academy:['TEACHING: ',['Classroom','Cyber Mentor','DAW Tutor'],'Completa el modo docente','Complete Teacher Mode']
}
export function Checklist({zone}:{zone:Zone}){
 const es=useLanguage()==='es',earned=useGame(s=>s.unlocked)
 const row=stops[zone]
 if(!row)return <span>{tr(earned.includes('FIRST SPARK')?'Gate unlocked · follow the road':'Generator is west of the road')}</span>
 const [prefix,names,finish,en]=row
 if(names.every(n=>earned.includes(prefix+n)))return <span>{zone==='academy'&&earned.includes('TEACHER MODE')?(es?'¡Historia completada!':'Story complete!'):zone==='university'&&earned.includes('HELLO, ENGINEER')||zone==='bristol'&&earned.includes('ENGLISH MODE ACTIVATED')?(es?'Cruza el portal':'Walk through the portal'):es?finish:en}</span>
 return <div className="route-list">{names.map(n=>{
 const done=earned.includes(prefix+n)
 return <span key={n} className={done?'resolved':''}>{done?'✓':'○'} {tr(n)}</span>
 })}</div>
}
export function Kind({name,wet}:{name:string,wet:boolean}){
 const es=useLanguage()==='es'
 if(/MUSTANG|SIT DOWN|STAND UP|FLY BACK/.test(name))return null
 const main=/^(WALK THROUGH|RESTORE POWER|REPLAY · RESTORE|EXPLORE |START · |TELEPHONE BOX|GRADUATE|CLAIM ENGLISH|COMPLETE TEACHER|LOCKED|TRAVEL TO BRISTOL)|OPEN TERMINAL/.test(name)
 const i=wet||/^(SUN|MOON|KRYPTON) ·/.test(name)?2:main?0:1
 return <small className={'kind k'+i}>{(es?['Principal','Opcional','Secreto']:['Story','Optional','Secret'])[i]}</small>
}
export function Pause(){
 const ref=useRef<HTMLDialogElement>(null),[help,show]=useState(false),es=useLanguage()==='es'
 useEffect(()=>{const el=ref.current!;el.showModal();return()=>el.close()},[])
 function back(){if(help)show(false);else useGame.setState({pause:false})}
 return <dialog ref={ref} className="break-menu" aria-labelledby="break-title" onCancel={e=>{e.preventDefault();back()}}
 onClick={e=>{if(e.target===ref.current)back()}}>
 <section><small>Felipe’s Archipelago</small><h2 id="break-title">{help?(es?'Controles':'Controls'):(es?'Pausa':'Paused')}</h2>
 {help&&document.documentElement.classList.contains('touch-play')?<><p>{es?'Arrastra el mando izquierdo para caminar o conducir. Arrastra la escena para mirar y pellizca para ajustar el zoom.':'Drag the left stick to walk or drive. Drag the scene to look around and pinch to zoom.'}</p>
 <p>{es?'Pulsa Interactuar para usar objetos o hablar. Alterna la velocidad con Correr o Turbo. Mantén Subir para nadar o pulsa Volar para alternar el vuelo.':'Tap Interact to use objects or talk. Run or Turbo cycles speed. Hold Rise to swim up or tap Fly to toggle flight.'}</p><button onClick={back}>{es?'Volver':'Back'}</button></>:help?<><p>WASD · {es?'Moverse o conducir':'Move or drive'}</p><p>E · {es?'Interactuar o bajar':'Interact or exit'}</p>
 <p>R · {es?'Correr, megaturbo y normal. El traje normal a pie solo permite correr.':'Run, mega boost, normal. On foot the normal outfit only supports running.'}</p>
 <p>{es?'Espacio · Saltar, subir al nadar o alternar vuelo con el héroe. La estatua no salta.':'Space · Jump, surface when swimming or toggle hero flight. Statues cannot jump.'}</p>
 <p>{es?'Arrastra para girar la cámara. Usa la rueda para acercarla.':'Drag to rotate. Scroll to zoom.'}</p>
 <p>M · {es?'Mapa':'Map'}　 K · {es?'Habilidades':'Skills'}</p><button onClick={back}>{es?'Volver':'Back'}</button></>:<>
 <button autoFocus onClick={back}>{es?'Continuar':'Resume'}</button>
 <button onClick={()=>show(true)}>{es?'Controles':'Controls'}</button>
 <button onClick={()=>useGame.setState({pause:false,mapOpen:true})}>{es?'Mapa':'Map'}</button>
 <button onClick={()=>useGame.setState({pause:false,settings:true})}>{tr('Settings')}</button>
 {document.documentElement.classList.contains('touch-play')&&<button onClick={()=>location.assign('./')}>{es?'Volver al CV':'Back to CV'}</button>}
 <button onClick={()=>location.reload()}>{es?'Volver a la portada':'Return to title'}</button></>}
 </section></dialog>
}

export const clockKey='archipelago-active-ms'
export function elapsed(){
 return bounded(clockKey,0,Number.MAX_SAFE_INTEGER)
}
export function visits(zone:Zone){
 try{
 const visited=new Set<Zone>([...readZones(SEEN_KEY),...readZones('archipelago-visited'),zone])
 if(writable())storage.setItem('archipelago-visited',JSON.stringify([...visited]))
 return visited.size
 }catch{return 1}
}
export function Signals(){
 const limited=useSessionOnly()
 const [temporary,warn]=useState(()=>!writable())
 const [stale,staleTab]=useState(changedElsewhere)
 useEffect(()=>{
  const check=()=>{if(changedElsewhere())staleTab(true)}
  check()
  window.addEventListener('storage',check)
  window.addEventListener('pageshow',check)
  window.addEventListener('progress-temporary',check)
  return ()=>{window.removeEventListener('storage',check);window.removeEventListener('pageshow',check);window.removeEventListener('progress-temporary',check)}
 },[])
 useEffect(()=>{const notify=()=>warn(true);window.addEventListener('progress-temporary',notify);return()=>window.removeEventListener('progress-temporary',notify)},[])
 const [save,set]=useState(0),[effect,flash]=useState({key:0,name:''})
 const es=useLanguage()==='es'
 useEffect(()=>{
 let last=performance.now(),time=elapsed(),stored=time,timer=0
 visits(useGame.getState().zone)
 const tick=()=>{
 const g=useGame.getState(),now=performance.now()
 if(!document.hidden&&!g.awardDetail&&!g.pause&&!g.settings&&!g.mapOpen&&!g.quickCv&&!g.skillsOpen&&!g.ending&&!g.cinematic)time+=Math.min(1200,now-last)
 last=now
 }
 const write=()=>{try{if(time!==stored&&writable()&&storage.getItem(SAVE_KEY)){storage.setItem(clockKey,String(Math.floor(time)));stored=time}}catch{}}
 const id=setInterval(()=>{tick();if(time-stored>=5000)write()},500)
 const off=useGame.subscribe((g,p)=>{
 if(g.zone!==p.zone)visits(g.zone)
 if(g.ending!==p.ending||g.zone!==p.zone)write()
 if(g.zone!==p.zone||g.outfit!==p.outfit)flash(s=>({key:s.key+1,name:g.zone!==p.zone?'travel':'dress'}))
 })
 const saved=()=>{set(n=>n+1);clearTimeout(timer);timer=window.setTimeout(()=>set(0),1450)}
 window.addEventListener('progress-saved',saved)
 window.addEventListener('pagehide',write)
 document.addEventListener('visibilitychange',write)
 return()=>{off();clearInterval(id);clearTimeout(timer);window.removeEventListener('progress-saved',saved);window.removeEventListener('pagehide',write);document.removeEventListener('visibilitychange',write)}
 },[])
 return <>{stale?<div className="saved-rc session-only" role="status">{es?'Otra pestaña cambió la partida. Guardado detenido.':'Another tab changed the save. Saving paused.'} <button onClick={()=>location.reload()}>{es?'Recargar partida':'Reload game'}</button></div>:(limited||temporary)?<div className="saved-rc session-only" role="status">{es?'No se puede guardar el progreso. Puedes seguir jugando durante esta sesión.':'Progress cannot be saved. You can keep playing in this session.'}</div>:save>0&&<div className="saved-rc" role="status">✓ {es?'Guardado':'Saved'}</div>}
 {effect.key>0&&<div key={effect.key} className={'veil '+effect.name} onAnimationEnd={()=>flash({key:0,name:''})}/>}</>
}

// Keep the lightweight panel visible for its exit animation, never the canvas.
export function FadePanel({show,children}:{show:boolean,children:React.ReactNode}){
 const [leaving,leave]=useState(false)
 const wasOpen=useRef(false)
 useEffect(()=>{
   const exit=wasOpen.current&&!show&&!matchMedia('(prefers-reduced-motion: reduce)').matches
   wasOpen.current=show
   leave(exit)
   if(exit){const id=setTimeout(()=>leave(false),145);return()=>clearTimeout(id)}
 },[show])
 if(!show&&!leaving&&!wasOpen.current)return null
 return <div className={show?'panel-live':'panel-exit'} inert={!show} aria-hidden={!show}>{children}</div>
}
