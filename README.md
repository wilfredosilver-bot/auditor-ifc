# Auditor IFC

## Demo en línea

Prueba Auditor IFC en [https://wilfredosilver-bot.github.io/auditor-ifc/](https://wilfredosilver-bot.github.io/auditor-ifc/).

## Datos de ejemplo

La carpeta `datos` contiene tres archivos para probar la carga y la auditoría:

- `ejemplo-auditoria.ifc`: modelo IFC4 ficticio con 12 elementos en dos niveles. Incluye cuatro elementos con errores intencionales: el muro `W-02` (ID 21) no tiene nombre; la losa de cimentación (ID 22) no tiene material; la columna `C-01` (ID 23) no tiene conjunto de propiedades; y la viga (ID 31) no tiene nivel asignado ni conjunto de propiedades. Úsalo para comprobar el resumen, la tabla por nivel, las observaciones, los filtros y la exportación CSV.
- `archivo-invalido.ifc`: texto que no contiene un modelo IFC legible. Úsalo para verificar el mensaje de error al procesar un archivo corrupto o ilegible.
- `prueba-extension-incorrecta.txt`: archivo de texto con extensión distinta de `.ifc`. Úsalo para comprobar que la app rechaza la extensión antes de intentar leer el contenido.

Auditor IFC es una aplicación web estática para coordinadores BIM. Lee archivos IFC en el navegador y muestra un resumen del proyecto, elementos por categoría y nivel, y observaciones de información faltante. El archivo se procesa localmente en el navegador; no hay backend ni claves de API.

## Funciones

- Carga por botón o arrastrando un archivo `.ifc`.
- Resumen con nombre de proyecto, esquema IFC y total de elementos reconocidos.
- Tabla de elementos por categoría y nivel IFC.
- Observaciones por elemento: sin nivel, sin nombre, sin material, material sin nombre o sin conjuntos de propiedades.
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
