import {cinematicInput} from './cinematicInput'
import {configureTextBuilder} from "troika-three-text"
// The default typesetter dynamically imports blob scripts, prohibited by CSP.
configureTextBuilder({useWorker:false})
import {storage,bounded} from './storage'
import {Outfits,hints} from "./Outfits"
import {Competence} from "./Competence"
import {Checklist,Pause,Signals,FadePanel} from "./Journey"
import {mastery,required,UnlockedDetail} from "./Awards"
import {Awards} from "./Awards"
import {tr,useLanguage} from "./Language"
import {Language} from "./Language"
const models=[
 ["Free Rigged Sans UnderTale & Deltarune","https://sketchfab.com/3d-models/free-rigged-sans-undertale-deltarune-67420b2bdd634c25b1bbfec2fcf049b7","JackTheOhio"],
 ["Sbfbbr - Krusty Krab","https://sketchfab.com/3d-models/sbfbbr-krusty-krab-3d5afebed0054a8aaa8a60200d44d1d1","SMF Features Developed From Cheryl Hill"],
 ["Chum Bucket","https://sketchfab.com/3d-models/chum-bucket-1ce916879fc44f8d8cd6b07aaaf0724b","Hacuub"],
 ["Statue of the Muse Thalia","https://sketchfab.com/3d-models/statue-of-the-muse-thalia-ad93cfbdac2e4b83b860c065aecc2606","Samuel F. Angrick-Johanns (Oneironauticus)"],
 ["The Undertaker - Creature Model","https://sketchfab.com/3d-models/the-undertaker-creature-model-ec54b32c227e431d82d27310ed562411","RainOnTheMoon"],
 ["Trident","https://sketchfab.com/3d-models/trident-603aa96860c148ba996f3937cd7463ec","Akshat"],
 ["Spongebob Boatmobile | #SketchfabWeeklyChallenge","https://sketchfab.com/3d-models/spongebob-boatmobile-sketchfabweeklychallenge-abdca2ced413486b9c943111621d6f39","TheoClarke"],
 ["Crashed UFO","https://sketchfab.com/3d-models/crashed-ufo-091359b05ab4450a8d2de9744d5af00f","horizon man"],
 ["{Minecraft} Fallen Dead Skeleton","https://sketchfab.com/3d-models/minecraft-fallen-dead-skeleton-c4104742c04441be92404cd396261fa4","ContinuedOak"],["Stylized Tree","https://sketchfab.com/3d-models/stylized-tree-6d1aeea748f147789004bc03e1930d32","yonimantz"],["Fortnite plane","https://sketchfab.com/3d-models/fortnite-plane-cc1274df0f0845df8da7af3fe3053f57","pafart_"],["London Phone Booth","https://sketchfab.com/3d-models/london-phone-booth-b9033372814b421a8fb225990c8f2226","stovepipe"],["Streetlamp","https://sketchfab.com/3d-models/streetlamp-d8abc7a6610d4044b9a0447e947b8df5","Austin Beaver"],["Laboon","https://sketchfab.com/3d-models/laboon-3b2a15e8b2554944a503012059e36694","Cyrone™"],["Rigged Car Mustang 1965 With Engine 3d model","https://sketchfab.com/3d-models/rigged-car-mustang-1965-with-engine-3d-model-c2d4f0a6170d43f4a5a8303373ebb81a","Godspeed"],["Earth 3d model","https://sketchfab.com/3d-models/earth-3d-model-172364f04c2a439c8c3c85e85575c97b","Aditya Voxel"]]
