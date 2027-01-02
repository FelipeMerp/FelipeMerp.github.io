# Control de calidad · v1.0.0

La versión estable conserva el código de juego y los recursos de la RC15. Los resultados históricos y las pruebas manuales pendientes se detallan a continuación.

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

## Regresión de la RC.4.1

Corrección de instalación en GitHub Pages. Se consultó el metadato `dist.integrity` de `@rolldown/pluginutils@1.0.0-rc.4` directamente en https://registry.npmjs.org/ y se descargó el tarball oficial (6216 bytes). Su SHA-512 coincide con el metadato del registro y con el hash que GitHub Actions recibía. Se regeneró mediante npm la entrada de bloqueo conservando las versiones de todas las dependencias.

- SHA-512 anterior: `eybk3TjzzzV97Dlj5c+XrBFW57eTNhzod66y9HrBlzJ6NsCrWCp/2kaPS3K9wJmurBC0Tdw4yPjXKZqlznim3Q==`
- SHA-512 oficial comprobado: `1BrrmTu0TWfOP1riA8uakjFc9bpIUGzVKETsOtzY39pPga8zELGDl8eu1Dx7/gjM5CAz14UknsUMpBO8L+YntQ==`

Node 22.24.0, instalación desde una caché vacía, pruebas automáticas y compilación de producción realizadas localmente. La corrección no altera el estado persistido ni los recursos. Se conserva el YAML actualizado por Felipe en su repositorio. La publicación en GitHub Actions aún debe ejecutarse allí.

## RC.5 · Pruebas de conducción

npm test incluye una simulación con Rapier a 60 pasos por segundo. Mide el desplazamiento real del vehículo con mega turbo en una recta sumergida y en dos rampas del 15 %, una en seco y otra sumergida. Comprueba el número de despegues, la diferencia de tiempo en el aire y el aterrizaje. Son pistas sintéticas. Queda por probar el recorrido completo en cada isla, incluidos los cambios de vehículo y las colisiones con obstáculos en pendientes.

## RC.6

La prueba de rampas del 15 % comprueba que el vehículo despega una vez y aterriza en menos de medio segundo. También se comprueban giros en ambos sentidos, frenado en el aire y pendientes submarinas del 8 % y del 35 %. Las simulaciones no cubren todos los accidentes del terreno de cada isla.

## RC8

- Node 22.24.0, npm ci con caché local e integridad del lock, npm test y npm run build.
- Verificación de las claves de progreso, 55 logros únicos, idiomas, cabeceras PDF, pausa del audio, movimiento, oxígeno, conducción y 80 variantes de preguntas.
- Chromium con renderizado por software para la interfaz del juego. Se inyectaron estados de prueba para probar el fallo de CTI y el resumen con los logros completos. El tiempo acumulado anterior a la RC8 no se puede recuperar.
- Navegación táctil emulada en 320×600, 390×844, 768×1024 y 1024×768.
- Pendiente de validación externa: despliegue en GitHub Actions, sesión prolongada con GPU física, recorrido manual de todos los retos y prueba con usuarios nuevos.

## RC11

- Verificar la inicialización sin almacenamiento, las partidas heredadas, manipuladas o incompatibles y los fallos por cuota mediante npm test.
- Ejecutar node tests/security.mjs antes de compilar y node tests/security.mjs --dist después.
- Comprobar el arranque en navegador con almacenamiento denegado, el idioma del CV, las dos descargas, el mundo 3D, el worker de vegetación y la carga del MP3 local.
- Confirmar que otra configuración de VITE_SITE_URL interrumpe la compilación.
- Los flujos remotos, los permisos de la cuenta y las cabeceras finales necesitan comprobación en GitHub después de publicar.

## RC12 · Dependencias y compatibilidad

Base RC11, commit 66689e6943c8537f58590849bcdb898f13887eef. Se aplicó la diferencia de cada propuesta por separado y se compararon los archivos resultantes con los identificadores de GitHub.

| PR | Versión | Resultado local |
|---|---|---|
| 1 | checkout 7.0.1 | SHA oficial, action.yml y validación de seguridad |
| 2 | setup-node 7.2.0 | SHA oficial, action.yml y validación de seguridad |
| 3 | dependency-review-action 5.0.1 | SHA oficial, action.yml y validación de seguridad |
| 4 | troika-three-text 0.54.0 | Tests y build correctos. Se unifica la copia de Drei para aplicar useWorker a la misma instancia |
| 5 | Vite 8.4.6 | Build correcto. Los tests necesitaban esbuild, añadido como dependencia directa de desarrollo en la versión anterior 0.28.2 |
| 6 | three y @types/three 0.188.0 | Tests y build correctos |
| 7 | Zustand 5.1.1 | Tests y build correctos |
| 8 | TypeScript 7.1.2 | Tests correctos. TS2882 al compilar CSS, resuelto con vite/client. Compilación repetida correctamente |

Las versiones combinadas se probaron en Node 22.24.0. El banco de pruebas importa Three.js como módulo ES. npm audit completo y de producción sin vulnerabilidades detectadas. 136 firmas verificadas y 49 attestations en Linux.

Chromium con renderizado por software en desarrollo y producción, almacenamiento denegado, vista móvil, cambio de idioma, descarga de los dos PDF, arranque de la primera isla, interfaz, worker y petición del audio local. Sin errores de consola ni infracciones CSP en este recorrido. Persisten avisos de tamaño de bundle y de APIs obsoletas de Three.Clock e inicialización de Rapier.

Validación estática de los tres workflows y los parámetros de las acciones. Falta su ejecución remota en GitHub y un recorrido visual completo de las cinco islas en hardware real.

## RC13

Probar el CV en vertical, el giro antes de cargar el mundo, la vuelta a vertical durante la partida y la reanudación. Verificar el joystick junto al arrastre de cámara, la liberación de botones al abrir paneles, el zoom con dos dedos y el cambio de botones según el traje. Revisar cables, Serpiente, ladrillos y banderas del Buscaminas. En PC confirmar que la entrada principal continúa abriendo el mundo con teclado y ratón.

Las pruebas de navegador realizadas con Chromium y controles táctiles emulados no certifican el rendimiento de dispositivos físicos ni el comportamiento de Safari iOS.

## RC14 · Controles táctiles
- En horizontal, mantener el joystick hacia arriba y pulsar Correr con otro dedo. Comprobar que la velocidad cambia una sola vez por toque.
- Abrir y salir de pantalla completa, comprobar la X de un logro y abrir su descripción tocando la tarjeta.
- Probar una respuesta escrita sin teclado inicial y volver a probar con el teclado abierto manualmente.
- Verificar música al pulsar Jugar, silencio en CV, pausa y cambios de traje. Probar también en dispositivos físicos con y sin soporte de pantalla completa.

## RC15 · Teclado en cinemáticas
- Mantener Espacio al omitir una introducción y comprobar que el personaje sigue en el suelo. Soltar y volver a pulsar para saltar.
- Repetir con el héroe y verificar que omitir no activa el vuelo.
- La prueba de regresión de npm test comprueba el consumo del evento inicial y sus repeticiones, la siguiente pulsación y la pérdida de foco.
- Se selecciona PCF explícitamente. Se recalcularon los límites de los glifos de Font Awesome 4.7 conservando contornos y métricas.
