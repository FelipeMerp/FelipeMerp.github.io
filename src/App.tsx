import {Outfits} from "./Outfits"
import {Competence} from "./Competence"
import {Awards} from "./Awards"
import {tr,useLanguage} from "./Language"
import {Language} from "./Language"
const models=[
 ["Free Rigged Sans UnderTale & Deltarune","https://skfb.ly/oK9Dt","JackTheOhio"],
 ["Sbfbbr - Krusty Krab","https://skfb.ly/oZXRU","SMF Features Developed From Cheryl Hill"],
 ["Chum Bucket","https://skfb.ly/6ZPWO","Hacuub"],
 ["Statue of the Muse Thalia","https://skfb.ly/oNJFE","Samuel F. Angrick-Johanns (Oneironauticus)"],
 ["The Undertaker - Creature Model","https://skfb.ly/oL9Cx","RainOnTheMoon"],
 ["Trident","https://skfb.ly/6Tsyy","Akshat"],
 ["Spongebob Boatmobile | #SketchfabWeeklyChallenge","https://skfb.ly/ovYHw","TheoClarke"],
 ["Crashed UFO","https://skfb.ly/oY8XU","horizon man"],
 ["{Minecraft} Fallen Dead Skeleton","https://skfb.ly/osvYB","ContinuedOak"],["Stylized Tree","https://skfb.ly/opZM8","yonimantz"],["Fortnite plane","https://skfb.ly/6SYOP","pafart_"],["London Phone Booth","https://skfb.ly/6WUEz","stovepipe"],["Streetlamp","https://skfb.ly/oQFFG","Austin Beaver"],["Laboon","https://skfb.ly/pwVQO","Cyrone™"],["Rigged Car Mustang 1965 With Engine 3d model","https://skfb.ly/pDprw","Godspeed"],["Earth 3d model","https://skfb.ly/opN7p","Aditya Voxel"]]
