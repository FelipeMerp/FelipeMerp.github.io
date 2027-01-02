# Felipe’s Archipelago

[Explorar el archipiélago](https://felipemerp.github.io/) · [CV en español](https://felipemerp.github.io/?cv=1&lang=es) · [CV in English](https://felipemerp.github.io/?cv=1&lang=en)

Soy Felipe Mérida Palacios, desarrollador de software y docente de informática. En este portfolio cuento mi trayectoria a través de cinco islas. El recorrido empieza reparando un circuito eléctrico y termina en un aula.

En cada isla hay retos relacionados con esa etapa de mi vida. Puedes seguir los objetivos de la historia o explorar por tu cuenta. Si prefieres ir directamente a mi experiencia, formación y datos de contacto, el CV está disponible en español e inglés y se puede descargar en PDF.

## Cómo jugar

En ordenador, elige **Explorar mundo 3D**. En móvil y tablet se abre primero el CV. Para jugar, pulsa **Explorar el mundo 3D** y gira la pantalla en horizontal. El juego requiere WebGL 2.

| Acción | Teclado y ratón |
| --- | --- |
| Moverse o conducir | W, A, S, D |
| Girar la cámara y ajustar el zoom | Arrastrar y usar la rueda |
| Interactuar | E |
| Saltar, subir al nadar u omitir una cinemática | Espacio |
| Activar o desactivar el vuelo del héroe | Espacio |
| Cambiar de velocidad | R |
| Abrir el mapa | M |
| Consultar habilidades, logros y trajes | K |
| Cerrar la ventana activa o pausar | Esc |

En pantalla táctil, mueve el mando izquierdo y arrastra sobre la escena para orientar la cámara. Usa dos dedos para ajustar el zoom. Los botones de la derecha cambian según la acción disponible.

El progreso se guarda en el navegador. Si cambias de dispositivo, perfil o dominio, la partida no se transfiere automáticamente. Puedes repetir los retos y consultar el tiempo de juego en el resumen final.

## Desarrollo local

El proyecto usa React, TypeScript y Vite. La escena 3D está hecha con Three.js y React Three Fiber. Rapier se encarga de las físicas.

Con Node.js 22.24.0 (ver [.nvmrc](.nvmrc)) y npm 10.9 o 11, ejecuta desde la raíz del repositorio

```sh
npm ci --ignore-scripts
npm audit signatures
npm run dev
```

Para ejecutar las pruebas y revisar la versión de producción en local

```sh
node tests/policy.mjs
npm test
npm run build
npm run preview
```

Las pruebas locales de la versión 1.0.3 se hicieron con npm 11.21.3. Para comprobar las políticas se necesita Python 3. En Actions se usa la versión de npm incluida con Node.js 22.24.0. Revisa las actualizaciones de Node.js junto con los flujos y el archivo `.nvmrc`.

## Publicación

El flujo [Publicar en GitHub Pages](.github/workflows/deploy.yml) comprueba las dependencias, ejecuta las pruebas y publica el contenido de `dist/` al actualizar `main` si la compilación y el análisis de CodeQL finalizan correctamente.

El dominio configurado es `https://felipemerp.github.io/`. Para publicar en otro dominio hay que ajustar el origen permitido en [vite.config.ts](vite.config.ts) y la comprobación correspondiente en [tests/security.mjs](tests/security.mjs).

[Pruebas](QA.md) · [Seguridad](SECURITY.md) · [Créditos y licencias](RECURSOS.md)
