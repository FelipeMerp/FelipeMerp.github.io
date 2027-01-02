# Felipe’s Archipelago · v1.0.0-rc.15

Usa Node 22.12 o posterior. Extrae el ZIP en una carpeta nueva. Desde la carpeta donde está package.json ejecuta:

```sh
npm ci
npm test
npm run dev
```

Para generar la web estática ejecuta `npm run build` y para probarla localmente `npm run preview`. Publica dist en la raíz del sitio. Conserva el mismo origen y perfil del navegador para mantener el progreso de versiones anteriores.

## Acceso directo

- `/?cv=1&lang=es` y `/?cv=1&lang=en` cargan el CV sin Three.js ni audio. En móvil y tablet se usa la vista de CV por defecto. La flecha aparece después de desplazarse 260 px.
- Los PDF originales en español e inglés están en public. El CV web incluye más formación y los detalles de cada curso.
- En PC, K abre habilidades, progreso, logros y trajes. M abre el mapa. El minimapa mantiene el norte arriba. El triángulo indica el rumbo, el punto coral indica el vehículo, el turquesa indica el acceso y el dorado indica secretos resueltos.
- WASD para moverse, R para cambiar de velocidad, E para interactuar. Espacio salta, asciende al nadar o conmuta el vuelo del héroe. El modo estatua no salta. Arrastra para girar la cámara y usa la rueda para acercarla.
- El progreso global cuenta los logros del catálogo sin duplicar los trajes e islas que también tienen logro. El cierre narrativo se activa al completar el modo docente. Los retos pueden repetirse.

## Publicación

El origen de publicación predeterminado es https://felipemerp.github.io/. La compilación rechaza otros valores de VITE_SITE_URL. Si se cambia de dominio, hay que actualizar la lista de orígenes permitidos en vite.config.ts y su prueba. No incluyas secretos en variables VITE_.

Revisa el correo y teléfono incluidos en ambos idiomas antes de publicar. Consulta RECURSOS.md para revisar atribuciones y licencias.

## Pruebas

npm test comprueba el banco de preguntas, el estado de las cinco islas, los bloqueos, trajes, respiración, guardado y la búsqueda de orilla. No simula una partida completa ni mide FPS. Ver QA.md.

## Cambios de la RC.2

Pulsa R una vez para activar el modo rápido y de nuevo para volver a la velocidad normal. En Habilidades → Trajes puedes equipar un traje disponible al pulsar su fila. Para hacerlo desde el coche, primero debes bajarte.

La posición del minimapa se actualiza aunque se reinicie el reloj de renderizado al cerrar un panel. El arrecife y el ambiente submarino siguen la posición física del personaje. La cápsula se inclina con el nado y Espacio mantiene una altura estable al llegar a la superficie. También se han ajustado el apoyo del restaurante, las caricias, las piernas de Sans en el Mustang y la pista musical del héroe.

## Cambios de la RC.3

El ovni usa las superficies del modelo para las colisiones. Las tres casas submarinas comparten un terreno plano. El logro «Un ballenato desesperado» conserva su identificador de guardado. Dentro del Mustang y del Boatmobile tienes aire ilimitado con cualquier traje. Al bajar, recuperas las reglas de respiración de tu traje con la reserva llena.

## Cambios de la RC.4

Con el traje normal a pie, R alterna entre caminar y correr. Con los otros cinco trajes y al conducir, R recorre tres modos (normal, rápido y mega turbo). El tercero se mantiene sin sujetar la tecla. El vuelo también admite las tres velocidades.

Cada vez que te equipas como héroe o alien se reproduce su pista una vez. Al terminar vuelve la música normal en bucle sin cambiar el traje. Los peatones se apartan del vehículo buscando espacio libre fuera de los edificios. La casa de Calamardo utiliza el relieve del modelo para la colisión del tejado. El logro UN BALLENATO DESESPERADO conserva su clave de guardado.

## Corrección de despliegue RC.4.1

Se ha regenerado el bloqueo de la dependencia @rolldown/pluginutils a partir del registro oficial. Usa Node.js 22 (22.12 o posterior) y npm ci. Si ya tienes la RC.4 en GitHub, únicamente necesitas actualizar package.json, package-lock.json y src/App.tsx para esta corrección. README.md y QA.md documentan la revisión. Mantén tu workflow actual con Node.js 22 y conserva .github.

## RC.5 · Conducción

Los dos vehículos usan apoyo en cuatro puntos, anticipación de pendiente y suspensión amortiguada. En una rampa con velocidad suficiente, el coche conserva el impulso al coronar. La RC.6 reduce el tiempo en el aire y permite corregir el rumbo y frenar durante el salto. La velocidad objetivo del mega turbo permanece en 31 unidades por segundo. El control de aceleración con R se mantiene.

