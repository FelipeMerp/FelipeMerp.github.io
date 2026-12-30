# Seguridad de la RC11

Base de la revisión: 322549f7c4f0a923dfb8dd3d05e0afff93a812e9 (RC10).

## Alcance

- SEC-01. Publicación deliberada del nombre, contacto y trayectoria en la web y los dos PDF. Se ha conservado por indicación del titular.
- SEC-02 y SEC-05. Las acciones usan SHA completos. El trabajo de compilación solo lee el repositorio y no conserva las credenciales de checkout. Solo el despliegue en main recibe escritura en Pages e id-token. El análisis separado tiene permisos específicos para publicar resultados de seguridad.
- SEC-03 y SEC-07. El adaptador de almacenamiento protege lectura, escritura, eliminación y acceso inicial. Si se bloquea, se mantiene el estado en memoria durante la página actual. La interfaz avisa al jugador. Una recarga puede perder esos cambios.
- SEC-04 y SEC-08. CSP local y política de referencia en las dos páginas. WebAssembly se permite sin autorizar evaluación arbitraria de JavaScript. Se mantienen los estilos en línea usados por React y Three.js. Los textos 3D se componen localmente sin importar scripts dinámicos de Troika. Se utiliza HTTPS en los créditos.
- SEC-06. Las partidas sin versión se migran al guardar. Se limitan el tamaño de las entradas, las islas, los trajes y los nombres de logros. Se eliminan duplicados, se recalculan contadores y se limita el destino según el progreso. Una versión futura se abre como sesión nueva sin sobrescribir la partida original. El reinicio manual sigue borrando el progreso.
- SEC-09. Se han retirado los campos de edición y XMP de los PDF. Los enlaces y el contenido visible se mantienen.
- SEC-10. Dependabot semanal para npm y Actions, revisión de dependencias en solicitudes de cambios, CodeQL, auditoría de npm y verificación de firmas. El control local comprueba el lock, los permisos, la CSP, formatos habituales de secretos y el contenido de dist. La detección por patrones tiene cobertura limitada.
- SEC-11 y SEC-12. El progreso y las respuestas son datos de una actividad educativa local. No se utilizan para conceder permisos ni emitir credenciales. Cualquier visitante puede inspeccionar los recursos y alterar su propia partida. Para confiar en resultados o mantener respuestas confidenciales se requiere una autoridad de servidor.
- SEC-13. Se omite el código de la credencial UCAV. Se mantienen la titulación, fecha, duración y créditos. La modificación no elimina versiones anteriores del historial ni copias publicadas.
- SEC-14. Los PDF se descargan públicamente. robots.txt solicita que no se rastreen los dos archivos. No es un control de acceso ni garantiza desindexación. La página del CV sigue siendo indexable.
- SEC-15. El worker del arrecife tiene tiempo máximo, validación de respuesta, cierre y recuperación con geometría reducida. Se mantienen el CV independiente, la pausa en segundo plano y la recuperación ante pérdida de contexto. Conviene realizar pruebas prolongadas en GPU reales.
- SEC-16. Solo se acepta el origen HTTPS previsto para la web. No guardar secretos en variables VITE_.

## Fuera del ZIP

Revisar en GitHub los permisos de Actions y del entorno github-pages, las reglas de main y la protección frente a borrados y pushes forzados. Activar HTTPS obligatorio, 2FA, Secret Scanning, Push Protection, Dependabot Alerts y actualizaciones de seguridad donde estén disponibles. Revisar aplicaciones, claves y tokens. Para el análisis avanzado de CodeQL evitar el conflicto con la configuración predeterminada. La revisión de dependencias necesita el grafo de dependencias habilitado.

La CSP HTML no puede imponer frame-ancestors ni cabeceras HTTP del servidor. Si se usa un proxy o un alojamiento con cabeceras configurables, aplicar las siguientes a nivel de respuesta, además de la política de recursos de index.html.

```http
Content-Security-Policy: frame-ancestors 'none'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
```

Para evitar indexación de PDF con un servidor configurable, enviar X-Robots-Tag: noindex en las dos respuestas PDF y permitir que el buscador las rastree retirando sus reglas Disallow. Verificar las cabeceras después de publicar. Las reglas de protección de la cuenta y del servidor no se cambian al extraer el ZIP.
