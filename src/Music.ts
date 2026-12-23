import {useGame,type Outfit} from "./store"

// Measured integrated loudness in LUFS. Keep the original media unchanged.
const tracks:Record<Outfit,[string,number]>={
  Normal:["normal",-27.7],
  Hero:["heroe",-15.3],
  Pirate:["pirata",-14.6],
  Skeleton:["esqueleto",-6.9],
  Alien:["alien",-11.3],
  Statue:["estatua",-17.7],
}

export function desktopMusic(){
  let audio:HTMLAudioElement|undefined
  let current:Outfit|undefined
  let master=Number(localStorage.getItem("felipe-master")??70)
  let blocked=false
  function volume(){
    if(!audio||!current)return
    const target=current==="Normal"?-35:-24
    const level=Number.isFinite(master)?Math.min(100,Math.max(0,master)):70
    audio.volume=localStorage.getItem("felipe-sound")==="off"?0:level/100*10**((target-tracks[current][1])/20)
  }
  function play(){
    blocked=false
    const requested=current
    audio?.play().catch(error=>{
      if(current===requested&&error.name==="NotAllowedError")blocked=true
    })
  }
  function retry(){if(blocked&&current)play()}
  function stop(){
    current=undefined
    blocked=false
    if(!audio)return
    audio.pause()
    audio.removeAttribute("src")
    audio.load()
    audio=undefined
  }
  function sync(){
    const {started,outfit}=useGame.getState()
    if(!started){if(audio)stop();return}
    if(current===outfit)return
    // Reuse a single player, including after automatic outfit unlocks.
    audio??=new Audio()
    audio.pause()
    current=outfit
    audio.loop=true
    volume()
    audio.src="/music/"+tracks[outfit][0]+".mp3"
    play()
  }
  function change(e:Event){master=(e as CustomEvent<number>).detail;volume()}
  // Zustand notifications run inside the user's original Explore click.
  const unsubscribe=useGame.subscribe(sync)
  window.addEventListener("felipe-audio-change",change)
  window.addEventListener("pointerdown",retry)
  window.addEventListener("keydown",retry)
  sync()
  return ()=>{
    unsubscribe()
    window.removeEventListener("felipe-audio-change",change)
    window.removeEventListener("pointerdown",retry)
    window.removeEventListener("keydown",retry)
    stop()
  }
}
