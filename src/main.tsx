import {createRoot} from "react-dom/client"
import {lazy,Suspense,Component,type ReactNode} from "react"
import {QuickCV} from "./CV"
import {tr} from "./Language"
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
const direct=new URLSearchParams(location.search).has('cv')
const root=createRoot(document.getElementById("root")!)
root.render(cvOnlyDevice()||direct?<QuickCV mobile/>:<Recovery><Suspense fallback={<div className="rc-start"><h1>Felipe’s Archipelago</h1><p>Felipe Mérida Palacios</p><a className="cv-safe" href="?cv=1">{tr("VIEW QUICK CV")}</a></div>}><Game/></Suspense></Recovery>)
