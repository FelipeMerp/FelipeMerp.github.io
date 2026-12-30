import {dives} from "./Ocean"
export const activities = [
  [
    "Electrical Workshop",
    "Light all five indicators. Each switch toggles its lamp and its immediate neighbours.",
  ],
  [
    "Algorithms Lab",
    "Sort the numbers in ascending order. Select the smallest remaining value each time.",
  ],
  [
    "Database Lab",
    "Run SELECT * FROM teams WHERE points >= 8 AND active = 1. Select the matching rows, then submit.",
  ],
  [
    "University of Córdoba",
    "Match each Computer Engineering subject to its tool.",
  ],
  ["The English Pub", "Remember the order, then serve each item in sequence."],
  [
    "International House Bristol",
    "Rebuild the sentence. Start with the capital letter and end with the full stop.",
  ],
  [
    "IES Juan de la Cierva",
    "Mark the class exercises. Choose the output for each snippet.",
  ],
  [
    "Dabo · Cyber Lab",
    "Spot the suspicious messages. Mark all attempts to steal personal data.",
  ],
  [
    "ITEC · DAW Campus",
    "Assemble the page from the outermost opening tag to the last closing tag. Put the heading inside the body.",
  ],
  [
    "Minefield · Minesweeper",
    "8 × 8 · 10 mines. Reveal all safe tiles. Right-click to flag a suspected mine.",
  ],
  [
    "Orchard · Snake",
    "Use arrows or WASD to steer. Eat 8 fruits without hitting the walls or your tail.",
  ],
  [
    "Prism Break · Brick Breaker",
    "Move the paddle with the mouse or arrow keys. Clear all bricks with three lives.",
  ],
  [
    "Sun · Solar relay",
    "Capture three pulses as the sun moves through the green band.",
  ],
  [
    "Moon · Phase finder",
    "Identify four lunar phases as seen from the northern hemisphere.",
  ],
  [
    "Krypton · Crystal echo",
    "Watch the five flashes and repeat the sequence. A crystal can flash twice.",
  ],
 dives[0].slice(0,2),
 ["Shipwreck · Salvage","Turn each compass clockwise by clicking it. Recreate the course recorded in the log."],
 ["Treasure chest · Jeweller’s lock","Count the symbols in the inventory. Click the three dials to match each symbol’s count."],
 ["Lost sailor · Bone pairs","Find the four matching pairs. Select a new tile after a mismatch to continue."],
 ...dives.slice(1).map(a=>a.slice(0,2))
];
export type Badge=[string,string,string,string,string,string]
export const main:Badge[]=[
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
