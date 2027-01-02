# Seguridad

## Comunicar una vulnerabilidad

Si encuentras un problema de seguridad en Felipe’s Archipelago, escribe a [felipemerp97@gmail.com](mailto:felipemerp97@gmail.com) con el asunto «Seguridad de Felipe’s Archipelago».

Indica la página afectada, el navegador, los pasos para reproducir el problema y el impacto observado. Omite contraseñas, tokens y datos personales de terceros. Evita publicar detalles sensibles en una incidencia abierta mientras se revisa el aviso.

## Datos públicos y partidas

El portfolio y las dos versiones del CV en PDF son públicos. Incluyen mi trayectoria y mis datos de contacto. Las instrucciones de `robots.txt` para los PDF orientan a los rastreadores, pero cualquier persona con el enlace puede descargar los documentos.

El juego guarda el progreso y las preferencias en el navegador. Si el almacenamiento está bloqueado, los cambios se conservan en memoria durante la sesión y pueden perderse al recargar la página.

Al leer una partida, la aplicación comprueba el formato, limita el tamaño de las entradas y valida las islas, los trajes y los logros. Si encuentra un formato de una versión posterior, evita sobrescribir la partida al guardar automáticamente.

Los retos se resuelven en el dispositivo. Sus respuestas y el progreso pueden inspeccionarse o modificarse localmente. Los logros solo tienen valor dentro del juego.

## Aplicación y despliegue

- Las páginas HTML definen una política de seguridad de contenido y una política de referencia. Los modelos, las fuentes y el audio se sirven desde el propio sitio.
- La configuración de Vite valida el origen de publicación. Las variables con prefijo `VITE_` pueden quedar expuestas en la compilación y deben contener únicamente valores públicos.
- El [flujo de publicación](.github/workflows/deploy.yml) separa la compilación del despliegue. El primer trabajo tiene acceso de lectura al repositorio. El segundo recibe los permisos de publicación en Pages y de emisión del token de identidad.
- [Dependabot](.github/dependabot.yml) revisa las dependencias de npm y GitHub Actions. El [flujo de seguridad](.github/workflows/security.yml) incluye el análisis de código y la revisión de dependencias.

## Comprobaciones locales

```sh
node tests/security.mjs
npm ci
npm test
npm run build
node tests/security.mjs --dist
```

Estas comprobaciones revisan el archivo de bloqueo de npm, los permisos de los flujos, las políticas HTML y los archivos de la compilación. La búsqueda de credenciales detecta patrones conocidos y tiene cobertura limitada. La configuración de la cuenta, las reglas de la rama y las cabeceras HTTP del alojamiento se revisan por separado.
