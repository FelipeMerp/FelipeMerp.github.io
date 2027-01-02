# Pruebas de Felipe’s Archipelago

## Pruebas automáticas

Con las dependencias instaladas, ejecuta `npm test`. La suite de [tests/verify.mjs](tests/verify.mjs) cubre, entre otros casos, el progreso entre islas, el catálogo de logros, los trajes, la respiración, los vehículos y la lectura de partidas guardadas.

Para probar los archivos que se publican en GitHub Pages, ejecuta `npm run build` y después `npm run preview`. Las comprobaciones de seguridad se describen en [SECURITY.md](SECURITY.md).

## Pruebas manuales

Usa un perfil de navegador aparte para probar una partida nueva sin borrar el progreso habitual. Repite el recorrido con una partida anterior para comprobar que se conservan los desbloqueos.

| Área | Comprobación |
| --- | --- |
| CV | Abrir el CV en ambos idiomas, consultar el detalle de una experiencia y descargar cada PDF. |
| Inicio | Entrar en la primera isla y comprobar que la música empieza al jugar. |
| Cinemáticas | Mantener Espacio para omitir una escena. El personaje debe seguir en el suelo. Soltar la tecla y volver a pulsarla para saltar. Repetir con el héroe para comprobar el vuelo. |
| Progreso | Completar los objetivos de las cinco islas, volver por los portales y repetir un reto. El logro obtenido debe contarse una sola vez. |
| Vehículos | Conducir por una pendiente, entrar en el agua y volver a tierra. Comprobar la transformación, el giro de las ruedas y la salida del conductor. |
| Océano | Probar el consumo de oxígeno a pie y dentro del vehículo. Comprobar el minimapa y el cambio de ambiente al salir a la superficie. |
| Pausa | Abrir el mapa o los ajustes y volver a la partida. Verificar que la cámara y el movimiento responden. |
| Pantalla táctil | Girar el dispositivo, correr sin soltar el mando, cerrar un aviso de logro y abrir un reto escrito. El teclado debe esperar a que se toque el campo. |
| Resumen | Completar el modo docente y revisar islas, logros, trajes y «Tiempo de juego» o «Play time». |
| Guardado | Recargar la página en el mismo navegador y comprobar el progreso. Repetir con el almacenamiento bloqueado y revisar el aviso de sesión temporal. |

Al comunicar un fallo, incluye la versión, el navegador, el dispositivo, la isla y los pasos para reproducirlo.
