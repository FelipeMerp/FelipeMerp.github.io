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

Usa la versión de Node.js indicada en `.nvmrc` y ejecuta estos comandos desde la raíz del proyecto.

```sh
node tests/security.mjs
npm ci --ignore-scripts --no-audit
npm audit signatures
npm audit --audit-level=moderate
npm audit --omit=dev --audit-level=moderate
node tests/policy.mjs
npm test
npm run build
node tests/security.mjs --dist
node tests/browser.mjs
```

La instalación omite los scripts de los paquetes. La compilación se ejecuta después de comprobar firmas, integridad y avisos de npm. Los avisos de gravedad moderada o superior bloquean el despliegue. El flujo de Pages espera también a CodeQL y detiene la publicación si falta el informe o contiene hallazgos. El control adicional de SARIF exige informes 2.1.0 de CodeQL con ejecuciones y resultados vacíos. Rechaza los fallos de ejecución, los errores de configuración y las categorías distintas de la prevista cuando se indica la categoría.

El archivo `tests/resources.json` contiene las huellas SHA-256 de los recursos. Para sustituir un recurso, revisa su procedencia y contenido antes de actualizar la huella correspondiente. El PDF en inglés conserva sus credenciales de contenido C2PA. El análisis comprueba su estructura y la identidad del archivo, sin validar la cadena de confianza C2PA.

## Configuración del repositorio

1. En **Settings → Pages**, selecciona GitHub Actions y mantén HTTPS obligatorio. En **Environments → github-pages**, permite desplegar únicamente la rama `main`, sin etiquetas.
2. En **Actions → General**, deja el token con lectura por defecto. Desactiva la opción que permite a Actions crear y aprobar solicitudes de cambios. Revisa cualquier cambio de permisos en los flujos antes de integrarlo.
3. En **Advanced Security**, comprueba el grafo de dependencias, las alertas de Dependabot y malware, las actualizaciones de seguridad, Secret scanning y Push protection. Activa los informes privados si están disponibles. El repositorio utiliza la configuración avanzada de CodeQL.
4. Se admiten envíos directos a `main` al tratarse de un proyecto personal con un único mantenedor. Mantén bloqueados el borrado de la rama y los envíos forzados. Las solicitudes de cambios son opcionales.
5. En **Actions → Compatibilidad → Run workflow**, selecciona `main`. El trabajo **history** revisa el historial disponible con patrones de credenciales. Se repite semanalmente. Revisa también las alertas de Secret scanning, incluidas las cerradas. Si se confirma una exposición, revoca o sustituye la credencial antes de limpiar el historial.

La detección por patrones tiene cobertura limitada. No incluyas credenciales en el código ni en el contenido de los archivos públicos.

## Alojamiento y aislamiento

El juego rechaza el inicio dentro de un marco. La política HTML limita los recursos al propio sitio y permite direcciones de datos y objetos para recursos del motor 3D. La compilación de producción excluye scripts y estilos en línea en el HTML. WebAssembly se utiliza para las físicas.

Para prohibir la incrustación desde la respuesta HTTP se necesita un servidor o proxy que permita definir cabeceras. [hosting/headers.conf](hosting/headers.conf) incluye un ejemplo para NGINX sobre HTTPS. GitHub Pages no aplica este archivo. Si se usa otro servidor, comprueba también la respuesta de error, los PDF y los modelos. Prueba los enlaces y las ventanas externas antes de activar políticas de aislamiento más restrictivas.

Los proyectos publicados bajo distintas rutas de un mismo origen comparten almacenamiento. Evita alojar código ajeno en ese origen. Para separar el portfolio, usa un dominio o subdominio exclusivo, actualiza el origen permitido en Vite y las pruebas, y revisa los enlaces absolutos. El progreso del navegador permanece asociado al origen anterior.

## Guardado y concurrencia

El tiempo de juego, las visitas y las cinemáticas vistas se incorporan al registro de la partida al guardar. Las preferencias de audio e idioma siguen siendo independientes. Las claves antiguas dejan de usarse tras la migración y el reinicio elimina los restos antes de borrar el registro principal.

Con Web Locks, las pestañas coordinan las escrituras y el reinicio bajo el mismo bloqueo. Si cambia la revisión, la pestaña desactualizada deja de guardar. Una lectura fallida también suspende las escrituras hasta recargar. Si el navegador rechaza el bloqueo de reinicio, se puede reintentar. En navegadores sin Web Locks, la comparación previa reduce los conflictos pero dos escrituras simultáneas aún podrían coincidir. Conviene jugar en una sola pestaña. El juego guarda el tiempo periódicamente y al ocultar o cerrar la pestaña. Un cierre abrupto puede interrumpir la última escritura pendiente.

## Revisión de cambios

Cada envío a `main` inicia la compilación y el análisis de seguridad. Antes de publicar, GitHub Pages espera a que se superen la validación de recursos, las auditorías de dependencias, las pruebas y CodeQL. Si algún control falla, el cambio permanece en `main` y la web conserva la última versión publicada. Revisa el registro del trabajo fallido y envía la corrección. Revisa con especial cuidado los cambios en flujos, pruebas, dependencias e inventario de recursos.

La validación de los recursos cubre todos los archivos de `public`. Los SVG se analizan como XML. Los modelos pasan por el validador de glTF y por controles de referencias, tamaños e índices. El adjunto C2PA autorizado tiene una huella independiente. Para renovar el PDF, revisa el adjunto y actualiza también la referencia de caché del CV. Las referencias de advertencias por modelo se encuentran en `tests/gltf-warnings.json`. Comprueba los motivos de cualquier aumento antes de actualizar la referencia.
