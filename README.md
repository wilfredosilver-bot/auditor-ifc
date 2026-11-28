# Auditor IFC

Auditor IFC es una aplicación web estática para coordinadores BIM. Lee archivos IFC en el navegador y muestra un resumen del proyecto, elementos por categoría y nivel, y observaciones de información faltante. El archivo se procesa localmente en el navegador; no hay backend ni claves de API.

## Funciones

- Carga por botón o arrastrando un archivo `.ifc`.
- Resumen con nombre de proyecto, esquema IFC y total de elementos reconocidos.
- Tabla de elementos por categoría y nivel IFC.
- Observaciones por elemento: sin nivel, sin nombre, sin material o sin conjuntos de propiedades.
- Filtros combinables por nivel y por tipo de observación; el contador indica los elementos visibles.
- Indicador de calidad con el porcentaje de elementos sin observaciones: verde desde 90 %, amarillo entre 70 % y 89 %, y rojo por debajo de 70 %.
- Exportación CSV de las observaciones visibles, con separador punto y coma y codificación UTF-8 con BOM para Excel en español.
- Mensajes en español para archivo no seleccionado, extensión incorrecta, archivo vacío y modelo ilegible.
- La interfaz captura errores de lectura para mostrar un mensaje en lugar de dejar una página en blanco.

La lectura utiliza `web-ifc` **0.0.78**, fijado en el CDN jsDelivr. La librería y su WebAssembly se descargan desde el CDN al abrir la aplicación; hace falta conexión a internet.

## Ejecutar en local

`web-ifc` usa WebAssembly. Sirve los archivos con un servidor HTTP local en vez de abrir `index.html` directamente con `file://`.

Con Python instalado, abre una terminal en la carpeta del proyecto y ejecuta:

```bash
python -m http.server 8000
```

Luego visita [http://localhost:8000](http://localhost:8000) en el navegador. Si usas Windows y el comando `python` no está disponible, prueba `py -m http.server 8000`.

Para probar la auditoría, carga `datos/ejemplo-auditoria.ifc`. El archivo `datos/archivo-invalido.ifc` sirve para comprobar el mensaje de archivo ilegible.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube `index.html`, `styles.css`, `app.js`, `README.md` y la carpeta `datos`.
2. En el repositorio, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama principal y la carpeta raíz (`/`), y guarda.
5. Espera a que finalice la publicación y abre la URL que GitHub Pages muestra en esa sección.

La aplicación no requiere proceso de compilación. Mantén accesible la conexión al CDN para cargar `web-ifc` y el archivo WASM asociado.
