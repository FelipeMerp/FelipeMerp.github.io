import {createRoot} from "react-dom/client"
import {useState,useEffect,useRef,lazy,Suspense,Component,type ReactNode} from "react"
import {QuickCV} from "./CV"
import './touch.css'
import {useLanguage,tr} from "./Language"
import "./styles.css"
function cvOnlyDevice(){
  const ua=navigator.userAgent
  // iPadOS with desktop browsing reports a Mac user agent.
  const ipad=/Macintosh|MacIntel/i.test(ua+" "+navigator.platform)&&navigator.maxTouchPoints>1
  const handheld=/iPhone|iPad|iPod|Android|Tablet|Kindle|Silk\/|Mobile|PlayBook/i.test(ua)
  return ipad||handheld||matchMedia("(pointer: coarse)").matches||
    matchMedia("(max-width: 640px)").matches||
    (navigator.maxTouchPoints>1&&matchMedia("(hover: none)").matches)
}

class Recovery extends Component<{children:ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<QuickCV mobile/>:this.props.children}
}
const Game=lazy(()=>import('./App'))
const mobile=cvOnlyDevice()
const play=mobile&&new URLSearchParams(location.search).has('play')
if(play)document.documentElement.classList.add('touch-play')
function MobileGame(){
 const es=useLanguage()==='es',notice=useRef<HTMLDialogElement>(null)
 const [mounted,mount]=useState(false),[vertical,rotate]=useState(true)
 useEffect(()=>{
  const media=matchMedia('(orientation: portrait)')
  const change=()=>{rotate(media.matches);if(!media.matches)mount(true)}
  change();media.addEventListener('change',change)
  return ()=>media.removeEventListener('change',change)
 },[])
 useEffect(()=>{
  const el=notice.current!
  if(vertical)el.showModal();else el.close()
 },[vertical])
 return <>{mounted&&<Game touch portrait={vertical}/>}
 <dialog ref={notice} className="rotate-device" onCancel={e=>e.preventDefault()}>
 <div><span aria-hidden="true">↻</span><h2>{es?'Gira tu dispositivo':'Rotate your device'}</h2>
 <p>{es?'Para jugar, coloca la pantalla en horizontal.':'Turn your screen to landscape to play.'}</p>
 <a href="./">{es?'Volver al CV':'Back to CV'}</a></div></dialog></>
}
const direct=new URLSearchParams(location.search).has('cv')
const root=createRoot(document.getElementById("root")!)
if(window.self===window.top)root.render(!play&&(mobile||direct)?<QuickCV mobile playable={mobile}/>:<Recovery><Suspense fallback={<div className="rc-start"><h1>Felipe’s Archipelago</h1><p>Felipe Mérida Palacios</p><a className="cv-safe" href="?cv=1">{tr("VIEW QUICK CV")}</a></div>}>{play?<MobileGame/>:<Game/>}</Suspense></Recovery>)

else root.render(<a href="/" target="_blank" rel="noopener noreferrer">Abrir en otra pestaña / Open in new tab</a>)
