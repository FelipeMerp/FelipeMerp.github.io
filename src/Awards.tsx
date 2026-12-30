import {useEffect,useRef,useState} from 'react'
import {main,type Badge} from './catalog'
export {milestones,required,mastery} from './catalog'
import {tr,useLanguage} from './Language'
export function Awards({earned}:{earned:string[]}){
 const es=useLanguage()==='es'
 const [lockedFirst,order]=useState(false)
 const [choice,select]=useState<Badge|null>(null)

 const all=[...main,...earned.filter(k=>!main.some(a=>a[0]===k)).map(k=>[k,'🏆','','','Saved milestone.','Logro guardado.'] as Badge)]
 const has=(b:Badge)=>earned.includes(b[0])
 const title=(b:Badge)=>tr(b[0].replace(/^ARCADE: /,''))
 return <>
 <h2>{tr("Achievements")} · {earned.length}/{all.length}</h2>
 <div className="skill-tabs"><button aria-pressed={!lockedFirst} onClick={()=>order(false)}>{es?'Desbloqueados primero':'Unlocked first'}</button><button aria-pressed={lockedFirst} onClick={()=>order(true)}>{es?'Bloqueados primero':'Locked first'}</button></div>
 <ol className="badge-grid">{all.sort((a,b)=>(lockedFirst?-1:1)*(Number(has(b))-Number(has(a)))).map(b=>
 <li key={b[0]}><button className={has(b)?'won':''} onClick={()=>select(b)}>
 <span aria-hidden>{has(b)?b[1]:'🔒'}</span><div><small>{tr(has(b)?'Unlocked':'Locked')}</small>{title(b)}</div></button></li>)}</ol>
 {choice&&<AwardDialog choice={choice} earned={has(choice)} close={()=>select(null)}/>}
 </>
}

function AwardDialog({choice,earned,close}:{choice:Badge,earned:boolean,close:()=>void}){
 const es=useLanguage()==='es'
 const modal=useRef<HTMLDialogElement>(null)
 useEffect(()=>{modal.current?.showModal()},[])
 return <dialog className="award-detail" ref={modal} onClose={()=>close()} onKeyDown={e=>e.stopPropagation()} aria-labelledby="awardTitle" onClick={e=>{
 const r=e.currentTarget.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
 }}>
 <button className="close" aria-label={tr("Close")} onClick={()=>modal.current?.close()}>×</button>
 <strong>{earned?choice[1]:'🔒'} {tr(earned?'Unlocked':'Hint')}</strong>
 <h3 id="awardTitle">{tr(choice[0].replace(/^ARCADE: /,''))}</h3>
 <p>{choice[(earned?4:2)+(es?1:0)]}</p></dialog>
}
export function UnlockedDetail({id,close}:{id:string,close:()=>void}){
 const choice=main.find(b=>b[0]===id)??[id,'🏆','','','Saved milestone.','Logro guardado.'] as Badge
 return <AwardDialog choice={choice} earned close={close}/>
}
