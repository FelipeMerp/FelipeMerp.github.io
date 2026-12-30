import {storage} from './storage'
import {create} from 'zustand'
import {dives} from './Ocean'
import words from './es.json'
type Locale='es'|'en'
const requested=new URLSearchParams(location.search).get('lang')
const stored=storage.getItem('islands-locale')
const initial:Locale=requested==='es'||requested==='en'?requested:
 stored==='es'||stored==='en'?stored:/^es(-|$)/i.test(navigator.languages?.[0]||navigator.language)?'es':'en'
const lang=create<{locale:Locale}>(()=>({locale:initial}))
export function useLanguage(){return lang(s=>s.locale)}
function apply(locale:Locale){
 document.documentElement.lang=locale
 document.title='Felipe\'s Archipelago | Felipe Mérida Palacios | '+(locale==='es'?'Desarrollador de software y profesor de informática':'Software Developer & Computer Science Teacher')
}
apply(initial)
export function Language(){
 const locale=useLanguage(),next=locale==='en'?'es':'en'
 return <button className="lang" type="button" lang={next} onClick={e=>{
 e.stopPropagation();apply(next);lang.setState({locale:next});storage.setItem('islands-locale',next)
 }}><svg width="26" height="17" viewBox="0 0 30 20" aria-hidden="true" style={{verticalAlign:'middle',marginRight:8,borderRadius:2}}>
 {next==='es'?<><path fill="#c8102e" d="M0 0H30V20H0Z"/><path fill="#ffc400" d="M0 5H30V15H0Z"/><path fill="#ae1531" stroke="#fff" strokeWidth=".6" d="M7 8h4v4l-2 1-2-1Z"/><path stroke="#b10" d="M7 7h4"/></>:<><path fill="#012169" d="M0 0H30V20H0Z"/><path stroke="white" strokeWidth="4" d="M0 0L30 20M0 20L30 0"/><path stroke="#c8102e" strokeWidth="1.6" d="M0 0L30 20M0 20L30 0"/><path stroke="white" strokeWidth="7" d="M15 0V20M0 10H30"/><path stroke="#c8102e" strokeWidth="4" d="M15 0V20M0 10H30"/></>}
 </svg>{next==='es'?'Español':'English'}</button>
}
const dict:Record<string,string>={...words,...Object.fromEntries(dives.flatMap(([t,q,s,p])=>[[t,s],[q,p]])),
 "EXIT BOATMOBILE":"BAJAR DEL BOATMOBILE","ENTER BOATMOBILE":"SUBIR AL BOATMOBILE",
 "AMPHIBIOUS":"ANFIBIO","OCEAN EXPLORER":"EXPLORADOR DEL OCÉANO",
 "ENTER MUSTANG":"SUBIR AL MUSTANG","EXIT MUSTANG":"BAJAR DEL MUSTANG","Find a clear spot to park.":"Busca un lugar despejado para aparcar.",
 "DRIVE / REVERSE":"AVANZAR / RETROCEDER","STEER":"GIRAR","BOOST":"TURBO","JUMP":"SALTAR",
 "3D MODEL CREDITS":"CRÉDITOS DE MODELOS 3D","Return to island centre ↩":"Volver al centro de la isla ↩",
 "BEGINNING":"EL COMIENZO ELECTRIZANTE","ACADEMY":"EDUCACIÓN","DEVELOPER-CITY":"RECORRIDO EMPRESARIAL",
 "/4 connected ·":"/4 conectados ·","/3 · ▲ DIVER ◆ CORE ⚑ BASE":"/3 · ▲ BUZO ◆ MUESTRA ⚑ BASE",
 "ENGLISH · B2":"INGLÉS · B2","// TODAY: C# + CLEAN CODE":"// HOY: C# + CÓDIGO LIMPIO",
 "BRISTOL: Telephone box":"BRISTOL: Cabina telefónica","Teaching":"Docencia","Skill terminals":"Terminales","Offices":"Oficinas",
 "RUN / BOOST":"CORRER / TURBO","OPEN TERMINAL":"ABRIR TERMINAL","Python automation":"Automatización con Python","DRIVE":"CONDUCIR","SKILL TREE":"ÁRBOL DE HABILIDADES","INTERNATIONAL MODE":"MODO INTERNACIONAL",
 "DATA":"DATOS","Fruit":"Fruta","Lives":"Vidas","Bricks":"Bloques",
 "TEACHING":"DOCENCIA","Flights":"Vuelos","Ready":"Listo","W":"O"
}
for(const [key,value] of Object.entries(dict))if(!dict[key.toUpperCase()])dict[key.toUpperCase()]=value.toUpperCase()
const prefixes:Record<string,string>={"TALK · ":"HABLAR · ","EXPLORE ":"EXPLORAR ","START · ":"INICIAR · ","OK · ":"OK · ","✓ ":"✓ ","CAREER: ":"TRAYECTORIA: ","TEACHING: ":"DOCENCIA: ","BRISTOL: ":"BRISTOL: ","SKILL: ":"HABILIDAD: ","SKILL TREE / ":"HABILIDADES / ","ARCADE: ":"JUEGOS: ","Tile ":"Casilla ","Socket ":"Toma ","Plug ":"Clavija ","LOADING WORLD ":"CARGANDO MUNDO ","Preparing portfolio ":"Preparando portfolio ","YOUR TURN ":"TU TURNO "}
function translate(k:string):string{
 if(Object.hasOwn(dict,k))return dict[k]
 for(const [a,b] of Object.entries(prefixes))if(k.startsWith(a))return b+translate(k.slice(a.length))
 if(k.includes(' · '))return k.split(' · ').map(translate).join(' · ')
 if(k.includes(' → '))return k.split(' → ').map(translate).join(' → ')
 return k.replace(/^Flags /,'Banderas ').replace(/^Safe /,'Seguras ').replace(/^Fruit /,'Fruta ').replace(/^Lives /,'Vidas ').replace(/ Bricks /,' Bloques ')
}
// Translate display values only. Game keys, saved progress and correct answers never change.
export function tr<T>(value:T):T{
 if(typeof value!=='string'||!value.trim())return value
 if(value.includes("Lost sailor")||value.includes("LOST SAILOR"))return (lang.getState().locale==='es'?translate(value):value.replace("Lost sailor","Skeleton").replace("LOST SAILOR","SKELETON")) as T
 if(value==='Minefield · Minesweeper'||value==='Orchard · Snake'){
   return (value.startsWith('Mine')?(lang.getState().locale==='es'?'Buscaminas':'Minesweeper'):(lang.getState().locale==='es'?'Serpiente':'Snake')) as T
 }
 if(lang.getState().locale==='en'){
   const names:Record<string,string>={"OCEAN: Whale song":"A DESPERATE WHALE CALF","THE BEGINNING":"ELECTRIFYING BEGINNINGS","BEGINNING":"ELECTRIFYING BEGINNINGS","THE ACADEMY":"EDUCATION","ACADEMY":"EDUCATION","DEVELOPER CITY":"CAREER JOURNEY","DEVELOPER-CITY":"CAREER JOURNEY"}
   return (names[value]??value.replaceAll('Developer City','Career Journey').replaceAll('The Academy','Education').replaceAll('TO DEVELOPER CITY','TO CAREER JOURNEY')) as T
 }
 if(value==='Archipelago master')return 'Maestría del archipiélago' as T
 if(value==='ANIMAL FRIEND')return 'AMIGO DE LOS ANIMALES' as T
 const k=value.trim().replace(/\s+/g,' ')
 const result=translate(k)
 return (result===k?value:value.replace(value.trim(),()=>result)) as T
}