import { Challenges } from "./ChallengePanel";
import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import {nextSpeed,sceneReady,needsAir,hasOutfit,walksUnderwater,type Outfit} from "./store"
import { Canvas,useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { KeyboardControls } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { World } from "./World";
import { useGame } from "./store";
import "./styles.css";
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },

  { name: "jump", keys: ["Space"] },
];
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null };
  static getDerivedStateFromError(e: Error) {
    return { error: e.message };
  }
  render() {
    return this.state.error ? (
      <div className="fatal rc-fatal">
        <div className="eyebrow">{tr("SAFE MODE · CV STILL AVAILABLE")}</div>
        <h1>{tr("Felipe's")}<span>{tr(" Archipelago")}</span>
        </h1>
        <b>{tr("The 3D experience couldn't start.")}</b>
        <p>{tr("Your professional profile is still available. You can retry the renderer or reload the portfolio.")}</p>
        <a href="?cv=1" className="cv-safe">{tr("VIEW QUICK CV")}</a>
        <button onClick={() => location.reload()}>{tr("RETRY 3D WORLD")}</button>
        
      </div>
    ) : (
      this.props.children
    );
  }
}
const branches: [string, string[]][] = [
  [
    "SOFTWARE",
    ["C# / .NET", "ASP.NET / MVC", "Java / Python", "REST / Microservices"],
  ],
  [
    "DATA",
    [
      "SQL Server / T-SQL",
      "Entity Framework / LINQ",
      "MySQL",
      "Data modelling",
    ],
  ],
  [
    "WEB",
    [
      "HTML / CSS",
      "JavaScript / AJAX",
      "Client-side Web",
      "Web Interface Design",
    ],
  ],
  [
    "TEACHING",
    [
      "Programming / Databases",
      "Systems / Markup",
      "Tutoring / Assessment",
      "Cybersecurity / Digitalization",
    ],
  ],
];
import {useProgress} from '@react-three/drei'
function Intro({ready}:{ready:number}){
 const english=useLanguage()==='en'
 const start=useGame(s=>s.start),toggleCv=useGame(s=>s.toggleCv)
  return (
    <div className="intro rc-intro">
      <div className="scanlines" />
      <div className="boot-card boot-animate"><Language/>
        <div className="boot-line">{tr("INTERACTIVE PORTFOLIO")}</div>
        <h1>{tr("Felipe's")}<span>{tr(" Archipelago")}</span>
        </h1>
        <p className="tagline">{tr("BUILD. LEARN. TEACH.")}</p>
        <div
          className="boot-progress" role="progressbar" aria-valuenow={ready} aria-valuemin={0} aria-valuemax={100}
          aria-label={tr(`Preparing portfolio ${ready}%`)}
        >
          <i style={{ width: `${ready}%` }} />
          <span>
            {tr(ready < 100 ? "PREPARING EXPERIENCE" : "WORLD READY")} · {tr(ready)}%
          </span>
        </div>
        <div className="intro-copy rc-copy">
          <b>{tr("Felipe Mérida Palacios")}</b>
          <h2>{tr("Software Developer → Computer Science Teacher")}</h2>
          <p>{tr("From electricity to software. From software to teaching.")}</p>
          <p>{tr("Explore a five-chapter 3D career journey, or open the recruiter-friendly CV immediately.")}</p>
        </div>
        <div className="intro-actions">
          <button disabled={ready < 100} onClick={start}>{touchMode()?(english?"Play":"Jugar"):tr("EXPLORE 3D WORLD ")}<b>↵</b>
          </button>
          <button className="secondary" onClick={toggleCv}>{tr("VIEW QUICK CV")}</button>
        </div>
        <small>{touchMode()?(english?"Left thumb to move · Drag to look · Pinch to zoom":"Pulgar izquierdo para moverte · Arrastra para mirar · Pellizca para zoom"):english?"WASD MOVE · R TOGGLE RUN · E INTERACT":"WASD MOVERSE · R ACTIVAR/DESACTIVAR CARRERA · E INTERACTUAR"}</small>
      </div>
    </div>
  );
}
import {QuickCV} from "./CV"
function Skills() {
  const es=useLanguage()==="es";
  const [info,detail]=useState("")
  const [list,setList]=useState(0)
  const close = useGame((s) => s.toggleSkills),
    unlocked = useGame((s) => s.unlocked);
  return (
    <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <section className="panel skill-panel" role="dialog" aria-modal="true">
        <button className="close" aria-label={tr("Close")} onClick={close}>
          ×
        </button>
        <div className="eyebrow">{tr("INTERACTIVE SKILL TREE")}</div>
        <Progress total={branches.flatMap(b=>b[1]).length} skills={branches.reduce((n,[name,items])=>n+items.filter((x,i)=>i<2||(name==="SOFTWARE"?unlocked.includes(x):unlocked.some(a=>a.includes(name)))).length,0)}/>
        <div className="skill-tabs"><button aria-pressed={!list} onClick={()=>setList(0)}>{tr("SKILLS")}</button><button aria-pressed={list===1} onClick={()=>setList(1)}>{tr("ACHIEVEMENTS")} · {unlocked.length}</button><button aria-pressed={list===2} onClick={()=>setList(2)}>{es?"TRAJES":"OUTFITS"}</button></div>
        {list===2?<Outfits/>:list?<Awards earned={unlocked}/>:<>
        <h2>{tr("Felipe's Skill Matrix")}</h2>
        <div className="skill-tree">
          {branches.map(([name, items]) => (
            <div className="branch" key={name as string}>
              <h3>{tr(name)}</h3>
              {(items as string[]).map((x, i) => {
                const active=i<2||(name==="SOFTWARE"?unlocked.includes(x):unlocked.some(a=>a.includes(name)))
                return (
                <button type="button" onClick={()=>detail(x)} aria-haspopup="dialog"
                  className={
                    "node " +
                    (active
                      ? "active"
                      : "")
                  }
                  key={x}
                >
                  <span>{active ? "◆" : "◇"}</span>
                  {tr(x)}
                </button>
              )})}
            </div>
          ))}
        </div>
        <p className="lead">{tr("Career milestones progressively synchronize the matrix.")}</p></>}
      {info&&<Competence name={info} close={()=>detail("")}/>}
      </section>
    </div>
  );
}
function MapPanel() {
  useLanguage();
  const close = useGame((s) => s.toggleMap),
    zone = useGame((s) => s.zone),
    on = useGame((s) => s.powerOn),
    unlocked = useGame((s) => s.unlocked),
    career = useGame((s) => s.careerStep),
    bristol = useGame((s) => s.bristolStep),
    travel = useGame((s) => s.travelTo);
  const dev = unlocked.includes("HELLO, ENGINEER"),
    uk = career >= 5,
    academy = unlocked.includes("ENGLISH MODE ACTIVATED");
  const items: any[] = [
    ["beginning", "⚡", "THE BEGINNING", "2017 · Electrical systems", true],
    ["university", "🎓", "UNIVERSITY", "2017–2021 · Computer Engineering", on],
    [
      "developer-city",
      "💻",
      "DEVELOPER CITY",
      "2021–2025 · Software Engineering",
      dev,
    ],
    ["bristol", "🇬🇧", "BRISTOL", "2023 · International experience", uk],
    [
      "academy",
      "👨‍🏫",
      "THE ACADEMY",
      "2024–Today · Developer → Teacher",
      academy,
    ],
  ];
  return (
    <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <section className="panel map-panel">
        <button className="close" aria-label={tr("Close")} onClick={close}>
          ×
        </button>
        <div className="eyebrow">{tr("WORLD MAP / v1.0.1 · FAST TRAVEL")}</div>
        <h2>{tr("Career Island")}</h2>
        <div className="timeline-map">
          {items.map(([z, icon, title, sub, ok], i) => (
            <div
              className={
                "timeline-stop " +
                (z === zone ? "current " : "") +
                (ok ? "" : "locked")
              }
              key={z}
            >
              <button
                disabled={!ok}
                onClick={() => {
                  if (z !== zone && ok) {
                    close();
                    travel(z, title, "Fast travel");
                  }
                }}
              >
                <span className="map-icon">{tr(icon)}</span>
                <span>
                  <b>{tr(title)}</b>
                  <small>{tr(sub)}</small>
                </span>
                <em>
                  {tr(z === zone ? "YOU ARE HERE" : ok ? "TRAVEL" : "LOCKED")}
                </em>
              </button>
              {i < items.length - 1 && <i />}
            </div>
          ))}
        </div>
        <p className="map-foot">{tr("Progress · ")}{tr(unlocked.length)}{tr(" achievements · Career step ")}{tr(career)}{tr("/5 · Bristol ")}{tr(bristol)}/4
        </p>
      </section>
    </div>
  );
}
function HUD() {
  useLanguage();
  const driving=useGame(s=>s.driving)
  const submerged=useGame(s=>s.playerPosition[1]<-1.6)
  const turbo=useGame(s=>s.turbo),es=useLanguage()==='es'
  const scenic = useGame((s) => !!s.seat || s.playerPosition[1] > 20);
  const stone=useGame(s=>s.outfit==="Statue"),walker=useGame(s=>walksUnderwater(s.outfit))
  const flight = useGame((s) => s.wearSuit && s.unlocked.includes("BRISTOL: Telephone box"));
  const outfit=useGame(g=>g.outfit)
  const next=nextSpeed({outfit,driving,turbo})
  const celebrating=useGame(s=>!!s.burst)
  const speedLabel=next===0?(es?'Velocidad normal':'Normal speed'):next===2?'Megaturbo':(driving||flight?'Turbo':es?'Correr':'Run')
  const cv = useGame((s) => s.toggleCv),
    map = useGame((s) => s.toggleMap),
    skills = useGame((s) => s.toggleSkills),
    dialogue = useGame((s) => s.dialogue),
    setDialogue = useGame((s) => s.setDialogue),

    on = useGame((s) => s.powerOn),
    zone = useGame((s) => s.zone),
    cinematic = useGame((s) => s.cinematic);
  const [left, setLeft] = useState(5),
    [active, setActive] = useState(true);
  useEffect(() => {
    let t: number;
    const wake = () => {
      setActive(true);
      clearTimeout(t);
      t = window.setTimeout(() => setActive(false), 6500);
    };
    ["keydown", "pointermove", "wheel"].forEach((x) =>
      addEventListener(x, wake),
    );
    wake();
    return () => {
      clearTimeout(t);
      ["keydown", "pointermove", "wheel"].forEach((x) =>
        removeEventListener(x, wake),
      );
    };
  }, []);
  useEffect(() => {
    const clear=(e:PointerEvent)=>{
      if(dialogue&&e.target instanceof Element&&!e.target.closest(".dialogue"))setDialogue(null)
    }
    window.addEventListener("pointerdown",clear,true)
    const f = (e: KeyboardEvent) => {
      const g=useGame.getState()
      if(g.awardDetail||g.pause||g.settings||g.ending||g.quickCv||e.repeat)return
      if(e.code==='KeyR'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.defaultPrevented&&
         !g.challenge&&!g.pet&&!g.seat&&!g.cinematic&&!g.skillsOpen&&!g.mapOpen&&
         !(e.target as HTMLElement)?.closest?.("select,textarea,input,dialog,[contenteditable=true]")){
        e.preventDefault()
        useGame.setState({turbo:nextSpeed(g)})
        return
      }
      if(e.code==='Escape'&&!g.challenge&&!document.querySelector('dialog[open]')){
        e.preventDefault()
        if(g.skillsOpen)skills()
        else if(g.mapOpen)map()
        else if(g.dialogue)setDialogue(null)
        else if(!g.cinematic&&!g.burst)useGame.setState({pause:true})
        return
      }
      if (cinematic || useGame.getState().challenge || document.querySelector("dialog[open]")) return;
      if (e.code === "KeyM") map();
      if (e.code === "KeyK") skills();
    };
    addEventListener("keydown", f);
    return () => {removeEventListener("keydown", f);window.removeEventListener("pointerdown",clear,true)};
  }, [map, skills, dialogue, setDialogue, cinematic]);
  useEffect(() => {
    if (!dialogue) return;
    setLeft(5);
    let last=performance.now(),remaining=5
    const ticker=window.setInterval(()=>{
      const now=performance.now(),g=useGame.getState()
      if(!document.hidden&&!g.pause&&!g.settings&&!g.mapOpen&&!g.quickCv&&!g.skillsOpen&&!g.challenge)remaining-=(now-last)/1000
      last=now;setLeft(Math.max(0,remaining))
      if(remaining<=0)setDialogue(null)
    },100)
    return ()=>clearInterval(ticker)
  }, [dialogue, setDialogue]);
  const awards = useGame((s) => s.unlocked);
  const progress = (prefix: string) =>
    awards.filter((a) => a.startsWith(prefix)).length;
  const quest =
    zone === "academy"
      ? awards.includes("TEACHER MODE")
        ? "Teacher Mode complete"
        : `Teaching · ${progress("TEACHING: ")}/3`
      : zone === "bristol"
        ? awards.includes("ENGLISH MODE ACTIVATED")
          ? "Enter The Academy"
          : `Bristol · ${progress("BRISTOL: ")}/4`
        : zone === "developer-city"
          ? `Offices · ${progress("CAREER: ")}/5`
          : zone === "university"
            ? awards.includes("HELLO, ENGINEER")
              ? "Enter Developer City"
              : `Skill terminals · ${progress("SKILL: ")}/3`
            : on
              ? "Enter the University gate"
              : "Restore power to Career Island";
  return (
    <>
      <header className={"hud " + (!active ? "hud-idle" : "")}>
        <div className="brand">{tr("Felipe's")}<span>{tr(" Archipelago")}</span>
          <small>{tr("v1.0.1")}</small>
        </div>
        <div className="hud-actions">
          {touchMode()&&<FullScreen/>}
          <button onClick={()=>useGame.setState({pause:true})} disabled={!!cinematic||celebrating} aria-label={es?"Pausa":"Pause"}><span className="pause-symbol" aria-hidden="true"/>{!touchMode()&&" Esc"}</button>
          <button onClick={map}>{touchMode()?(es?"Mapa":"Map"):tr("MAP [M]")}</button>
          <button onClick={skills}>{touchMode()?(es?"Habilidades":"Skills"):tr("SKILLS [K]")}</button>
          <button onClick={cv}>{tr("QUICK CV")}</button>
        </div>
      </header>
      <div
        style={scenic || submerged ? { display: "none" } : undefined}
        className={"mission " + (!active ? "hud-idle" : "")}
      >
        <small>{tr(submerged?"OCEAN SURVEY":"CURRENT QUEST")} · {tr(zone.toUpperCase())}</small>
        <b>{tr(submerged?"Explore the reef":quest)}</b>
        <Checklist zone={zone}/>{turbo>0&&<b className="active-speed">{turbo===2?"MEGATURBO":driving||flight?"TURBO":es?"CORRIENDO":"RUNNING"}</b>}
      </div>
      <div className={"controls-hint "+(driving?"driving ":"") + (!active && !driving ? "controls-hidden" : "")}>
        {driving?<><kbd>{tr("W/S")}</kbd>{tr(" DRIVE / REVERSE ")}<kbd>{tr("A/D")}</kbd>{tr(" STEER ")}<kbd>{tr("R")}</kbd><strong className={turbo?"boost-on":""} aria-live="polite">→ {speedLabel}</strong><kbd>{tr("E")}</kbd>{tr(submerged?" EXIT BOATMOBILE":" EXIT MUSTANG")}</>:<>
        {!flight&&!stone&&!submerged&&<><kbd>{tr("SPACE")}</kbd>{tr(" JUMP ")}</>}
        <kbd>{tr("WASD")}</kbd>{tr(" MOVE ")}<kbd>{tr("R")}</kbd><strong className={turbo?"boost-on":""} aria-live="polite">→ {speedLabel}</strong>{tr(" ")}
        {submerged && !flight && !walker && <><kbd>{tr("SPACE")}</kbd>{tr(" SURFACE ")}</>}
        {flight && (
          <>
            <kbd>{tr("SPACE")}</kbd>{tr(" TOGGLE FLIGHT · AIM WITH CAMERA")}{tr(" ")}
          </>
        )}
        <kbd>{tr("DRAG")}</kbd>{tr(" CAMERA ")}<kbd>{tr("WHEEL")}</kbd>{tr(" ZOOM ")}<kbd>{tr("E")}</kbd>{tr(" INTERACT")}</>}
      </div>
      {dialogue && (
        <div className="dialogue" onClick={() => setDialogue(null)}>
          <div className="portrait">{tr("F")}</div>
          <div className="dialogue-body">
            <small>{tr(dialogue.speaker)}</small>
            {dialogue.lines.map((l, i) => (
              <p key={i}>{tr(l)}</p>
            ))}
            <div className="dialogue-timer">
              <i style={{ width: `${left * 20}%` }} />
              <span>{tr(Math.ceil(left))}{tr("s · CLICK TO CLOSE")}</span>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
function AwardNotice({blocked}:{blocked:boolean}){
 const es=useLanguage()==='es'
 const achievement=useGame(g=>g.achievement),queue=useGame(g=>g.pendingAwards)
 const awards=useGame(g=>g.unlocked),detail=useGame(g=>g.awardDetail)
 const cinema=useGame(g=>!!g.cinematic)
 const [hover,point]=useState(false),[focus,select]=useState(false)
 const wait=blocked||cinema
 useEffect(()=>{
   if(wait||!achievement){point(false);select(false)}
   if(wait)return
   if(!achievement){
     if(queue.length)useGame.setState({achievement:queue[0],pendingAwards:queue.slice(1)})
     return
   }
   if(!touchMode()&&(hover||focus))return
   const id=setTimeout(()=>useGame.setState({achievement:null}),4200)
   return ()=>clearTimeout(id)
 },[wait,achievement,queue,hover,focus])
 if(detail)return <UnlockedDetail id={detail} close={()=>useGame.setState({awardDetail:null})}/>
 if(wait)return null
 return <>
      {achievement && touchMode()&&<button className="dismiss-award" aria-label={es?'Cerrar logro':'Dismiss achievement'} onClick={()=>useGame.setState({achievement:null})}>×</button>}
      {achievement && (
        <button type="button" key={achievement} className="achievement achievement-v097" aria-haspopup="dialog"
          onPointerEnter={()=>point(true)} onPointerLeave={()=>point(false)}
          onFocus={()=>select(true)} onBlur={()=>select(false)}
          onClick={()=>useGame.setState({awardDetail:achievement,achievement:null})}>
          <span>🏆</span>
          <span className="award-text">
            <small>{tr("ACHIEVEMENT UNLOCKED")} <span className="score-rise" key={awards.length}>{awards.filter(a=>required.includes(a)||a===mastery).length}/{required.length+1}</span></small>
            <b>{tr(achievement)}</b>
            <i />
            <small>{es?'Ver descripción':'View details'} →</small>
          </span>
        </button>
      )}
 </>
}
function Soundscape() {
  const achievement = useGame((s) => s.achievement);
  const refs = useRef<{ ctx: AudioContext | null; nodes: AudioNode[] }>({
    ctx: null,
    nodes: [],
  });
  useEffect(() => {
    const playNote=(event:Event)=>{
      const {ctx,nodes}=refs.current
      if(!ctx||storage.getItem("felipe-sound")==="off")return
      const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
      osc.type="triangle";osc.frequency.value=[261.63,293.66,329.63,349.23,392][(event as CustomEvent).detail]
      gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.9,now+.025)
      gain.gain.exponentialRampToValueAtTime(.001,now+.47)
      osc.connect(gain);gain.connect(nodes[0]);osc.start();osc.stop(now+.5)
    }
    const setVolume=(e:Event)=>{const bus=refs.current.nodes[0] as GainNode|undefined;if(bus)bus.gain.value=effects()}
    addEventListener("felipe-audio-change",setVolume)
    addEventListener("reef-note",playNote)
    const start = () => {
      if (refs.current.ctx)
        return;
      const ctx = new AudioContext(),
        master = ctx.createGain();
      master.gain.value =
        effects();
      master.connect(ctx.destination);
      refs.current = { ctx, nodes: [master] };
    };
    addEventListener("pointerdown", start, { once: true });
    addEventListener("keydown", start, { once: true });
    return () => {
      removeEventListener("felipe-audio-change",setVolume);removeEventListener("reef-note",playNote);refs.current.ctx?.close();
      refs.current = { ctx: null, nodes: [] };
      removeEventListener("pointerdown", start);
      removeEventListener("keydown", start);
    };
  }, []);
  useEffect(() => {
    if (!achievement || !refs.current.ctx) return;
    const ctx = refs.current.ctx,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(440, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.connect(g);
    g.connect(refs.current.nodes[0]);
    o.start();
    o.stop(ctx.currentTime + 0.5);
  }, [achievement]);
  return null;
}
function SwimStatus(){
  useLanguage();
 const air=useGame(s=>s.air),edge=useGame(s=>s.edge)
 const driving=useGame(s=>s.driving)
 const swimming=useGame(s=>needsAir(s.outfit,s.driving)&&(s.playerPosition[1]<-2.25||s.air<100))
 return <div className="swimStatus">{edge&&<button type="button" onClick={()=>useGame.setState(s=>({home:s.home+1,edge:"",driving:false,prompt:null}))}>{tr(edge)}<br/><small>{tr(edge.startsWith("The Moon")?"Altitude limit · Descend to continue":"Island boundary · Turn back")}</small><br/>{tr("Return to island centre ↩")}</button>}{swimming&&<label>{tr("OXYGEN　")}<progress aria-label={tr("Oxygen")} max={100} value={air} style={{accentColor:air<25?"#ff8b67":"#6affde"}}/>{!touchMode()&&!driving&&tr("SPACE ↑")}</label>}</div>
}
function Settings() {
  useLanguage();
 const driving=useGame(s=>s.driving),drowned=useGame(s=>s.drowned)
 const [warning,warn]=useState(false)
 useEffect(()=>warn(false),[driving])
 const keys=useGame(s=>s.unlocked), outfit=useGame(s=>s.outfit),dress=useGame(s=>s.dress)
  const open=useGame(g=>g.settings),setOpen=(settings:boolean)=>useGame.setState({settings}),

    [master, setMaster] = useState(
      () => bounded('felipe-master',70,100),
    );
  useEffect(()=>{
    if(!open)return
    function outside(e:PointerEvent){
      if(e.target instanceof Element&&!e.target.closest(".settings-button,.settings-pop"))setOpen(false)
    }
    document.addEventListener("pointerdown",outside,true)
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)}
    addEventListener('keydown',esc)
    return ()=>{document.removeEventListener("pointerdown",outside,true);removeEventListener('keydown',esc)}
  },[open])
  const replay = useGame((s) => s.replayCinematic),
    reset = useGame((s) => s.resetProgress);
  const volume = (n: number) => {
    setMaster(n);
    storage.setItem("felipe-master", String(n));
    dispatchEvent(new CustomEvent("felipe-audio-change", { detail: n }));
  };
  return (
    <>
      <button
        className="settings-button"
        onClick={() => setOpen(!open)}
        aria-label={tr("Settings")}
      >
        ⚙
      </button>
      {open && (
        <div className="settings-pop">
          <b>{tr("SETTINGS")}</b><div className="settings-language">{tr("Language:")}<Language/></div>
          <details className="credits"><summary>{tr("3D MODEL CREDITS")}</summary><p>{tr("Models adapted for scale, animation and performance.")}</p>{models.map(([name,url,author])=><p key={url}><a href={url} target="_blank" rel="noreferrer">{tr(name)}</a> — {tr(author)} · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">{tr("CC BY 4.0")}</a></p>)}</details>
          <label className="outfitPicker">{tr("OUTFIT")}
          <select value={outfit} aria-disabled={driving} onMouseDown={e=>{if(driving){e.preventDefault();warn(true)}}}
           onKeyDown={e=>{if(driving&&e.key!=="Tab"&&e.key!=="Escape"){e.preventDefault();warn(true)}}}
           onChange={e=>{if(driving)warn(true);else dress(e.target.value as Outfit);e.target.blur()}}>
          {(Object.keys(hints) as Outfit[]).map(name=>{
            const locked=!hasOutfit(name,{unlocked:keys,drowned}),hint=hints[name]
            return <option key={name} value={name} disabled={locked||driving&&name!==outfit}>{locked?"🔒 ????? · "+tr(hint):tr(name)}</option>
          })}</select></label>{driving&&warning&&<p role="alert">{tr("Exit the vehicle before changing outfits.")}</p>}
          <label className="volume">{tr("MASTER AUDIO · ")}{tr(master)}%
            <input
              type="range"
              min="0"
              max="100"
              value={master}
              onChange={(e) => volume(+e.target.value)}
            />
          </label>
          <SoundControls/>
          <button onClick={()=>{setOpen(false);replay()}}>{tr("REPLAY ISLAND INTRO")}</button>
          <button
            className="danger"
            onClick={() => {
              if (confirm(tr("Reset Felipe's Archipelago progress and cinematics?"))) reset();
            }}
          >{tr("RESET PROGRESS")}</button>
        </div>
      )}
    </>
  );
}
function Cinematic() {
  useLanguage();
  const value = useGame((s) => s.cinematic);
  if (!value) return null;
  const [, title, subtitle] = value.split("|||");
  return (
    <div className="cinematic cinematic-v097">
      <div className="cinematic-bars top" />
      <div className="cinematic-title">
        <small>{tr("CAREER ISLAND · CHAPTER INTRO")}</small>
        <h2>{tr(title)}</h2>
        <p>{tr(subtitle)}</p>
      </div>
      <div className="cinematic-skip">
        <kbd>{tr("SPACE")}</kbd>{tr(" SKIP")}</div>
      <div className="cinematic-progress" />
      <div className="cinematic-bars bottom" />
    </div>
  );
}
const autoQuality = () => {
  const cores = navigator.hardwareConcurrency || 4;
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  return cores >= 8 && memory >= 8
    ? "HIGH"
    : cores >= 4 && memory >= 4
      ? "MEDIUM"
      : "LOW";
};
function FirstFrames({done}:{done:()=>void}){
 const zone=useGame(s=>s.zone)
 const frame=useRef({zone,count:0})
 useFrame(()=>{
   if(frame.current.zone!==zone)frame.current={zone,count:0}
   if(frame.current.count<3&&++frame.current.count===3)done()
   if(frame.current.count===3&&useGame.getState().started){frame.current.count++;sceneReady(zone)}
 })
 return null
}
function Boot({ready,fonts}:{ready:boolean,fonts:boolean}){
  const {active,loaded,total}=useProgress()
  const [pct,progress]=useState(0)
  useEffect(()=>{
    if(pct===100)return
    // New dependencies can join the loader after the first group finishes.
    const limit=ready&&fonts&&!active?100:Math.min(98,Math.floor(78*loaded/Math.max(1,total))+Number(fonts)*6+Number(ready)*14)
    let id=0
    let shown=pct;const update=()=>{if(shown>=limit){clearInterval(id);return};shown+=Math.ceil((limit-shown)/12);progress(shown)}
    update()
    id=window.setInterval(update,28)
    return ()=>clearInterval(id)
  },[active,ready,fonts,loaded,total])

  return <Intro ready={pct}/>
}
import {SoundControls,Progress,Finale,Radar,complete} from "./Release"
import {desktopMusic,touchMusic,effects} from "./Music"
import {TouchControls,FullScreen} from './TouchControls'
import {touchMode} from './touch'
export default function App({touch=false,portrait=false}:{touch?:boolean;portrait?:boolean}) {
  const [ready,setReady]=useState(false),[fonts,setFonts]=useState(false)
  const started = useGame((s) => s.started),
    quickCv = useGame((s) => s.quickCv),
    mapOpen = useGame((s) => s.mapOpen),
    skillsOpen = useGame((s) => s.skillsOpen);
  useEffect(()=>cinematicInput(
    ()=>!!useGame.getState().cinematic && useGame.getState().started,
    ()=>useGame.getState().endCinematic()
  ),[])
  const quality="AUTO"
  useEffect(()=>touch?touchMusic():desktopMusic(),[touch])
  const manual=useGame(g=>g.pause)
  useEffect(()=>{
    function award(){
      const g=useGame.getState()
      if(!g.unlocked.includes(mastery)&&required.every(k=>g.unlocked.includes(k)))g.unlock(mastery)
    }
    const off=useGame.subscribe((g,p)=>{if(g.unlocked!==p.unlocked)queueMicrotask(award)})
    if(started)award()
    return off
  },[started])
  useEffect(()=>{document.fonts.ready.then(()=>setFonts(true))},[])
  const ending=useGame(g=>g.ending)
  const blocked=useGame(g=>!!(g.awardDetail||g.pause||g.settings||g.ending||g.challenge||g.skillsOpen||g.quickCv||g.mapOpen))
  const [hidden,hide]=useState(document.hidden)
  useEffect(()=>{
    const visibility=()=>{
      hide(document.hidden)
      if(document.hidden)blur()
    }
    const blur=()=>{for(const code of ['KeyW','KeyS','KeyA','KeyD','KeyR','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])window.dispatchEvent(new KeyboardEvent('keyup',{code}))}
    document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',blur)
    const off=useGame.subscribe((g,p)=>{
     if(g.unlocked!==p.unlocked&&complete(g.unlocked)&&!complete(p.unlocked)&&!g.burst){
       const burst=Date.now();useGame.setState({burst,dialogue:{speaker:"100%",lines:[document.documentElement.lang==="es"?"¡Has completado el archipiélago! Gracias por recorrer mi historia.":"Archipelago complete! Thank you for exploring my journey."]}})
       setTimeout(()=>{if(useGame.getState().burst===burst)useGame.setState({burst:0})},5200)
     }
    })
    return ()=>{off();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',blur)}
  },[])
  const paused=blocked||hidden||portrait
  useEffect(()=>{
    if(!paused)return
    const start=performance.now(),pet=useGame.getState().pet
    return ()=>{if(pet&&useGame.getState().pet===pet)pet.paused=(pet.paused||0)+performance.now()-start}
  },[paused])
  const pixelRatio=()=>Math.max(1,Math.min(devicePixelRatio,2,Math.sqrt(2300000/(innerWidth*innerHeight))))
  const [density,setDensity]=useState(()=>touch?pixelRatio():1)
  useEffect(()=>{
    if(!touch)return
    const resize=()=>setDensity(pixelRatio())
    window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[touch])
  const constrained=touch&&((navigator.hardwareConcurrency||8)<=4||((navigator as Navigator & {deviceMemory?:number}).deviceMemory??8)<=3)
  const effective = constrained ? "LOW" : touch ? "MEDIUM" : quality === "AUTO" ? autoQuality() : quality;
  const dpr =
    effective === "LOW"
      ? [0.7, 1]
      : effective === "MEDIUM"
        ? [0.9, 1.3]
        : [1, 1.65];
  return (
    <ErrorBoundary>
      <KeyboardControls map={controls}>
        <main className="game">
          <Canvas onCreated={({gl})=>{gl.domElement.addEventListener("webglcontextlost",()=>{useGame.setState({started:false});location.replace("?cv=1")},{once:true})}} frameloop={paused?"never":"always"} fallback={<a className="cv-safe" href="?cv=1">{tr("VIEW QUICK CV")}</a>}
            shadows={!touch && effective !== "LOW" ? "percentage" : false}
            camera={{ position: [9, 10, 13], fov: 48 }}
            dpr={touch?(constrained?Math.min(1.25,density):density):dpr as [number, number]}
            gl={{
              antialias: effective !== "LOW",
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
          >
            <Suspense fallback={null}>
              <Physics paused={paused} gravity={[0, -42, 0]} debug={false}>
                <World quality={effective} /><FirstFrames done={()=>setReady(true)}/>
              </Physics>
            </Suspense>
          </Canvas>
          {!started?<Boot ready={ready} fonts={fonts}/>:<><Signals/><HUD /><AwardNotice blocked={paused}/>{manual&&<Pause/>}{!blocked&&<Radar/>}{ending&&<Finale/>}
          <Challenges />

          <FadePanel show={mapOpen}><MapPanel /></FadePanel>
          <FadePanel show={skillsOpen}><Skills /></FadePanel>
          <Cinematic />
          <SwimStatus/><Settings />
          {touch&&!paused&&<TouchControls/>}<Soundscape /></>}{quickCv&&<QuickCV close={useGame.getState().toggleCv}/>}

        </main>
      </KeyboardControls>
    </ErrorBoundary>
  );
}
