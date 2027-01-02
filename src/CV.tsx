import {useEffect,useRef,useState} from 'react'
import {tr,Language,useLanguage} from './Language'
import {Resume} from './Resume'
export function QuickCV({mobile=false,playable=false,close,contact=false}:{mobile?:boolean;playable?:boolean;close?:()=>void;contact?:boolean}) {
  const es=useLanguage()==='es'
  const pane=useRef<HTMLDivElement>(null)
  const [up,setUp]=useState(false)
  const [copied,copy]=useState(false)
  const link=location.origin+location.pathname+'?cv=1&lang='+(es?'es':'en')
  useEffect(()=>{
    const prev=document.activeElement
    if(!mobile)pane.current?.focus()
    function keys(e:KeyboardEvent){
      if(mobile||document.querySelector('dialog[open]'))return
      if(e.key==='Escape'){e.stopPropagation();close?.()}
      if(e.key!=='Tab')return
      const list=pane.current!.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')
      const first=list[0],last=list[list.length-1]
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===pane.current)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    window.addEventListener('keydown',keys,true)
    return ()=>{window.removeEventListener('keydown',keys,true);if(prev instanceof HTMLElement)prev.focus()}
  },[mobile])
  const [tab, setTab] = useState(mobile?"":contact?"CONTACT":"PROFILE");
  const tabs = [
    "PROFILE",
    "EXPERIENCE",
    "TEACHING",
    "EDUCATION",
    "SKILLS",
    "LANGUAGES",
    "COURSES","VOLUNTEERING","CONTACT",
  ];
  const bar=useRef<HTMLElement>(null)
  useEffect(()=>{
    const scroller=pane.current,nav=bar.current
    if(!mobile||!scroller||!nav)return
    const sections=Array.from(scroller.querySelectorAll<HTMLElement>('[id^="cv-"]'))
    const update=()=>{
      setUp(scroller.scrollTop>260)
      const marker=nav.getBoundingClientRect().bottom+24
      let current=""
      for(const section of sections){
        if(section.getBoundingClientRect().top>marker)break
        current=section.id.slice(3)
      }
      if(scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<2)current="CONTACT"
      setTab(current)
    }
    const resize=()=>{
      scroller.style.setProperty("--cv-nav",nav.offsetHeight+"px")
      update()
    }
    const observer=new ResizeObserver(resize)
    observer.observe(nav)
    observer.observe(scroller)
    observer.observe(scroller.querySelector(".cv-panel")!)
    scroller.addEventListener("scroll",update,{passive:true})
    resize()
    return ()=>{observer.disconnect();scroller.removeEventListener("scroll",update)}
  },[mobile,es])
  const navigation=<nav className="cv-tabs" ref={bar} aria-label={tr("CV sections")}>
    {tabs.map(x=><button key={x} className={tab===x?"active":""}
      aria-current={mobile&&tab===x?"location":undefined}
      onClick={()=>{
        if(!mobile){setTab(x);return}
        document.getElementById("cv-"+x)?.scrollIntoView({block:"start",behavior:"instant"})
      }}>{mobile?(x==="COURSES"?(es?"Cursos":"Courses"):tr(x).toLowerCase()):tr(x)}</button>)}
  </nav>
  return (
    <div ref={pane} tabIndex={-1} className={mobile?"phone-cv":"overlay"} onClick={e=>{if(!mobile&&e.target===e.currentTarget)close?.()}}>
      {mobile&&navigation}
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
        <div className="cv-links">
          {['es','en'].map(code=><a key={code} download href={'/Felipe-Merida-'+code+'.pdf?v='+(code==='es'?'d97f1787f627aa6a' : 'd06c4fb220a967bf')}>↓ PDF · {code.toUpperCase()}</a>)}
          <button onClick={async()=>{try{await navigator.clipboard.writeText(link);copy(true);setTimeout(()=>copy(false),2400)}catch{prompt(es?'Enlace al CV':'CV link',link)}}}>{copied?(es?'Enlace copiado':'Link copied'):(es?'Copiar enlace al CV':'Copy CV link')}</button>
          {mobile&&location.search.includes("cv=")&&<a href="/">{es?'Inicio':'Home'}</a>}
        </div>
        {playable?<a className="enter-mobile" href={'?play=1&lang='+(es?'es':'en')}>
 <strong>{es?'Explorar el mundo 3D':'Explore the 3D world'} <span>→</span></strong>
 <small>{es?'Juega en móvil o tablet en horizontal. Recomendado en PC con teclado y ratón.':'Play in landscape on mobile or tablet. A PC with keyboard and mouse is recommended.'}</small></a>:mobile&&!location.search.includes("cv=")&&<aside className="desktop-note">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M2 13h20"/>
          </svg>
          <span>{tr("Explore the interactive 3D world on a PC with a keyboard and mouse.")}</span>
        </aside>}
        {!mobile&&navigation}
        {(mobile||tab === "PROFILE") && (
          <div id="cv-PROFILE" className="cv-story">
            <h3>{tr("BUILD. LEARN. TEACH.")}</h3>
            <p>{tr("I combine professional software engineering experience with vocational computer science teaching. My journey moves from electrical systems to Computer Engineering, production software, international English experience in Bristol and the classroom.")}</p>
            <h3>Felipe’s Archipelago</h3>
            <p>{es?'He convertido mi trayectoria en cinco islas explorables. Usé React y TypeScript para la interfaz, Three.js para los escenarios y Rapier para las colisiones. El CV funciona de forma independiente para que puedas consultarlo incluso sin aceleración gráfica.':'I turned my career into five explorable islands. I used React and TypeScript for the interface, Three.js for the scenes and Rapier for collision detection. The CV runs independently so it works even without graphics acceleration.'}</p>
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
      {mobile&&up&&<button className="to-top" aria-label={es?'Volver arriba':'Back to top'} onClick={()=>{
        pane.current?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
        pane.current?.focus({preventScroll:true})
      }}><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>}
    </div>
  );
}
