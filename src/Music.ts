import {useGame,type Outfit} from './store'
const tracks:Record<Outfit,[string,number]>={
 Normal:['normal',-27.7],Hero:['superheroe',-14.7],Pirate:['pirata',-14.6],
 Skeleton:['esqueleto',-6.9],Alien:['alien',-11.3],Statue:['estatua',-17.7]
}
export const level=(key:string,initial:number)=>Math.min(1,Math.max(0,Number(localStorage.getItem('felipe-'+key)??initial)/100||0))
const bus=()=>localStorage.getItem('felipe-sound')==='off'?0:level('master',70)
export const effects=()=>bus()*level('effects',100)*.055/.7
export function desktopMusic(){
 const players=new Map<Outfit,{audio:HTMLAudioElement,weight:number}>()
 let current:Outfit|undefined,frame=0,last=0
 function volume(){
  const gain=bus()*level('music',100)
  players.forEach(({audio,weight},id)=>audio.volume=weight*gain*10**(((id==='Normal'?-35:-24)-tracks[id][1])/20))
 }
 function tick(t:number){
  const step=Math.min(1,(t-last)/850);last=t
  let pending=false
  players.forEach((v,id)=>{
    v.weight=Math.max(0,Math.min(1,v.weight+(id===current?step:-step)))
    if(!v.weight&&id!==current){v.audio.pause();players.delete(id)}
    else if(v.weight!==1||id!==current)pending=true
  })
  volume()
  frame=pending?requestAnimationFrame(tick):0
 }
 function play(){
  if(!current||document.hidden||useGame.getState().pause)return
  const p=players.get(current)
  if(p?.audio.paused)p.audio.play().catch(()=>{})
 }
 let selected:Outfit|undefined
 function switchTrack(next:Outfit|undefined){
  // A short-lived theme belongs to exactly one outfit selection.
  if(current==='Hero'||current==='Alien'){
   const old=players.get(current)
   if(old){old.audio.onended=null;old.audio.pause();players.delete(current)}
  }
  if(current===next)return
  current=next
  if(next&&!players.has(next)){
   const audio=new Audio('/music/'+tracks[next][0]+'.mp3')
   audio.loop=next!=='Hero'&&next!=='Alien'
   if(!audio.loop)audio.onended=()=>{
    if(selected===next&&players.get(next)?.audio===audio)switchTrack('Normal')
   }
   audio.volume=0;players.set(next,{audio,weight:0})
  }
  play()
  if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function sync(){
  const g=useGame.getState(),next=g.started?g.outfit:undefined
  if(selected===next)return
  selected=next
  switchTrack(next)
 }
 function visible(){if(document.hidden||useGame.getState().pause)players.forEach(v=>v.audio.pause());else play()}
 const off=useGame.subscribe((g,p)=>{sync();if(g.pause!==p.pause)visible()})
 addEventListener('felipe-audio-change',volume);addEventListener('pointerdown',play);addEventListener('keydown',play)
 document.addEventListener('visibilitychange',visible);sync()
 return ()=>{off();cancelAnimationFrame(frame);players.forEach(v=>{v.audio.onended=null;v.audio.pause()})
 removeEventListener('felipe-audio-change',volume);removeEventListener('pointerdown',play);removeEventListener('keydown',play)
 document.removeEventListener('visibilitychange',visible)}
}