import { Challenges } from "./ChallengePanel";
import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import {sceneReady,needsAir,statueAward,walksUnderwater,type Outfit} from "./store"
import { Canvas,useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { KeyboardControls } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { World } from "./World";
import { useGame, wreckAward } from "./store";
import "./styles.css";
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["KeyR"] },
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
        <button onClick={() => location.reload()}>{tr("RETRY 3D WORLD")}</button>
        <small>{tr(this.state.error)}</small>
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
 useLanguage()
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
          className="boot-progress"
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
          <button disabled={ready < 100} onClick={start}>{tr("EXPLORE 3D WORLD ")}<b>↵</b>
          </button>
          <button className="secondary" onClick={toggleCv}>{tr("VIEW QUICK CV")}</button>
        </div>
        <small>{tr("DESKTOP EXPERIENCE · WASD MOVE · R RUN · E INTERACT")}</small>
      </div>
    </div>
  );
}
import {Resume} from './Resume'
function QuickCV({mobile=false}:{mobile?:boolean}={}) {
  useLanguage();
  const close = useGame((s) => s.toggleCv);
  const [tab, setTab] = useState("PROFILE");
  const tabs = [
    "PROFILE",
    "EXPERIENCE",
    "TEACHING",
    "EDUCATION",
    "SKILLS",
    "LANGUAGES",
    "COURSES","VOLUNTEERING","CONTACT",
  ];
  return (
    <div className={mobile?"phone-cv":"overlay"} onClick={e=>{if(!mobile&&e.target===e.currentTarget)close()}}>
      <section
        className="panel cv-panel rc-cv"
        role={mobile?"main":"dialog"}
        aria-modal={mobile?undefined:true}
        aria-label={tr("Quick CV")}
      >
        {mobile?<Language/>:<button className="close" onClick={close} aria-label={tr("Close CV")}>
          ×
        </button>}
        <div className="eyebrow">{tr(mobile?"MOBILE PORTFOLIO":"RECRUITER MODE · QUICK CV")}</div>
        <h2>{tr("Felipe Mérida Palacios")}</h2>
        <p className="lead">{tr("Software Developer → Computer Science Teacher · Andalusia, Spain")}</p>
        {mobile&&<aside className="desktop-note">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M2 13h20"/>
          </svg>
          <span>{tr("Explore the interactive 3D world on a PC with a keyboard and mouse.")}</span>
        </aside>}
        <nav className="cv-tabs" aria-label={tr("CV sections")}>
          {tabs.map((x) => (
            <button
              key={x}
              className={tab === x ? "active" : ""}
              onClick={() => {setTab(x);if(mobile)document.getElementById("cv-"+x)?.scrollIntoView({block:"start"})}}
            >
              {tr(x)}
            </button>
          ))}
        </nav>
        {(mobile||tab === "PROFILE") && (
          <div id="cv-PROFILE" className="cv-story">
            <h3>{tr("BUILD. LEARN. TEACH.")}</h3>
            <p>{tr("I combine professional software engineering experience with vocational computer science teaching. My journey moves from electrical systems to Computer Engineering, production software, international English experience in Bristol and the classroom.")}</p>
            <div className="story-route">{tr("⚡ Electricity ")}<i>→</i>{tr(" 🎓 Engineering ")}<i>→</i>{tr(" 💻 Software")}{tr(" ")}
              <i>→</i>{tr(" 🇬🇧 Bristol ")}<i>→</i>{tr(" 👨‍🏫 Teaching")}</div>
          </div>
        )}
        {tabs.slice(1,-1).filter(t=>mobile||t===tab).map(t=><section className="cv-section" key={t} id={"cv-"+t}>
          {mobile&&<h3>{tr(t)}</h3>}
          <Resume tab={t}/>
        </section>)}
        {(mobile||tab === "CONTACT") && (
          <div id="cv-CONTACT" className="cv-story">
            <h3>{tr("LET'S CONNECT")}</h3>
            <p>{tr("Open to software engineering, computer science education and technology opportunities.")}</p>
            <div className="contact-grid">
              <a
                className="contact-card"
                href="https://www.linkedin.com/in/felipe-m%C3%A9rida-palacios-33298b216/"
                target="_blank"
                rel="noreferrer"
                aria-label={tr("Felipe Mérida Palacios on LinkedIn")}
              >
                <span className="contact-logo linkedin-logo">
                  <i className="fa fa-linkedin" aria-hidden="true" />
                </span>
                <span>
                  <b>{tr("LinkedIn")}</b>
                  <small>{tr("Felipe Mérida Palacios")}</small>
                </span>
              </a>
              <a
                className="contact-card"
                href="https://github.com/FelipeMerp"
                target="_blank"
                rel="noreferrer"
                aria-label={tr("FelipeMerp on GitHub")}
              >
                <span className="contact-logo github-logo">
                  <i className="fa fa-github" aria-hidden="true" />
                </span>
                <span>
                  <b>{tr("GitHub")}</b>
                  <small>{tr("@FelipeMerp")}</small>
                </span>
              </a>
              <a className="contact-card" href="mailto:felipemerp97@gmail.com">
                <span className="contact-logo">
                  <i className="fa fa-envelope" aria-hidden="true" />
                </span>
                <span>
                  <b>{tr("Email")}</b>
                  <small>{tr("felipemerp97@gmail.com")}</small>
                </span>
              </a>
              <a className="contact-card" href="tel:+34668560028">
                <span className="contact-logo">
                  <i className="fa fa-phone" aria-hidden="true" />
                </span>
                <span>
                  <b>{tr("Phone")}</b>
                  <small>+34 668 560 028</small>
                </span>
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
function Skills() {
  const es=useLanguage()==="es";
  const [info,detail]=useState("")
  const [list,setList]=useState(0)
  const close = useGame((s) => s.toggleSkills),
    unlocked = useGame((s) => s.unlocked);
  return (
    <div className="overlay" onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <section className="panel skill-panel" role="dialog" aria-modal="true">
        <button className="close" onClick={close}>
          ×
        </button>
        <div className="eyebrow">{tr("INTERACTIVE SKILL TREE")}</div>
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
        <button className="close" onClick={close}>
          ×
        </button>
        <div className="eyebrow">{tr("WORLD MAP / v1.0 RC · FAST TRAVEL")}</div>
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
  const scenic = useGame((s) => !!s.seat || s.playerPosition[1] > 20);
  const stone=useGame(s=>s.outfit==="Statue"),walker=useGame(s=>walksUnderwater(s.outfit))
  const flight = useGame((s) => s.wearSuit && s.unlocked.includes("BRISTOL: Telephone box"));
  const cv = useGame((s) => s.toggleCv),
    map = useGame((s) => s.toggleMap),
    skills = useGame((s) => s.toggleSkills),
    dialogue = useGame((s) => s.dialogue),
    setDialogue = useGame((s) => s.setDialogue),
    achievement = useGame((s) => s.achievement),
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
      if (cinematic || useGame.getState().challenge || document.querySelector("dialog[open]")) return;
      if (e.code === "KeyM") map();
      if (e.code === "KeyK") skills();
      if (e.code === "Escape" && dialogue) setDialogue(null);
    };
    addEventListener("keydown", f);
    return () => {removeEventListener("keydown", f);window.removeEventListener("pointerdown",clear,true)};
  }, [map, skills, dialogue, setDialogue, cinematic]);
  useEffect(() => {
    if (!dialogue) return;
    setLeft(5);
    const started = Date.now(),
      tick = setInterval(
        () => setLeft(Math.max(0, 5 - (Date.now() - started) / 1000)),
        100,
      ),
      bye = setTimeout(() => setDialogue(null), 5000);
    return () => {
      clearInterval(tick);
      clearTimeout(bye);
    };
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
          <small>{tr("v1.0 RC")}</small>
        </div>
        <div className="hud-actions">
          <button onClick={map}>{tr("MAP [M]")}</button>
          <button onClick={skills}>{tr("SKILLS [K]")}</button>
          <button onClick={cv}>{tr("QUICK CV")}</button>
        </div>
      </header>
      <div
        style={scenic || submerged ? { display: "none" } : undefined}
        className={"mission " + (!active ? "hud-idle" : "")}
      >
        <small>{tr(submerged?"OCEAN SURVEY":"CURRENT QUEST")} · {tr(zone.toUpperCase())}</small>
        <b>{tr(submerged?"Explore the reef":quest)}</b>
        <span>
          {tr(submerged?"Wreck ahead · Treasure east · Remains west · SPACE ↑":zone === "beginning"
            ? on
              ? "Gate unlocked · follow the road"
              : "Generator is west of the road"
            : zone === "university"
              ? "Interact with PROGRAMMING · WEB · DATA"
              : zone === "developer-city"
                ? "Follow CTI → SPAI → innovAhead → Altia → Balidea"
                : zone === "bristol"
                  ? "Arrival · Phone box · English · International Mode"
                  : "Explore IES → Cyber Mentor → ITEC/DAW")}
        </span>
      </div>
      <div className={"controls-hint "+(driving?"driving ":"") + (!active && !driving ? "controls-hidden" : "")}>
        {driving?<><kbd>{tr("W/S")}</kbd>{tr(" DRIVE / REVERSE ")}<kbd>{tr("A/D")}</kbd>{tr(" STEER ")}<kbd>{tr("R")}</kbd>{tr(" BOOST ")}<kbd>{tr("E")}</kbd>{tr(submerged?" EXIT BOATMOBILE":" EXIT MUSTANG")}</>:<>
        {!flight&&!stone&&!submerged&&<><kbd>{tr("SPACE")}</kbd>{tr(" JUMP ")}</>}
        <kbd>{tr("WASD")}</kbd>{tr(" MOVE ")}<kbd>{tr("R")}</kbd>{tr(flight?" RUN / BOOST":" RUN")}{tr(" ")}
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
      {achievement && (
        <div className="achievement achievement-v097">
          <span>🏆</span>
          <div>
            <small>{tr("ACHIEVEMENT UNLOCKED")}</small>
            <b>{tr(achievement)}</b>
            <i />
          </div>
        </div>
      )}
    </>
  );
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
      if(!ctx||localStorage.getItem("felipe-sound")==="off")return
      const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
      osc.type="triangle";osc.frequency.value=[261.63,293.66,329.63,349.23,392][(event as CustomEvent).detail]
      gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.9,now+.025)
      gain.gain.exponentialRampToValueAtTime(.001,now+.47)
      osc.connect(gain);gain.connect(nodes[0]);osc.start();osc.stop(now+.5)
    }
    const setVolume=(e:Event)=>{const bus=refs.current.nodes[0] as GainNode|undefined;if(bus)bus.gain.value=.055*(e as CustomEvent<number>).detail/70}
    addEventListener("felipe-audio-change",setVolume)
    addEventListener("reef-note",playNote)
    const start = () => {
      if (localStorage.getItem("felipe-sound") === "off" || refs.current.ctx)
        return;
      const ctx = new AudioContext(),
        master = ctx.createGain();
      master.gain.value =
        0.055 * (+(localStorage.getItem("felipe-master") || 70) / 70);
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
 const swimming=useGame(s=>needsAir(s.outfit)&&(s.playerPosition[1]<-2.25||s.air<100))
 return <div className="swimStatus">{edge&&<button type="button" onClick={()=>useGame.setState(s=>({home:s.home+1,edge:"",driving:false,prompt:null}))}>{tr(edge)}<br/><small>{tr(edge.startsWith("The Moon")?"Altitude limit · Descend to continue":"Island boundary · Turn back")}</small><br/>{tr("Return to island centre ↩")}</button>}{swimming&&<label>{tr("OXYGEN　")}<progress aria-label={tr("Oxygen")} max={100} value={air} style={{accentColor:air<25?"#ff8b67":"#6affde"}}/>{!driving&&tr("SPACE ↑")}</label>}</div>
}
function Settings() {
  useLanguage();
 const driving=useGame(s=>s.driving),drowned=useGame(s=>s.drowned)
 const [warning,warn]=useState(false)
 useEffect(()=>warn(false),[driving])
 const keys=useGame(s=>s.unlocked), outfit=useGame(s=>s.outfit),dress=useGame(s=>s.dress)
  const [open, setOpen] = useState(false),
    [master, setMaster] = useState(
      () => +(localStorage.getItem("felipe-master") || 70),
    );
  useEffect(()=>{
    if(!open)return
    function outside(e:PointerEvent){
      if(e.target instanceof Element&&!e.target.closest(".settings-button,.settings-pop"))setOpen(false)
    }
    document.addEventListener("pointerdown",outside,true)
    return ()=>document.removeEventListener("pointerdown",outside,true)
  },[open])
  const replay = useGame((s) => s.replayCinematic),
    reset = useGame((s) => s.resetProgress);
  const volume = (n: number) => {
    setMaster(n);
    localStorage.setItem("felipe-master", String(n));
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
          <b>{tr("SETTINGS · RC")}</b><div className="settings-language">{tr("Language:")}<Language/></div>
          <details className="credits"><summary>{tr("3D MODEL CREDITS")}</summary>{models.map(([name,url,author])=><p key={url}><a href={url} target="_blank" rel="noreferrer">{tr(name)}</a> — {tr(author)} · <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">{tr("CC BY 4.0")}</a></p>)}</details>
          <label className="outfitPicker">{tr("OUTFIT")}
          <select value={outfit} aria-disabled={driving} onMouseDown={e=>{if(driving){e.preventDefault();warn(true)}}}
           onKeyDown={e=>{if(driving&&e.key!=="Tab"&&e.key!=="Escape"){e.preventDefault();warn(true)}}}
           onChange={e=>{if(driving)warn(true);else dress(e.target.value as Outfit);e.target.blur()}}>
          {([["Normal","",""],["Hero","BRISTOL: Telephone box","Try the telephone box in Bristol."],["Pirate",wreckAward,"Search the wreck."],["Skeleton","ARCADE: Lost sailor · Bone pairs","Match the bones."],["Alien","ARCADE: UFO · Signal repair","Repair the signal."],["Statue",statueAward,"Repeat the masks of Thalia."]] as const).map(([name,key,hint])=>{
            const locked=!!key&&!keys.includes(key)&&!(name==="Skeleton"&&drowned)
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
  const value = useGame((s) => s.cinematic),
    end = useGame((s) => s.endCinematic);
  useEffect(() => {
    if (!value) return;
    const f = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        end();
      }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [value, end]);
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
import {desktopMusic} from "./Music"
function cvOnlyDevice(){
  const ua=navigator.userAgent
  // iPadOS with desktop browsing reports a Mac user agent.
  const ipad=/Macintosh|MacIntel/i.test(ua+" "+navigator.platform)&&navigator.maxTouchPoints>1
  const handheld=/iPhone|iPad|iPod|Android|Tablet|Kindle|Silk\/|Mobile|PlayBook/i.test(ua)
  return ipad||handheld||matchMedia("(pointer: coarse)").matches||
    matchMedia("(max-width: 640px)").matches||
    (navigator.maxTouchPoints>1&&matchMedia("(hover: none)").matches)
}
export default function App() {
  const [ready,setReady]=useState(false),[fonts,setFonts]=useState(false)
  const started = useGame((s) => s.started),
    quickCv = useGame((s) => s.quickCv),
    mapOpen = useGame((s) => s.mapOpen),
    skillsOpen = useGame((s) => s.skillsOpen);
  const quality="AUTO"
  const [mobile] = useState(cvOnlyDevice)
  useEffect(()=>{if(!mobile)return desktopMusic()},[mobile])
  useEffect(()=>{document.fonts.ready.then(()=>setFonts(true))},[])
  if (mobile)
    return (
      <ErrorBoundary>
        <QuickCV mobile/>
      </ErrorBoundary>
    );
  const effective = quality === "AUTO" ? autoQuality() : quality;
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
          <Canvas
            shadows={effective !== "LOW"}
            camera={{ position: [9, 10, 13], fov: 48 }}
            dpr={dpr as [number, number]}
            gl={{
              antialias: effective !== "LOW",
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
          >
            <Suspense fallback={null}>
              <Physics gravity={[0, -42, 0]} debug={false}>
                <World quality={effective} /><FirstFrames done={()=>setReady(true)}/>
              </Physics>
            </Suspense>
          </Canvas>
          {!started?<Boot ready={ready} fonts={fonts}/>:<><HUD />
          <Challenges />

          {mapOpen && <MapPanel />}
          {skillsOpen && <Skills />}
          <Cinematic />
          <SwimStatus/><Settings />
          <Soundscape /></>}{quickCv&&<QuickCV/>}

        </main>
      </KeyboardControls>
    </ErrorBoundary>
  );
}
