// Activities 16–18 retain their identifiers and saved titles.
export const dives=[
 ["Thalia · Theatre masks","Repeat the five masks in order. Select Ready to hide the sequence.","Talía · Máscaras de teatro","Repite las cinco máscaras en orden. Pulsa Listo para ocultar la secuencia."],
 ["Kraken · Untangle","Free all eight arms. Each tap toggles an arm and its two neighbours. Turn all rings turquoise.","Kraken · Desenredo","Libera los ocho brazos. Cada toque cambia un brazo y sus dos vecinos. Pon todos los anillos en turquesa."],
 ["Trident · Tidal lock","Light the three prongs. Tap 1, then 2, then 3. A wrong tap lets you try again.","Tridente · Mareas","Ilumina las tres puntas. Pulsa primero el 1, después el 2 y por último el 3. Puedes volver a intentarlo sin perder el progreso."],
 ["Stone house · Clarinet","Play the notes in the order shown. Use the coloured keys below.","Casa de piedra · Clarinete","Toca las notas en el orden indicado con las teclas de colores."],
 ["UFO · Signal repair","Restore the four broken signals. Rotate each antenna until its arrow points to the centre.","OVNI · Reparación de señal","Recupera las cuatro señales. Gira cada antena hasta que su flecha apunte al centro."],
 ["Rock house · Hideaway","Follow the star as the rocks swap positions. Choose its hiding place.","Casa roca · Escondite","Sigue la estrella mientras cambian las rocas. Elige su escondite."],
 ["Pineapple · Harvest","Pick the six pineapples without touching a pufferfish.","Piña · Cosecha","Recoge las seis piñas sin tocar un pez globo."],
 ["Krusty Krab · Lunch rush","Build the order from left to right.","Crustáceo Cascarudo · Hora punta","Prepara el pedido de izquierda a derecha."],
 ["Chum Bucket · Formula","Fill the tank to exactly 11 units. Overflow drains it.","Chum Bucket · Fórmula","Llena el depósito hasta 11 unidades exactas. Si te pasas se vacía."]
]
export const newSites=[
 ['thalia',-55,-67,5,15],['kraken',23,62,11,19],['trident',-32,81,5,20],
 ['moai',74,43,8,21],['ufo',-57,33,12,22],
 ['patrick',79,34,6.4,23],['pine',69,52,10,24],
 ['krab',-23,-80,10,25],['chum',27,-81,10,26]
] as const
export const sites=[[0,-89,8],[56,-67,8],[65,-11,3],[-65,-11,3],...newSites.map(([,x,z,size])=>[x,z,size*.65])]
export const oceanKeys=['OCEAN: Whale song',...['Shipwreck · Salvage','Treasure chest · Jeweller’s lock','Lost sailor · Bone pairs',...dives.map(a=>a[0])].map(a=>'ARCADE: '+a)]
