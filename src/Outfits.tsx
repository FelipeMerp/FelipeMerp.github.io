import {useLanguage,tr} from './Language'
import {useGame,hasOutfit,needsAir,walksUnderwater,type Outfit} from './store'

export const hints:Record<Outfit,string>={
 Normal:'',Hero:'Try the telephone box in Bristol.',Pirate:'Search the wreck.',
 Skeleton:'Match the bones.',Alien:'Repair the signal.',Statue:'Repeat the masks of Thalia.'
}
type Pair=[string,string]
const entries:[Outfit,Pair,Pair][]=[
 ['Normal',['Explora a pie y vuelve a la superficie para recuperar aire.','Explore on foot and resurface to catch your breath.'],['Disponible desde el inicio.','Available from the start.']],
 ['Hero',['Pulsa Espacio para activar o parar el vuelo. La cámara marca el rumbo.','Press Space to start or stop flying. Steer with the camera.'],['Acierta la pregunta de la cabina de Bristol.','Answer the Bristol phone booth question correctly.']],
 ['Pirate',['Explora naufragios con una reserva limitada de aire.','Explore wrecks on a limited air supply.'],['Supera el reto de rescate del naufragio.','Complete the shipwreck salvage challenge.']],
 ['Skeleton',['Sans camina por el fondo y solo salta en tierra firme.','Sans walks on the seabed and can only jump on land.'],['Empareja los huesos o agota el oxígeno por primera vez.','Match the bones or run out of oxygen for the first time.']],
 ['Alien',['Puedes bucear sin tener que salir a respirar.','Dive without ever having to surface for air.'],['Repara la señal del ovni estrellado.','Repair the crashed UFO’s signal.']],
 ['Statue',['Te desplazas sin cambiar de postura y te hundes al entrar en el agua.','Move in a fixed pose and sink when you enter the water.'],['Repite la secuencia de máscaras de Talía.','Repeat Thalia’s mask sequence.']]
]
export function Outfits(){
 const es=useLanguage()==='es',i=es?0:1
 const unlocked=useGame(s=>s.unlocked),drowned=useGame(s=>s.drowned),current=useGame(s=>s.outfit)
 const driving=useGame(s=>s.driving),dress=useGame(s=>s.dress)
 const owned=(o:Outfit)=>hasOutfit(o,{unlocked,drowned})
 const yes=(v:boolean)=>v?<b>{es?'Sí':'Yes'}</b>:'No'
 return <div className="kit">
  <h2>{es?'Trajes':'Outfits'} · {entries.filter(([o])=>owned(o)).length}/{entries.length}</h2>
  <p className="dress-note" role="status">{driving?tr('Exit the vehicle before changing outfits.'):(es?'Pulsa un traje desbloqueado para equiparlo.':'Select an unlocked outfit to wear it.')}</p>
  <div className="kit-scroll" tabIndex={0}>
  <table aria-label={es?'Habilidades por traje':'Outfit abilities'}>
   <thead><tr>{(es?['Traje','Vuelo','Salto','Bajo el agua','Oxígeno','Cómo se obtiene']:['Outfit','Flight','Jump','Underwater','Oxygen','How to unlock']).map(x=><th scope="col" key={x}>{x}</th>)}</tr></thead>
   <tbody>{entries.map(([o,description,method])=>!owned(o)?
    <tr key={o} className="unknown"><th scope="row">🔒 ?????</th><td colSpan={5}>{tr(hints[o])}</td></tr>:
    <tr key={o} onClick={driving?undefined:()=>dress(o)} className={o===current?'worn':driving?'':'available'}>
    <th scope="row"><button type="button" className="dress-btn" disabled={driving} aria-pressed={current===o} onClick={e=>{e.stopPropagation();dress(o)}}>{tr(o)} {current===o&&<b>{es?' · En uso':' · Equipped'}</b>}</button><span>{description[i]}</span></th>
    <td>{yes(o==='Hero')}</td><td>{yes(o!=='Hero'&&o!=='Statue')}</td>
    <td>{walksUnderwater(o)?(es?'A pie por el fondo':'Seabed walking'):o==='Hero'?(es?'Vuelo':'Flight'):(es?'Nado':'Swimming')}</td>
    <td>{needsAir(o)?'7 s':es?'Ilimitado':'Unlimited'}</td>
    <td>{method[i]}</td>
   </tr>)}</tbody>
  </table></div></div>
}
