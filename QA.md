# Control de la candidata

Se probó el arranque en Chromium con WebGL por software. El recorrido automatizado cargó las cinco islas con desbloqueos simulados. También se mostró el panel de cierre. No equivale a resolver los retos a mano. La prueba web del CV verificó la flecha, el detalle de experiencia y la recuperación si no se descarga el módulo 3D.

## Pendiente antes de publicar

- Jugar desde un perfil vacío en ambos idiomas sin forzar logros. Resolver todos los minijuegos, repetirlos y verificar guardado, 100 % y reinicio.
- Probar colisiones a pie y conduciendo en pendientes y portales, transformaciones, salidas, ahogamiento, trajes, obstáculos, tentáculos y aparcamiento. Repetir con pestaña inactiva y menús abiertos.
- Revisar cinemáticas, final, música y transición de pistas en equipos reales. Validar iOS, Android, iPadOS, Safari y Firefox. Comprobar navegación con teclado y lector de pantalla.
- Medir FPS, memoria, tiempos de descarga y carga en hardware representativo. Revisar la tarjeta social y probar el mapa del sitio en el dominio público.

## Regresión de la RC.2

En Chromium, con instrumentación de prueba, se adelantó el reloj del render antes de abrir y cerrar el mapa. Al mover al jugador al mar se verificó la actualización de la posición, la visibilidad del arrecife, la orientación de la cápsula y la estabilización al mantener Espacio. Se comprobó también la lista con cinco trajes ocultos y la selección tras simular el desbloqueo del alien. Estos ensayos usan coordenadas y estados forzados. No sustituyen a una partida completa.

En npm test se cubren la convergencia a la superficie en seis frecuencias, la altura del terreno en torno al restaurante y el bloqueo de los cambios de traje desde el vehículo.

## Regresión de la RC.3

Se compararon 151 impactos verticales sobre la parte superior del ovni por encima del cilindro anterior, con la malla visible en Three.js y la colisión triangular en Rapier. La diferencia fue inferior a 0,001 unidades. npm test revisa el terreno de las tres casas, las reglas de oxígeno dentro y fuera del vehículo y la traducción del logro conservando la clave anterior.

## Regresión de la RC.4

Se contrastaron 51 impactos de Rapier con la superficie superior visible de la casa de Calamardo. Las pruebas automáticas ejercitan los ciclos de velocidad, la selección de destinos laterales con obstáculos y la reproducción con un doble de Audio, incluido un final de pista que llega después de cambiar de traje. Conviene comprobar el sonido y conducir en las cinco islas en hardware real.
