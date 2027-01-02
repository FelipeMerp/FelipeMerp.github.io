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

## Regresión de seguridad

- Guardar una partida en dos pestañas. Avanzar en una y luego en la otra. Comprobar que la pestaña desactualizada ofrece recargar y conserva el progreso más reciente.
- Probar una partida de una versión posterior que supere los 16 KiB. Comprobar que jugar en la sesión temporal conserva los datos originales. Simular un fallo de borrado y comprobar que el reinicio avisa sin recargar.
- Abrir el CV y el juego dentro de un marco en una página de prueba. Verificar que se ofrece abrir la web por separado o que el servidor bloquea el marco.
- En la compilación de producción, comprobar la consola al entrar al juego, cambiar de isla, bucear y volver al CV. Revisar la carga de modelos, fuentes, texturas, audio y el proceso de generación del arrecife.
- Probar un móvil con memoria limitada, la recuperación tras volver de segundo plano y el acceso al CV sin WebGL. Registrar dispositivo, navegador y versión si se observa un fallo.

## Pruebas de navegador

Tras compilar, ejecuta `node tests/browser.mjs` con Chrome instalado. En Linux se usa `/usr/bin/google-chrome`. Para otra instalación, define `CHROME_BIN` con la ruta del ejecutable. La prueba abre un servidor temporal en la interfaz local y comprueba el CV móvil en los dos idiomas, las respuestas de los PDF, la política de contenido del CV y la protección frente a marcos. Los flujos de compatibilidad y publicación ejecutan esta prueba. El registro indica la versión del navegador. Se comprueba la huella SHA-256 del contenido servido en cada idioma y se verifica que los marcos de la portada y del CV solo ofrezcan un enlace externo.

La prueba abre dos pestañas con el mismo almacenamiento. Cuando el juego indica WORLD READY en horizontal, la segunda pestaña escribe una partida de prueba con Web Locks. Al iniciar la partida en la primera pestaña, se comprueba que avisa del conflicto y conserva el registro nuevo. También recoge errores de JavaScript y violaciones de CSP durante el arranque 3D. El rendimiento en dispositivos físicos se revisa aparte.

El control de políticas necesita Python 3 y ejecuta los casos de prueba de `tests/test_sarif.py`. Para probar únicamente el lector, ejecuta `python3 -B tests/test_sarif.py` en Linux o `python -B tests/test_sarif.py` en Windows.
