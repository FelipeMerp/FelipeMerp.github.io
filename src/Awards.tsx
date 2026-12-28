import {useEffect,useRef,useState} from 'react'
import {activities} from './Arcade'
import {tr,useLanguage} from './Language'
type Badge=[string,string,string,string,string,string]
const main:Badge[]=[
 ['AMPHIBIOUS','🚤','Drive down the beach.','Conduce hasta el mar.','Your Mustang transformed into the Boatmobile.','Tu Mustang se transformó en el Boatmobile.'],
 ['OCEAN EXPLORER','🧭','Complete all thirteen underwater encounters.','Completa los trece encuentros submarinos.','You completed every underwater encounter.','Completaste todos los encuentros submarinos.'],
 ['ANIMAL FRIEND','🐾','Give a small animal some attention.','Mima a un animalito.','You petted an animal for the first time.','Has acariciado a un animal por primera vez.'],
 ['FIRST SPARK','⚡','Connect the generator.','Conecta el generador.','You restored power by wiring the circuit.','Restauraste la energía conectando los cables.'],
 ['Java / Python','🐍','Visit the professor.','Visita al profesor.','You talked algorithms with the University professor.','Hablaste de algoritmos con el profesor de la universidad.'],
 ['REST / Microservices','🔗','Find the city guide.','Busca al guía de la ciudad.','You discussed APIs with the Developer City guide.','Hablaste de las API con el guía de Developer City.'],
 ['HELLO, ENGINEER','🎓','Graduate after the three terminals.','Gradúate tras superar los tres terminales.','You graduated from the University.','Te graduaste en la universidad.'],
 ['FULL STACK JOURNEY','✈️','Five offices, then a flight.','Cinco oficinas y un vuelo.','You visited all five companies and flew to Bristol.','Visitaste las cinco empresas y volaste a Bristol.'],
 ['ENGLISH MODE ACTIVATED','🇬🇧','Claim B2 after four stops.','Reclama el B2 tras cuatro paradas.','You claimed your English B2 certificate.','Obtuviste el certificado B2 de inglés.'],
 ['HELLO, CLASS','🖥️','Look for the smart board.','Busca la pizarra digital.','You ran code on the smart board.','Ejecutaste código en la pizarra.'],
 ['TEACHER MODE','🧑‍🏫','Finish the three teaching tasks.','Supera los tres retos docentes.','You completed Teacher Mode at ITEC.','Completaste el modo docente en ITEC.'],
 ['OCEAN: Whale song','🐋','Listen near the whale.','Acércate a la ballena.','You answered the underwater whale quiz.','Acertaste la pregunta de la ballena.'],
 ['BRISTOL: Telephone box','☎️','Find the red booth.','Busca la cabina roja.','You unlocked flight and the Mustang.','Desbloqueaste el vuelo y el Mustang.']
]
for(const [prefix,names,icons,en,es] of [
 ['SKILL: ',['PROGRAMMING','WEB','DATA'],['⌨️','🌐','🗄️'],'Find the matching terminal.','Busca el terminal correspondiente.'],
 ['CAREER: ',['CTI','SPAI innova','innovAhead','Altia','Balidea'],['💻','☕','⚙️','📱','🧩'],'Visit this office in Career Journey.','Visita esta oficina en Recorrido Empresarial.'],
 ['BRISTOL: ',['Arrival','Intensive English','International Mode'],['🧳','📚','🌍'],'Explore this stop in Bristol.','Visita esta parada en Bristol.'],
 ['TEACHING: ',['Classroom','Cyber Mentor','DAW Tutor'],['🏫','🛡️','📝'],'Visit the Education teaching stations.','Visita los puestos docentes de Educación.']
] as const)names.forEach((name,i)=>main.push([prefix+name,icons[i],en,es,'You completed the challenge at '+name+'.','Superaste el reto de '+trName(name)+'.']))
function trName(s:string){return ({PROGRAMMING:'programación',DATA:'datos',Arrival:'llegada','Intensive English':'inglés intensivo','International Mode':'modo internacional',Classroom:'aula','Cyber Mentor':'ciberseguridad','DAW Tutor':'tutoría de DAW'} as Record<string,string>)[s]||s}
const bonus=[
 ['💡','Workshop switches','Interruptores del taller','lit every indicator','encendiste todos los indicadores'],
 ['🔢','Algorithms lab','Laboratorio de algoritmos','sorted the numbers','ordenaste los números'],
 ['📊','Database lab','Laboratorio de datos','filtered the rows','filtraste las filas'],
 ['🛠️','University entrance','Entrada de la universidad','matched subjects and tools','asociaste asignaturas y herramientas'],
 ['🍵','Bristol pub','Pub de Bristol','served the order from memory','recordaste y serviste el pedido'],
 ['📖','International House','International House','rebuilt an English sentence','reconstruiste una frase en inglés'],
 ['🧮','Visit the IES','Visita el IES','predicted the code output','calculaste los resultados del código'],
 ['🔐','Cyber lab','Laboratorio de seguridad','spotted the suspicious messages','detectaste los mensajes sospechosos'],
 ['🧑‍💻','DAW campus','Campus de DAW','assembled an HTML page','montaste una página HTML'],
 ['🚩','Studio computer 1','Ordenador 1 del estudio','cleared the minefield','despejaste el campo de minas'],
 ['🍎','Studio computer 2','Ordenador 2 del estudio','collected eight fruits','recogiste ocho frutas'],
 ['🧱','Studio computer 3','Ordenador 3 del estudio','broke all the bricks','rompiste todos los ladrillos'],
 ['☀️','Fly to the sun','Vuela hasta el sol','captured three solar pulses','capturaste tres pulsos solares'],
 ['🌙','Fly to the moon','Vuela hasta la luna','identified the lunar phases','identificaste las fases lunares'],
 ['💎','Fly above the clouds','Vuela sobre las nubes','repeated the crystal sequence','repetiste la secuencia de cristales'],
 ['🎭','Dive northwest','Bucea al noroeste','recalled the masks of Thalia','recordaste las máscaras de Talía'],
 ['⚓','Dive to the wreck','Bucea hasta el naufragio','restored the course and earned Pirate','recuperaste el rumbo y el traje pirata'],
 ['🪙','Dive east','Bucea hacia el este','opened the treasure chest','abriste el cofre del tesoro'],
 ['🦴','Dive west','Bucea hacia el oeste','matched the skeleton’s bones','emparejaste los huesos del esqueleto'], 
 ['🐙','Dive south-southeast','Bucea al sur-sureste','untangled the Kraken','desenredaste al kraken'],
 ['🔱','Dive south-southwest','Bucea al sur-suroeste','lit the three prongs','iluminaste las tres puntas'],
 ['🎵','Dive southeast','Bucea al sureste','played the clarinet melody','tocaste la melodía de clarinete'],
 ['🛸','Dive southwest','Bucea al suroeste','restored the UFO signal','restauraste la señal del ovni'],
 ['⭐','Under a rock','Bajo una roca','tracked the star','seguiste la estrella'],
 ['🍍','Find a pineapple','Busca una piña','collected the fruit','recogiste la fruta'],
 ['🍔','Find the restaurant','Busca el restaurante','served the order','serviste el pedido'],
 ['🧪','Inspect the bucket','Investiga el cubo','balanced the formula','equilibraste la fórmula']
]
activities.forEach(([title],i)=>{
 const [icon,h,hEs,done,doneEs]=bonus[i]
 main.push(['ARCADE: '+title,icon,h,hEs,'You '+done+'.',doneEs[0].toUpperCase()+doneEs.slice(1)+'.'])
})
export const mastery='Archipelago master'
export const required=main.map(a=>a[0])
main.push([mastery,'👑','Earn all other achievements.','Consigue todos los demás logros.','You completed every challenge in the archipelago.','Has conseguido todos los logros del archipiélago.'])
export const milestones=main.map(a=>a[0])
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
