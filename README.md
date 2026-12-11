# Currículum 3D interactivo

Una web de una sola página: un personaje 3D con pegatinas en la cara. Al pulsar una pegatina, el personaje gira y salta, y aparece una tarjeta con esa parte de tu currículum (formación, experiencia, proyectos...).

Todo está en `index.html`. Usa **Three.js 0.170** (3D) y **GSAP 3.12** (animaciones), cargados desde CDN, así que no hay que instalar nada.

## Probarlo en tu ordenador

Abre una terminal en esta carpeta y lanza un servidor estático (abrir el archivo con doble clic no basta para cargar un `.glb`):

```bash
npx serve .
# o bien
python3 -m http.server 8000
```

Después abre la dirección que te indique (por ejemplo `http://localhost:8000`).

## 1. Cambiar los textos del CV (sin tocar código)

Todos los textos están en `datos.json`, y se editan con **`editor.html`**:

1. Abre `https://liunotanangel.github.io/curriculum/editor.html`.
2. La primera vez, despliega «Conexión con GitHub» y pega un token *fine-grained* con permiso **Contents: Read and write** solo sobre este repositorio. El editor explica cómo crearlo.
3. Cambia tu nombre, la cabecera y cada pegatina: título, color, forma, dibujo, animación, frase de entrada y elementos. Los elementos se pueden añadir, reordenar y borrar.
4. A la derecha ves la vista previa con tus cambios.
5. Pulsa **Guardar en GitHub**. El editor hace un commit de `datos.json` y GitHub Pages publica la web en uno o dos minutos.

El token se guarda solo en tu navegador, y solo si marcas «Recordar en este navegador». Sin token, el editor no puede guardar nada, aunque cualquiera pueda abrir la página.

Si prefieres editar `datos.json` a mano, cada elemento admite:
- `t` título, `m` lista de datos pequeños (lugar, fechas), `p` párrafo.
- `tags:["React","Blender"]` etiquetas.
- `link:"https://..."` y `txt:"texto visible"` para enlaces.

Los `id` de las secciones (`sobre-mi`, `formacion`...) deben coincidir con los objetos `sticker_<id>` del modelo; no los cambies.

## 2. Poner tu propio modelo 3D

1. **Crea el personaje.** En Blender, o con VRoid Studio y luego retocado en Blender. Para un aspecto "de dibujos", usa colores planos y un sombreado toon.
2. **Añade las pegatinas** como objetos separados pegados a la cara (un plano con la imagen de la pegatina). Ponles de nombre `sticker_` + el `id` de la sección:
   `sticker_sobre-mi`, `sticker_formacion`, `sticker_experiencia`, `sticker_proyectos`, `sticker_habilidades`, `sticker_contacto`.
3. **Animaciones (opcional).** Crea acciones en Blender o descárgalas de Mixamo. Llama `Idle` a la de reposo (se repite en bucle). Para que una sección lance su propia animación, ponle a la acción el mismo nombre que su `anim` (por ejemplo `saludo`), o añade `clip:'NombreDeTuAccion'` en la sección.
4. **Exporta** desde Blender: *Archivo → Exportar → glTF 2.0*, formato **glb**, con "Animación" activado.
5. Guarda el archivo junto a `index.html` (por ejemplo `modelo/liu.glb`) y edita `CONFIG`:

```js
const CONFIG = {
  modelUrl: 'modelo/liu.glb',
  altura: 3.2,              // el modelo se escala a esta altura
  prefijoPegatina: 'sticker_',
  clipReposo: 'Idle',
  giroTarjeta: 0.55         // cuánto se gira hacia la tarjeta
};
```

Si el hueso o el objeto de la cabeza se llama `Head`, la cabeza seguirá al ratón y podrá asentir. Si el GLB no carga, la página vuelve sola al personaje de ejemplo (mira la consola del navegador para ver el motivo).

Consejo: mantén el `.glb` por debajo de unos 5 MB (texturas de 1024 px y la compresión de glTF-Transform o gltf.report) para que cargue rápido en el móvil.

### Tu modelo actual (`modelo/liu.glb`)

Viene de Hunyuan3D: es una sola malla con textura, en la que tú y la silla gaming estáis fundidos en una pieza. La preparé así con `herramientas/preparar-modelo.mjs`:
- La cabeza (con los cascos) está separada en un objeto `Head`, así puede seguir al ratón y asentir.
- Las 6 pegatinas son objetos vacíos `sticker_<id>` hijos de `Head`. La web dibuja la pegatina en cada uno, mirando hacia su eje +Z. Para moverlas, abre el `.glb` en Blender, mueve o gira los vacíos y vuelve a exportarlo.
- Quité la textura de metal y rugosidad (pesaba 1,8 MB y oscurecía el modelo). El archivo pasa de 3,4 MB a 2,1 MB.
- Guiño: al pulsar una pegatina, un párpado (objeto vacío `guino` en la cabeza, arriba del ojo derecho de la pantalla) baja y sube. Su tamaño y color están en `CONFIG.guino`.
- Cejas: las borré de la textura y ahora son cejas 3D (objetos vacíos `ceja_izq` y `ceja_der`; su escala es el ancho y el alto). Al guiñar, una baja y la otra sube, y de vez en cuando las levanta solo. El color está en `CONFIG.colorCejas`.
- Retoqué los ojos en la textura (`herramientas/textura-ojos.jpg`): pupilas más anchas, centradas y con brillo.
- El corte de la cabeza va justo bajo la barbilla. `CONFIG.movCabeza` está a 0 (cabeza quieta), porque al girarla se ve el corte. Si quieres que siga un poco al ratón, prueba con 0.2.

Al ir sentado y en una sola pieza, el cuerpo no tiene esqueleto. Las animaciones son el giro en la silla, el salto y el gesto de asentir; no puede saludar con la mano. Para tener brazos animados, genera el personaje **de pie, en pose de T y sin silla**, súbelo a Mixamo para el autorigging y exporta desde Blender con las acciones `Idle`, `saludo`, etc.

## 3. Cambiar el aspecto

- Colores y tipografías: variables al principio del `<style>` (`--bg`, `--ink`, `--pink`, `--blue`).
- Nombre y subtítulo: el bloque `<header>` del HTML.
- Quita la línea "Contenido de ejemplo" (`<p class="note">`) cuando pongas tus datos reales.

## 4. Publicarlo gratis

- **GitHub Pages:** sube `index.html` (y tu carpeta `modelo/`) a un repositorio, y en *Settings → Pages* elige la rama `main`. Tu web quedará en `https://tu-usuario.github.io/nombre-del-repo/`.
- **Netlify o Vercel:** arrastra la carpeta a su panel y listo.

## Cómo funciona por dentro

- **Raycasting** (`THREE.Raycaster`): al mover o pulsar el ratón se lanza un rayo desde la cámara; si toca un objeto con `userData.seccion`, es una pegatina.
- **Coreografía** (`coreografia()`): una línea de tiempo de GSAP que aplasta, hace saltar y girar al personaje, y opcionalmente saluda o asiente.
- **Cámara** (`calcVista()`): al abrir una tarjeta, la cámara se desplaza para que el personaje quede a un lado (abajo en el móvil).
- **Accesibilidad:** los botones de abajo abren las mismas tarjetas, y se puede usar el teclado (Tab, flechas ← → y Escape).