## RC.6

En el aire, usa A o D para girar y la dirección contraria al avance para frenar. El coche se mantiene más cerca del terreno y cae algo más despacio en el agua. La cabecera del CV móvil permite saltar entre las nueve secciones e indica la sección actual al desplazarte.

## RC.7

El curso de dislexia de la UCAV aparece en Cursos y certificaciones. Ambos botones PDF descargan los documentos originales de diciembre de 2026. La transformación del vehículo emite 11 520 partículas en ambos sentidos durante 1,3 segundos.

## RC.8 · Final UX & Stability

- Esc abre la pausa durante la exploración. En una ventana, Esc cierra primero la ventana. Desde la pausa se pueden consultar los controles, el mapa y los ajustes, volver a la portada o reanudar el juego.
- Los objetivos de capítulo incluyen una lista de tareas. Las interacciones se distinguen mediante etiquetas de texto y color. R indica el siguiente nivel de velocidad.
- Si fallas en una oficina verás una explicación sobre la experiencia de Felipe. Puedes volver a intentarlo sin perder el progreso.
- El resumen final indica islas, trajes, logros y tiempo activo desde la RC8. El logro número 55 se concede automáticamente al tener los otros 54, también en partidas anteriores.
- El idioma del enlace tiene prioridad sobre la preferencia guardada. En la primera visita, un navegador en español abre la web en español. Los demás usan inglés.
- Se mantienen los archivos PDF de la RC7. La publicación en Pages utiliza el flujo actualizado del repositorio y ejecuta npm test antes de compilar.

## RC.9

- En vuelo se ocultan y bloquean las acciones de sentarse y acariciar. Al desactivar el vuelo se recuperan los controles de proximidad.
- Pulsa un aviso de logro para consultar su descripción. Se puede cerrar con Esc, con la cruz o pulsando fuera. Los avisos esperan a que se cierre el reto y se muestran de uno en uno.

## RC.10

Las tres ruedas del Boatmobile giran en función del desplazamiento. La hélice de popa invierte el giro en marcha atrás. Ambas animaciones se detienen al parar. Se conserva el modelo GLB original.

## RC.11 · Seguridad

Se mantiene el CV público y descargable en los dos idiomas. La aplicación puede continuar sin almacenamiento persistente. Las partidas anteriores se validan y se migran al guardar. Consulta SECURITY.md para ver el alcance y las opciones de GitHub que se configuran fuera del proyecto.

Antes de publicar ejecuta, con Node.js 22, `node tests/security.mjs`, `npm ci`, `npm test`, `npm run build` y `node tests/security.mjs --dist`. El flujo de Pages ejecuta además la auditoría npm y la verificación de firmas.

## RC.12 · Dependency Update & Compatibility

Incluye las versiones propuestas en las PR #1 a #8 sobre la RC11. Para actualizar una copia de RC11 conserva la carpeta .git y copia el contenido del ZIP, incluida .github. Usa npm ci con Node 22.12 o posterior. No hace falta fusionar las propuestas antiguas para incorporar esas mismas versiones.

El flujo Compatibilidad ejecuta instalación, pruebas y compilación en cada pull request hacia main. Solo recibe acceso de lectura. Puedes probarlo también desde Actions → Compatibilidad → Run workflow. Para convertir el resultado en requisito de fusión, configura la regla de rama correspondiente en GitHub después de la primera ejecución. El flujo de Pages sigue separado.

La biblioteca de texto de Drei se unifica con la de App mediante overrides. Al actualizar Drei, verifica la configuración de los textos en el navegador y la política CSP. Consulta QA.md para el detalle de las pruebas.

## RC.14 · Juego táctil

En móviles y tablets la entrada sigue siendo el CV. Pulsa Explorar el mundo 3D y gira el dispositivo en horizontal. Si la pantalla no gira, revisa el bloqueo de orientación del sistema. La vista vertical interrumpe el mundo 3D hasta que vuelvas a horizontal. Desde Pausa puedes volver al CV.

- Mueve el mando izquierdo para caminar, conducir, girar o retroceder. Arrastra la escena para orientar la cámara y usa dos dedos sobre la escena para cambiar el zoom.
- Usa los botones de la derecha para cambiar de velocidad, interactuar y saltar. Mantén Subir para nadar o toca Volar para alternar el vuelo del héroe. Los botones dependen del traje y de la acción disponible.
- Desliza sobre Serpiente, arrastra la pala en el juego de ladrillos y alterna Abrir / Marcar en Buscaminas.
- La vista táctil usa calidad media con resolución adaptable y sin sombras dinámicas. La música empieza al tocar Jugar. Usa el icono de las esquinas para activar la pantalla completa si el navegador lo permite. Requiere WebGL 2. El CV sigue disponible al margen del juego.
