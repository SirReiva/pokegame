# NewPoke · demo técnica de modelos 3D, cámara y multijugador local

Demo jugable en navegador que mezcla un **mapa 3D** con **Pokémon animados como modelos 3D (GLB)** y **multijugador local de 1 a 8 jugadores en splitscreen**. Cada personaje es un cuerpo 3D con sombra de contacto, colisión y una cámara orbital a **45°** por jugador.

El objetivo no es un juego completo, sino validar la técnica: motor 3D imperativo con PlayCanvas, UI en React y un pipeline de assets reproducible.

## Stack

- **React 19** + **TypeScript 7** + **Vite**: HUD, menús y pantallas.
- **wouter**: router mínimo para el flujo entre menú, configuración y partida.
- **Tailwind CSS 4** (plugin de Vite): utilidades en los componentes y tokens de diseño en `src/index.css`.
- **PlayCanvas 2.24**: render 3D, cámara, luces, sombras, mundo y animación de esqueletos.
- **Wails v3** (opcional): empaqueta el mismo frontend como app de escritorio para Windows y Linux.
- **GLB**: un modelo por especie en `public/models/`, con sus clips de espera, movimiento, ataque, daño y debilitado.
- Sin framework de UI 3D: React nunca toca la escena; habla con `Game` mediante callbacks.

## Modelos 3D en partida

El cuerpo de cada Pokémon se dibuja con su GLB. Las animaciones usan la **duración real de los clips** del modelo y los montajes de habilidad declaran su propio `hitAt`; el manifiesto de Pokémon solo aporta el tamaño de referencia del cuerpo y los retratos del HUD.

- El catálogo de especies jugables está en `src/game/modelCatalog.ts`.
- `src/game/model.ts` descarga el GLB, mapea sus clips a `idle`, `walk`, `attack`, `hurt`, `faint`... y calcula la escala.
- El **contorno de equipo** se dibuja con `pc.OutlineRenderer` por viewport (`src/game/render/teamOutline.ts`). El Pokémon que controla cada vista va sin borde; aliados, rivales y bots llevan el color de su equipo, también en splitscreen.
- Las especies sin GLB se retiran del roster. Las 31 importadas de ZA tienen además una skin shiny (`_rare.glb`) que se elige en el roster.
- Para ajustar un modelo concreto, el catálogo acepta `scale`, `yawOffsetDeg`, `movePlayback`, `submergeScale` y `animations` (clips base con variantes por terreno).

### Modelos de Legends Z-A y skins shiny

Treinta y una especies del roster se importan del volcado de **Pokémon Legends Z-A** (`pnpm models:za`). El importador descarta los LOD 1-3, pasa los materiales por el atlas y genera **dos GLB por especie**: el normal y un `_rare` con la skin shiny que el volcado trae como materiales `@rare`.

En el roster, cada jugador puede alternar **Normal / Shiny** con los botones de la card o con `LB`/`RB`. Solo se descarga el GLB shiny de quien lo elige; las especies sin variante muestran el botón deshabilitado.

```bash
pnpm models:za            # informe, sin escribir
pnpm models:za --write    # regenera public/models (normal + _rare)
pnpm models:za --only 0001
```

El catálogo marca la variante con `rareFile`; `modelFileFor(id, skin)` resuelve la ruta y el motor cachea cada skin por separado (`id` e `id:rare`).

## Arranque

```bash
pnpm install
pnpm dev           # servidor de desarrollo
pnpm build         # comprobación de tipos + build de producción
pnpm preview       # servir el build
```

Los retratos del HUD y las marcas de KO viven en `public/sprites/<id>/portrait.png`; el manifiesto `public/data/pokemon.json` guarda el catálogo y los tiempos de animación. Ambos se versionan con el repositorio y no requieren descarga.

Los efectos de sonido de las habilidades y el tema de combate también están incluidos en `public/audio/` y se reproducen con el `SoundManager` de PlayCanvas (`app.soundManager`). Para volver a descargarlos desde khinsider:

```bash
pnpm sfx            # descarga solo los sonidos usados por el juego
pnpm sfx --force    # fuerza la descarga
```

Los volúmenes general, de efectos y de música se ajustan en **Opciones → Audio**.

Requiere Node 18+ (los importadores usan `fetch` y `zlib`).

### Visor del modelo 3D (GLB)

`demo/` es una página independiente del juego que carga los modelos de `public/models/` con PlayCanvas. Incluye selector de modelo, cámara orbital, todas las animaciones de cada GLB, timeline, velocidad y estadísticas en vivo.

```bash
pnpm dev:model     # abre /demo/ en el navegador
pnpm dev           # o entra en http://localhost:5173/demo/
```

El modelo inicial se elige con `?model=pm0002_00`. La lista de modelos y sus ajustes de cámara están en `MODELS`, en `demo/main.ts`.

El GLB se regenera desde el `.blend` original con `pnpm convert:model`: el wrapper `tools/blender/convert_model.mjs` lee `tools/blender/models.json`, deja elegir el modelo y llama a Blender con `tools/blender/export_pm_glb.py` (hornea los materiales, reconstruye las normales y exporta todos los actions).

```bash
pnpm convert:model            # menú interactivo
pnpm convert:model pm0002_00  # directo, por id
pnpm convert:model --all      # todos los modelos
```

Si Blender no está en el `PATH`, pásalo con `--blender <ruta>` o define `BLENDER_PATH`. Los detalles del pipeline y de los controles están en [`demo/README.md`](demo/README.md).

## Publicación web (GitHub Pages)

El sitio vive en <https://sirreiva.github.io/pokegame/> y lo publica el workflow **Deploy to GitHub Pages**, que se lanza a mano desde la pestaña *Actions* (o con `gh`). Compila la rama que elijas, sube la versión y hace el commit y el push en esa misma rama:

```bash
gh workflow run deploy-pages.yml --ref dev -f version_bump=patch
```

- `--ref` (o *Use workflow from* en la UI) elige la rama: esa misma rama se compila, se versiona y recibe el commit.
- `version_bump` decide el salto de versión (`patch`, `minor` o `major`) y el commit `chore: bump version to vX.Y.Z` se empuja a la rama desplegada.

El deploy usa el artifact generado, así que GitHub Pages debe tener como origen **GitHub Actions** en *Settings → Pages*; el selector de rama de esa pantalla no interviene y no hace falta cambiarlo.

## Versión de escritorio (Wails)

El mismo frontend se puede empaquetar como app nativa con [Wails v3](https://wails.io). El binario lleva dentro el contenido de `dist/` (incluidos los retratos, mapas y objetos de `public/`) y usa el WebView del sistema, así que no necesita un navegador ni un servidor. La versión web sigue funcionando exactamente igual.

### Requisitos

- **Go 1.26+** y el CLI de Wails v3:

  ```bash
  go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0
  ```

  Asegúrate de que `$(go env GOPATH)/bin` (en Windows, `%USERPROFILE%\go\bin`) esté en el `PATH`.

- **Node 22+** y **pnpm** (los mismos que usa la versión web).
- **Windows**: WebView2, incluido de serie en Windows 10/11.
- **Linux**: GTK4 + WebKitGTK 6.0. En Ubuntu 24.04+ / Debian 13+:

  ```bash
  sudo apt install build-essential pkg-config libgtk-4-dev libwebkitgtk-6.0-dev
  ```

  En distribuciones que solo traen WebKit2GTK 4.1 (Ubuntu 22.04, Debian 12…) compila con el stack legacy:

  ```bash
  wails3 build GOOS=linux -tags gtk3
  ```
- **Compilar Linux desde Windows/macOS**: Docker y, una sola vez, `wails3 task setup:docker` (descarga ~800 MB).

### Comandos

```bash
pnpm install

pnpm desktop:dev             # app de escritorio con recarga en caliente
pnpm desktop:build           # binario para el sistema actual
pnpm desktop:build:windows   # bin/newpoke.exe
pnpm desktop:build:linux     # bin/newpoke (usa Docker si no compilas en Linux)
pnpm desktop:package         # instalador/paquete del sistema actual
```

Los artefactos quedan en `bin/`. En Windows, `package` crea un instalador NSIS (requiere `makensis`); en Linux crea AppImage, `.deb` y `.rpm`.

La ventana y los metadatos viven en `main.go` y `build/config.yml`. La app arranca a **pantalla completa** y con **aceleración por hardware**: en Windows se usa WebView2 con `--ignore-gpu-blocklist` y en Linux `WebviewGpuPolicyAlways`. En Windows el fullscreen se activa cuando la ventana ya está creada (evita el desplazamiento que produce `StartState`) y la ventana se mantiene por encima de la barra de tareas mientras la app tiene el foco. Si un equipo concreto tiene problemas de driver, quita `--ignore-gpu-blocklist` de `main.go`. El icono se genera desde `build/appicon.png` con `wails3 task common:generate:icons`.

El workflow manual **Build desktop release** sube la versión (`patch`/`minor`/`major`), compila Windows y Linux y publica los binarios en una GitHub Release con el tag `vX.Y.Z`:

- `newpoke-X.Y.Z-windows-amd64.exe`
- `newpoke-X.Y.Z-linux-amd64.tar.gz`

## Flujo de pantallas

La navegación usa **wouter**. El estado compartido (manifiesto, mapas y jugadores) vive en `SessionProvider`; PlayCanvas solo se monta al entrar en `/play`. Las rutas de partida y del editor se cargan con `lazy`/`Suspense`, así que el menú no descarga el motor 3D.

| Ruta | Pantalla |
| --- | --- |
| `/` | Menú principal: **Jugar**, **Editor** y **Opciones**. |
| `/opciones` | Controles, audio, gráficos, ayuda de apuntado, créditos y licencia. Vuelve a la pantalla desde la que se abrió. |
| `/editor` | Editor de mapas a pantalla completa. |
| `/lobby` | Paso 1: unirse con cada mando, elegir equipo y mapa. |
| `/roster` | Paso 2: cada jugador elige su Pokémon y marca listo. |
| `/play` | Partida: se crea el canvas y el motor de PlayCanvas. |

`Jugar` empieza una sesión limpia. Al salir de la partida se puede volver a `/roster`, a `/lobby` o al menú. Las rutas de configuración redirigen a `/lobby` si no hay jugadores (por ejemplo, al recargar la página).

## Controles

El modo local admite **hasta ocho jugadores en total**: un teclado, mandos y bots. Cada dispositivo que pulsa confirmar se convierte en un jugador independiente; los bots se añaden desde `/lobby` y no ocupan panel de pantalla.

| Acción | Mando | Teclado |
| --- | --- | --- |
| Unirse / confirmar | `A` | `Espacio` / `Enter` |
| Volver / desmarcar | `B` | `Esc` / `Retroceso` |
| Elegir equipo | Cruceta izquierda / stick izquierdo | `A` / `D` o flechas |
| Navegar por tu carrusel de Pokémon | Cruceta / stick izquierdo | `WASD` / flechas |
| Abrir el teclado del nombre (lobby) | `X` | Escribe directamente en la tarjeta |
| Girar la card del Pokémon | `X` / `Y` | `Tab` / `F` |
| Moverte en el mapa | Stick izquierdo | `WASD` / flechas |
| Apuntar habilidades | Stick derecho | — |
| Girar tu cámara | Cruceta ← / → | `Q` / `E` o arrastrar con el ratón |
| Zoom | Cruceta ↑ / ↓ | Rueda |
| Habilidad básica | `RT` | `J` |
| Habilidad 1 | `L2` | `K` |
| Habilidad 2 | `RB` | `L` |
| Habilidad 3 | `LB` | `U` |
| Instinto común | `X` | `I` |
| Evolucionar (oculto y nivel 5+) | `L3` + `R3` | `V` |
| Cursor virtual y clic (menús) | Stick derecho + `RT` | Ratón |
| Pausa | `Start` | `Esc` |
| Ocultar HUD | — | `H` |

Cada jugador se mueve con el stick o las teclas de dirección y el Pokémon gira hacia donde camina: el stick se orienta respecto a la cámara y las habilidades se lanzan hacia esa mirada. Con mando, el stick derecho apunta en otra dirección mientras esté desviado; la flecha del suelo muestra ese apuntado y, al lanzar una habilidad, el Pokémon gira primero hacia él y después sigue el casteo normal. Al soltar el stick, el apuntado vuelve a la mirada del Pokémon. La cámara se gira con la cruceta ← / → y se acerca o aleja con la cruceta ↑ / ↓.

La configuración tiene dos rutas:

1. **`/lobby` · Equipos**: cada mando pulsa `A` para unirse y elige uno de los equipos disponibles. El mapa seleccionado decide cuántos hay: entre dos y cuatro (rojo, azul, amarillo y verde). Con dos equipos caben hasta cuatro jugadores por equipo; con tres o cuatro, el máximo es de dos por equipo. El nombre de cada jugador se puede escribir directamente en su tarjeta con el teclado; con un mando, `X` monta un teclado en pantalla dentro de su tarjeta que se maneja con la cruceta y `A`. Ese nombre es el que aparece después en el HUD y en el kill feed. Cuando todos marcan listo, se continúa con `A`.
2. **`/roster` · Pokémon**: cada jugador mueve su propio cursor por el tablero de 52 especies (39 jugables y 13 todavía sin moveset) y confirma con `A`. El cursor puede pasar por especies «Pronto», sin moveset o reservadas por un compañero, pero `A` no hace nada mientras esté sobre una de ellas: solo marca listo si la especie bajo el cursor es elegible. Con `X`/`Y` (o `Tab`) gira la card del Pokémon elegido para ver sus habilidades y estadísticas; con la card girada, `←`/`→` cambia su instinto común. No se puede repetir especie dentro de un mismo equipo; los equipos rivales sí pueden coincidir. Cuando todos están listos, `A` inicia la partida en `/play`.

Cada equipo aparece en su base (roja, azul, amarilla o verde). La pantalla se reparte en una vista por jugador con su propia cámara y su propio anillo de equipo. El Pokémon que controla cada vista no lleva contorno; el resto de Pokémon (aliados, rivales y bots) dibujan un borde del color de su equipo.

## Combate

La partida es un **team deathmatch con límite de KOs configurable** en `/lobby` (15 por defecto; también 30 o 50): cada baja suma un punto al equipo que la consigue y gana el primero que llegue al objetivo. Al morir se reaparece en la base a los 5 s, con 2 s de invulnerabilidad; los enfriamientos del kit siguen corriendo durante la muerte y solo se reinicia el del instinto activo. Atacar retira la invulnerabilidad de spawn. El HUD muestra el marcador, la vida, los KO/muertes/asistencias, el daño hecho y los enfriamientos de las cuatro habilidades y del instinto común de cada jugador. La pantalla de fin de partida añade, por jugador, el **daño hecho**, el **daño recibido** y las **asistencias** acumuladas. Cada vista tiene además su propio **kill feed** en el lateral derecho: muestra hasta cuatro KOs coloreados por equipo, cada uno durante 6 s, con un badge `+N` cuando hubo asistentes. Si entra uno nuevo con el feed lleno, desaparece el más antiguo.

Las habilidades se lanzan **en la dirección en la que mira el Pokémon** (`facing`): el jugador apunta colocándose y girando con el movimiento. Los proyectiles y los haces de jugadores humanos pueden usar una **ayuda de apuntado opcional** (`Opciones → Ayuda de apuntado`) que corrige ligeramente el ángulo hacia el rival más cercano a la mira si cae dentro de un cono estrecho y hay línea de visión; los bots no la usan. Cada habilidad puede ser un golpe cuerpo a cuerpo en cono, un proyectil, un haz instantáneo, un área delante del lanzador, un dash o una habilidad centrada en uno mismo. Las que no necesitan dirección (buffs, escudos) se resuelven sobre el lanzador.

Cada especie tiene un **radio de impacto (hurtbox) propio**. No se deriva del frame de PMD: los frames incluyen colas, alas y huecos que exagerarían el cuerpo. La tabla curada vive en `POKEMON_HIT_RADIUS` (`src/game/roster.ts`) y va de 0.34 u (Voltorb, Celebi) a 0.64 u (Kyogre), con 0.42 u como referencia; Onix, Lugia, Ho-Oh y Rayquaza comparten 0.62 u. Los proyectiles y el barrido de dash lo usan por especie; las melee, los haces y las áreas dibujan su telegrafía con el mayor del roster (`MAX_HIT_RADIUS`) y golpean cuando el hurtbox del rival toca su borde. Un hurtbox grande es una desventaja en un juego de skillshots, así que solo lo llevan especies con HP o defensas que lo compensan. Se puede desactivar con `CONFIG.player.perPokemonHitbox = false`: entonces todo el roster vuelve al radio único de `CONFIG.player.radius`. Para comprobarlo en partida, activa `CONFIG.debug.showHitboxes` y verás el círculo bajo cada Pokémon. Los bots usan el hurtbox del objetivo para decidir su rango de ataque; la colisión de movimiento, la separación entre cuerpos y la navegación siguen usando el radio global.

### Experiencia (decorativa)

Cada jugador acumula **XP de partida** y sube del **nivel 1 al 10**; al terminar, el contador se reinicia. La XP **no modifica vida, stats, daño ni cooldowns**: solo alimenta el nivel que se pinta delante de la barra de vida de PlayCanvas, el chip `NV` y la barra fina del HUD, y el rango del marcador final.

La curva es aritmética: cada nivel cuesta 20 XP más que el anterior. El nivel 2 cuesta 40, el 7 llega a 540 (mitad de tabla) y el 10 exige 1080 XP acumulada.

| Fuente | Valor |
| --- | --- |
| KO | 40 |
| Asistencia por daño (≥20 % de la vida del rival en 10 s) | 15 |
| Asistencia solo por control (ralentizar al rival en 10 s) | 8 |
| Asistencia solo por curación (≥10 % de la vida del killer en 10 s) | 10 |
| Asistencia solo por revivir al killer en 10 s | 12 |
| Daño hecho | 25 XP por barra de vida del rival |
| Daño recibido | 10 XP por barra de vida |
| Daño bloqueado con Protección | 10 XP por barra absorbida |
| Curación | 1 XP por cada 15 PV |
| Aliado revivido (Deseo) | 20 |
| Objeto recogido | 8 |
| Cortar una racha de 3+ KOs | 25 |
| Multibaja (2.ª / 3.ª / 4.ª) | 10 / 15 / 25 |
| Victoria / derrota | 100 / 40 |
| Participación | 1 XP cada 10 s vivos con actividad reciente (tope 30) |

Para evitar farmeo, la XP de daño se normaliza por la vida máxima del objetivo, se limita a 35 por rival y vida, y matar repetidamente al mismo rival dentro de 180 s rinde 100 % → 50 % → 25 %. El autodaño, el daño a rivales invulnerables y el exceso de un golpe letal no cuentan. Toda la curva y los pesos viven en `src/game/xp.ts`.

Una **asistencia** es la aportación de un compañero del killer a la baja: daño sobre la víctima, control (haberla ralentizado), curación recibida por el killer o un revive. Cada compañero cobra como máximo una asistencia por baja, aunque acumule varios tipos, y se queda con el peso mayor de los aplicables. El killer, los rivales y las bajas entre compañeros no reparten asistencia. Las reglas puras viven en `src/game/core/match/assists.ts` y las consumen tanto la XP como el contador, el kill feed y el marcador final.

### Instintos comunes

Cada Pokémon elige **uno de cuatro instintos** en la card del roster:

- **Protección** (`I` / `X`): 2 s con un 60 % menos de daño recibido, un 12 % menos de velocidad y sin poder usar otras habilidades mientras está activa. Genera un escudo esférico del color `accent` de la especie. La reducción mantiene el mínimo de 1 PV de la fórmula.
- **Impulso** (`I` / `X`): dash de 2,2 u con 3 s de cooldown que no hace daño y se detiene en enemigos y separadores.
- **Regeneración** (pasiva): tras 2 s sin ser visto, recupera 5 PV/s mientras siga oculto y muestra un número flotante con la curación. Se corta al perder HP, atacar o usar una habilidad. Su icono del HUD solo aparece mientras estás oculto y con la vida incompleta.
- **Frenesí** (pasiva): al derribar a un rival reinicia todos tus enfriamientos, incluidas las penalizaciones por parálisis y la rampa de la básica. No dispara si mueres en el intercambio.

Los activos comparten el bloqueo global de casteo y solo se pueden usar si no estás casteando, en dash o en hitstun. La selección se hace por Pokémon, se puede cambiar en el roster y se muestra en el lobby. Si el Pokémon muere con Protección activa, el escudo desaparece con él.

Las habilidades `melee` bloquean el movimiento durante su `startup` (salvo `moveWhileStartup`) y su ventana `active`: ignoran el input de desplazamiento para que el golpe se comprometa y no se puede lanzar otra habilidad hasta que termina el casteo completo (`startup + active + recovery`). La cámara sigue girando. La ventana se define con `.active(segundos)` y el cuerpo se retima para que su `HitFrame` caiga al inicio del efecto; el detalle está en [`docs/animaciones-habilidades.md`](docs/animaciones-habilidades.md).

Los haces (como `Rayo`) se detienen en el primer separador, muro o roca: ni el visual ni el daño atraviesan obstáculos. Su efecto son **dos rayos zigzagueantes que giran en sentidos opuestos** y se cruzan mientras el haz avanza desde el lanzador.

Los **proyectiles** resuelven el impacto por el primer evento del tramo recorrido: si un rival está antes que un muro, recibe el golpe; si está detrás, no. Con `pierce = 0` eligen al objetivo más cercano por distancia de contacto, no por el orden de la lista de jugadores. Al chocar con un separador, muro, roca o árbol generan su impacto y desaparecen. Una habilidad puede declarar `volley: { count, interval, spreadDeg }` (o `.volley(...)` en el builder) para disparar una salva: `count` proyectiles separados `interval` segundos; cada bala arranca desde la posición actual del lanzador y con el rumbo actual del casteo en su tick (que sigue el apuntado si `active.aim` lo permite), repartida en un abanico total de `spreadDeg` grados centrado en ese rumbo. Las balas posteriores esperan su turno sin moverse ni colisionar y crean su visual al arrancar. Los proyectiles y las áreas se resuelven en orden de creación. Si dos golpes son letales para el mismo rival en el mismo frame, el KO se atribuye al primero en el orden de resolución (habilidades instantáneas, dash, melee, proyectiles y áreas; cada fase en orden de lanzamiento) y los posteriores no lo roban.

Los **dashes** avanzan en pasos pequeños y comprueban la colisión de cada tramo, así que se detienen en separadores, árboles, muros y límites del mapa en lugar de atravesarlos. El desplazamiento se reparte durante la animación (por ejemplo, `QuickStrike` en Ataque Rápido), con rastro progresivo y daño a lo largo del recorrido, en vez de teletransportar al Pokémon. La duración se escala con la distancia real: si un obstáculo acorta el dash, la animación también termina antes. Además, la animación se reproduce a la velocidad necesaria para durar exactamente lo mismo que el desplazamiento (más lenta en el dash completo, más rápida si un obstáculo lo acorta).

Los modelos 3D se escalan con la altura de referencia del frame `idle` de PMD y se apoyan con la caja de la pose de espera horneada en el GLB: no hay que medir mallas en partida. El detalle del atlas y del apoyo está en [`docs/modelos-3d.md`](docs/modelos-3d.md).

El daño usa la **fórmula oficial de Pokémon a nivel 50** con stats base reales, IV 31 y EV 0:

```
base = floor(floor((2 × 50 / 5 + 2) × potencia × ataque / defensa) / 50) + 2
daño = base × crítico × aleatorio × STAB × efectividad de tipos
```

Incluye separación físico/especial, STAB ×1,05, tabla de tipos completa, crítico 1/24 (×1,05) y factor aleatorio 0,85–1,00. La efectividad de tipos usa una escala plana: inmune ×0,85, resiste ×0,95, neutro ×1 y débil ×1,05. Contra dos tipos los valores se multiplican (×0,95² ≈ ×0,90 de doble resistencia; ×1,05² ≈ ×1,10 de doble debilidad). No hay fuego amigo: las habilidades solo dañan al equipo rival. Los stats de cada especie viven en `src/game/pokedex.ts`, la tabla de tipos en `src/game/typeChart.ts` y la fórmula en `src/game/combat.ts`.

Cada impacto muestra la **cantidad de daño en rojo** sobre la cabeza del objetivo, en todas las vistas donde se le vea. El texto se genera en un canvas, se sube como textura y se dibuja con un quad de PlayCanvas en la capa de cada viewport; el propio motor anima la subida, el pequeño “pop” y el fadeout. Los críticos salen más grandes y con un `!`. Ningún tipo anula el golpe: la peor efectividad (×0,85) sigue restando vida y muestra el número en el tono de “poco eficaz”.

Las estadísticas de daño cuentan **vida realmente descontada**: si un golpe letal hace más daño que la vida restante, solo se suma esa vida restante y el exceso no infla el marcador. El daño se acumula en `damageDealt` (solo contra rivales) y `damageTaken` (incluye el autodaño de habilidades como `Explosión`). Se emiten en `PlayerMatchStats` junto a los KO y las muertes.

Los golpes aplican **0,15 s de hitstun** por defecto —cada habilidad puede ajustarlo con `.hitstun(segundos)`— y algunas habilidades empujan al objetivo (Placaje, 0,6 u). El empuje se reparte en varios pasos con una frenada constante (`CONFIG.combat.knockbackDeceleration`), así que se ve como un deslizamiento y no como un salto instantáneo; un obstáculo lo corta en seco y un dash cancela lo que quede del empuje. Si dos golpes melee rivales conectan en el mismo frame, se resuelve un **choque**: ninguno recibe daño, ambos reciben 0,25 s de stun y retroceden 1 u. Así dos Placajes simultáneos no se intercambian gratis y se evita el stun-lock con el enfriamiento corto de Placaje.

El catálogo de habilidades vive en `src/game/abilityCatalog/`, con un archivo por Pokémon (`<id>.ts`) y sus cuatro habilidades, y se expone como `ABILITY_DEFS` en `src/game/abilities.ts`. Las habilidades compartidas se duplican con un id por especie cuando necesitan tiempos, `hitAt` o balance distintos. Cada Pokémon declara su `moveset` en su propio archivo, con el orden `[básica, habilidad 1, habilidad 2, habilidad 3]`. Mientras un hueco sea `null`, el HUD lo muestra como «Sin asignar». Los **instintos comunes** viven en `COMMON_ABILITY_OPTIONS` y `COMMON_ABILITIES`, se eligen por Pokémon en `LobbyPlayer.commonAbilityId` y no forman parte de `MOVESETS`. Las animaciones `Attack` y `Hurt` se importan para todo el roster; `Hurt` se reproduce al recibir daño y `Attack` solo cuando la habilidad la declara con `.animation('attack')`, ya que no hay animación por defecto. Al morir se reproduce `Faint` si la especie la tiene; si no, se usa `Hurt` como respaldo, y durante la caída el cuerpo se desatura a escala de grises (uniform `uDesaturate` del material, ver `src/game/render/modelShading.ts`) hasta desaparecer. El punto del KO queda marcado en el suelo con el retrato de la especie, visible solo para el equipo del Pokémon caído, y la marca desaparece al reaparecer.

El primer set definido es el de **Pikachu**: `Placaje` (básica melee), `Ataque Rápido` (dash con la animación `QuickStrike` de PMD), `Rayo` (haz con **0,35 s de preparación** y la animación `Shock` de PMD) e `Impactrueno` (proyectil con la animación `Shock` de PMD y **0,13 s de preparación** antes de lanzarlo, habilidad 3). Con él ya se puede probar el combate en cuanto haya un Pikachu en cada equipo.

**Charmander** tiene el segundo set: `Arañazo` (básica melee rápida con la animación `Strike` de PMD y un barrido de zarpazo `impactStyle: 'slash'`), `Giro Fuego` (remolino de fuego persistente de 1,7 u de radio que gira pegado a Charmander y lo sigue mientras se mueve, 40 de daño por segundo durante 2,4 s y ralentiza un 20 % durante 1,5 s), `Lanzallamas` (haz de fuego de 9,5 u que atraviesa a todos los rivales en línea, con 6,5 s de recarga) y `Anillo Ígneo` (definitiva: gran área de 3,1 u de radio con 110 de potencia). `Lanzallamas` y `Anillo Ígneo` se cargan con la animación `Charge` de PMD; `Giro Fuego` no reproduce animación. Las tres habilidades de fuego usan `impactStyle: 'fire'`, y el haz y las áreas tienen visual propio (`beamStyle: 'fire'` y `aoeStyle: 'fire'`).

**Bulbasaur** tiene el tercer set: `Placaje` (básica melee con la animación `Attack` de PMD y un arco de ataque `impactStyle: 'arc'` que expande tres frentes curvos para marcar dirección y alcance del golpe), `Paralizador` (golpe melee de estado con la animación `Shoot` que lanza una nube de partículas verdes, ralentiza un 45 % durante 3 s y tiene 7 s de recarga), `Hoja Afilada` (golpe melee especial de 2,6 u con 60 de potencia, animación `Charge` y empuje) y `Lluevehojas` (definitiva: se prepara con la animación `Shake` y luego cae un área instantánea de 3,2 u de radio y 120 de potencia). `Paralizador` usa `impactStyle: 'spore'`, `Lluevehojas` `aoeStyle: 'grass'` y `Hoja Afilada` `impactStyle: 'grass'`.

**Squirtle** tiene un set de agua con una herramienta defensiva: `Placaje` (básica melee con la animación `Attack` de PMD y el arco de ataque `impactStyle: 'arc'`), `Refugio` (barrera de agua en arco que bloquea las habilidades enemigas durante 4 s o hasta agotar sus 140 PV de resistencia, con 9 s de recarga), `Rayo Burbuja` (proyectil de agua de 65 de potencia y 8 u que ralentiza un 30 % durante 2 s, con 3 s de recarga y animado con `Shoot`) e `Hidrobomba` (definitiva: haz de agua de 8,5 u y 115 de potencia, con `Charge` durante la preparación y `Shoot` al disparar). El alcance de las habilidades ofensivas queda dentro del rango de visión de Squirtle (9,2 u). Su resistencia sale de sus stats base (65 de defensa y 64 de defensa especial), sin buffs ni mecánicas extra. Usa `projectileStyle`, `beamStyle` e `impactStyle` a `'water'`.

**Mewtwo** tiene un set de bruiser móvil: `Telequinesis` (básica melee de 2,5 u y 55 de potencia con empuje fuerte de 1,4 u, animada con `Punch` de PMD), `Teletransporte` (dash de estado de 5 u para entrar o salir, sin daño), `Psíquico` (haz de 10 u que atraviesa a todos los rivales en línea) y `Psicoataque` (definitiva: implosión de 3,2 u de radio con 125 de potencia y daño radial, 35 % en el borde). El haz y el área usan `beamStyle: 'psychic'` y `aoeStyle: 'psychic'`; la básica y los impactos, `impactStyle: 'psychic'`. La definitiva prepara `0,8 s` y muestra la marca de área en el suelo.

**Mew** tiene un set de comodín psíquico: `Golpe Psíquico` (básica melee de 2,1 u y 45 de potencia, animada con `Attack` de PMD), `Agilidad` (dash de 4,4 u que además da un 30 % de velocidad durante 3 s), `Premonición` (área retardada: marca un punto a 6 u y tras 0,9 s cae una explosión de 2,4 u con 85 de potencia, daño radial 100 %→50 % y ralentización del 30 % durante 2 s) y `Recuperación` (onda curativa autocentrada de 3,5 u: se concentra 0,75 s con la animación `Twirl`, cura el 35 % de su vida máxima y el 25 % de la de sus aliados dentro del área, con 14 s de enfriamiento, cancelable si un golpe supera su armadura). Usa `impactStyle: 'psychic'`; `Premonición` mantiene `aoeStyle: 'psychic'` y `Recuperación` estrena un área de curación (`aoeStyle: 'recovery'`) con disco, ondas y motas rosas que cubren todo el radio.

**Lucario** tiene un set de asesino burst construido con movimientos canónicos: `Garra Metal` (básica melee de 2 u y 45 de potencia, animación `Strike`, dos filos de acero con `impactStyle: 'steel'`), `Velocidad Extrema` (dash de 5,2 u y 55 de potencia con la animación `QuickStrike`, para entrar o salir golpeando), `Esfera Aura` (proyectil de 10 u y 60 de potencia, con `Charge` durante la preparación, `Attack` al lanzar y `projectileStyle: 'aura'`) y `Combate Cercano` (definitiva: cono de 2,4 u con 65° de apertura y 125 de potencia, `Charge` → `Strike`, `impactStyle: 'fighting'`). Es un personaje de corta distancia: la esfera es su único golpe a distancia y el resto exige acercarse. No aplica la caída de defensas del canon, así que su riesgo está en el alcance, no en un autodebuff.

**Greninja** es un ninja de golpe y fuga: `Shuriken de Agua` (básica a distancia: proyectil de 9 u y 45 de potencia, animación `Shoot` y `projectileStyle: 'shuriken'`, golpe único), `Tajo Umbrío` (melee de 2,1 u y 70 de potencia, animación `Attack` e `impactStyle: 'dark'`), `Sombra Vil` (dash de 4,8 u y 50 de potencia con `QuickStrike`, para entrar o salir golpeando) y `Pulso Umbrío` (definitiva: haz de 9,5 u y 95 de potencia, `Charge` → `Shoot` y `beamStyle: 'dark'`). Es uno de los más rápidos del roster (7,4 u/s) y su visión de 11,5 le permite iniciar desde fuera del alcance de la mayoría.

**Weavile** es un asesino de ráfaga Siniestro/Hielo, evolución directa de Sneasel: `Garra Umbría` (básica melee de 2,15 u y 50 de potencia con animación `Attack` e `impactStyle: 'dark'`), `Puño Hielo` (melee de 2,3 u y 68 de potencia que ralentiza un 30 % durante 2 s, con `impactStyle: 'ice'`), `Golpe Bajo` (dash de 5 u y 58 de potencia con `QuickStrike`, su entrada y su escape) y `Cuchillada Nocturna` (definitiva: cono de 3,1 u con 65° de apertura, 135 de potencia, empuje de 1 u y ralentización del 35 % durante 2 s, con 0,4 s de `Charge` y 40 de armadura). Es el Pokémon más rápido del roster (8,0 u/s) y ve a 11,4 u, pero sus 150 PV y su kit sin proyectil le obligan a elegir bien la entrada: si `Golpe Bajo` no conecta, paga el compromiso. Sneasel puede evolucionar a Weavile durante la partida al alcanzar el nivel 5 de XP o más (`> 4`) si pulsa ambos sticks a la vez (o `V` en teclado) mientras ningún rival lo ve. El HUD muestra el aviso de evolución: primero el nivel que falta, después «ocúltate» y, cuando se cumplen ambos requisitos, «Evolución lista» con la tecla correspondiente.

**Voltorb** es un kamikaze eléctrico: `Chispa` (básica melee de 2 u y 65 de potencia con animación `Attack`), `Rollout` (dash de 5 u y 80 de potencia con `Twirl`, para arrollar y recolocarse), `Onda Trueno` (proyectil de estado de 9 u que no hace daño y ralentiza un 45 % durante 2,5 s) y `Explosión` (definitiva autocentrada de 4,2 u y 175 de potencia, `Charge` durante 0,6 s, 18 s de enfriamiento y **35 % de autodaño**). El autodaño nunca le quita la última vida: si el golpe lo dejaría a 0, se queda con 1 PV. Con 115 PV y 8,2 u/s es el Pokémon más rápido, pero también uno de los más frágiles.

**Gengar** es un mago de ráfaga: `Lengüetazo` (básica melee de 2 u y 45 de potencia con `Shoot`), `Bola Sombra` (proyectil de 8,5 u y 70 de potencia con `Shoot`), `Bomba Lodo` (área retardada a 6,5 u: charco de 2,4 u durante 2,5 s, 25 de daño por segundo y ralentización del 25 %) y `Come Sueños` (definitiva: haz Fantasma de 8 u y 90 de potencia que cura el 15 % de su vida máxima **solo si impacta en al menos un enemigo**, 11 s de enfriamiento). Es frágil y pega desde media distancia; `Bomba Lodo` castiga zonas y `Come Sueños` le da algo de sustain a cambio de un enfriamiento largo y de tener que acertar la línea.

**Moltres** es artillería aérea legendaria: `Ataque Aéreo` (básica melee de 2,2 u y 55 de potencia, animada con `Strike`), `Tajo Aéreo` (proyectil de viento de 8,5 u y 65 de potencia con `Shoot`), `Onda Ígnea` (área instantánea de 2,9 u y 65 de potencia, 40 % en el borde y ralentización del 18 % durante 1,5 s; permite moverse durante los 0,3 s de preparación) y `Ataque Celeste` (definitiva: marca un punto a 6 u, carga 0,8 s con `Charge` y golpea una vez en 3,1 u con 130 de potencia, 35 % en el borde y empuje de 0,9 u). No cura ni se autodaña: su presión sale de la distancia y del daño especial de 125. Usa `projectileStyle`, `impactStyle` y `beamStyle` a `'air'`; `Onda Ígnea` usa un área de calor propia (`aoeStyle: 'heat'`) y `Ataque Celeste` el área de aire (`aoeStyle: 'air'`). El haz de aire lo estrena después Lugia en `Aerochorro`.

**Articuno** es un ave ventisca: `Golpe Ala` (básica melee de 2,2 u y 55 de potencia con `Attack`), `Rayo Hielo` (haz de 9,5 u y 90 de potencia, `Charge` → `Shoot`, que ralentiza un 20 % durante 1,5 s), `Viento Gélido` (área de 2,8 u y 55 de potencia, 50 % en el borde y ralentización del 35 % durante 2,5 s; permite moverse durante los 0,3 s de preparación) y `Ventisca` (definitiva: área de 3,3 u y 110 de potencia, 35 % en el borde y ralentización del 25 % durante 2 s, con 0,75 s de `Charge` y sin animación de lanzamiento, porque el área es instantánea y cae al terminar la carga). No cura: su resistencia sale de sus 125 de defensa especial y su control del hielo. Usa `impactStyle` y `beamStyle` a `'ice'`; `Viento Gélido` usa `aoeStyle: 'ice'` y `Ventisca` `aoeStyle: 'blizzard'`. `projectileStyle: 'ice'` queda implementado para futuros ataques a distancia de tipo Hielo.

**Zapdos** es el ave del trueno, un hostigador eléctrico de ráfagas y control: `Pico Taladro` (básica melee de 2,2 u y 60 de potencia), `Onda Trueno` (proyectil eléctrico de 9 u que no hace daño y ralentiza un 45 % durante 2,5 s), `Descarga` (área autocentrada de 3,2 u y 75 de potencia, 60 % en el borde, que ralentiza un 30 % durante 1,5 s y permite moverse durante los 0,3 s de preparación) y `Trueno` (definitiva: marca un punto a 6 u, carga 0,85 s con `Charge` y hace caer un rayo ramificado en tres impactos separados de 2 u —el principal en el punto marcado y dos ramas en abanico hacia delante— que detonan la explosión eléctrica con 145 de potencia, el 100 % en el centro de cada impacto y el 40 % en su borde, empuje de 1 u y ralentización del 35 % durante 2 s). Sus 165 PV, 145 de ataque especial y 120 de velocidad le dan el mejor perfil ofensivo de las tres aves legendarias, pero su defensa de 105 lo castiga si falla la entrada. Usa `impactStyle: 'air'` en la básica y `impactStyle: 'electric'` teñido de amarillo en las habilidades eléctricas, con el amarillo de su `accent`; `Trueno` estrena además `aoeStyle: 'thunder'`.

**Raikou** es la bestia del trueno, un especialista puro de presión y hostigamiento: `Colmillo Rayo` (básica melee de 2,4 u y 66 de potencia que usa el Ataque físico, empuja 0,3 u y ralentiza un 15 % durante 0,8 s), `Voltiocambio` (dash de 4,2 u y 60 de potencia que da un 20 % de velocidad durante 2 s, con 5 s de recarga), `Alarido` (cono Siniestro de 5 u y 50° de apertura con 72 de potencia y ralentización del 20 % durante 1,5 s, su cobertura contra Tierra) y `Tormenta Eléctrica` (definitiva: marca un punto a 5,5 u, carga 0,8 s con 45 de armadura y deja una tormenta de 3,5 u durante 2,4 s que golpea cada 0,4 s con 60 de potencia por segundo —unos 144 en total— y ralentiza un 30 % durante 1,2 s). Sus 165 PV, 140 de ataque especial y 140 de velocidad le dan el mejor perfil de hostigador de las bestias, pero sus 95 de defensa y 115 de defensa especial lo castigan si falla el reposicionamiento: `Voltiocambio` es su única movilidad y `Alarido` su única cobertura fuera de Eléctrico. Usa `impactStyle: 'electric'` en la básica y las habilidades eléctricas, `impactStyle: 'dark'`/`aoeStyle: 'ghost'` en `Alarido` y `aoeStyle: 'thunder'` en la definitiva.

**Ampharos** es un faro de sostén y control a media distancia: `Impactrueno` (básica a distancia: proyectil de 7,5 u y 45 de potencia), `Onda Trueno` (proyectil de estado de 8,5 u que no hace daño, ralentiza un 35 % durante 2,5 s y estrena la **parálisis**, sumando 1,2 s a las habilidades que el rival ya tenga enfriando), `Pantalla de Luz` (aura de 3,6 u durante 4 s que da un 30 % de Defensa Especial a Ampharos y a sus aliados y les limpia la ralentización y la parálisis, con 12 s de recarga) y `Electrocañón` (definitiva: carga 0,85 s con 45 de armadura y dispara un haz de 10,5 u que impacta solo al primer rival, 135 de potencia, ralentización del 50 % durante 2 s y parálisis de +1,5 s). Sus 165 PV, 130 de ataque especial y 120 de defensa especial le permiten aguantar intercambios, pero su 70 de velocidad y su hurtbox de 0,46 u lo castigan si falla la colocación: no tiene dash ni curación propia y depende de Pantalla de Luz para sobrevivir a una entrada. Usa `projectileStyle`/`impactStyle`/`beamStyle` `'electric'` y `aoeStyle` `'ring'`, con el amarillo de su `accent`.

**Scyther** es un asesino veloz de corta distancia: `Golpe Furia` (básica melee de 2,1 u y 45 de potencia, animación `Attack` e `impactStyle: 'slash'`), `Corte Aéreo` (dash de 5 u y 60 de potencia con `Attack` e `impactStyle: 'air'`, para entrar o salir cortando), `Danza Espada` (se concentra 0,45 s con `Charge` y gana un 35 % de ataque durante 4,5 s, con 12 s de enfriamiento) y `Tijera X` (definitiva: cono de 2,7 u con 70° de apertura, 130 de potencia y empuje de 1,1 u, `Charge` → `Attack`). No tiene ataques a distancia: toda su presión exige acercarse, y sus 145 PV finales lo castigan si falla la entrada. `Golpe Furia` no acumula daño entre golpes; la presión sale de su cadencia y de preparar `Danza Espada` antes de comprometerse.

**Scizor** es la evolución blindada de Scyther: cambia velocidad por aguante y pegada. `Puño Bala` (básica melee de 1,9 u y 50 de potencia con `impactStyle: 'steel'`, 0,6 s y rampa de repetición), `Ida y Vuelta` (dash de 4,6 u y 62 de potencia que da un 20 % de velocidad durante 2 s, con 6,5 s de recarga), `Respiro` (se concentra 0,55 s con 35 de armadura y recupera el 30 % de su vida máxima; 13 s) y `Tijera X` (definitiva: cono de 2,8 u con 70° de apertura, 140 de potencia, 1,1 u de empuje y 40 de armadura en la carga). Sus 145 PV, 150 de ataque y 120 de defensa finales lo convierten en un bruiser de corto alcance, pero sus 5,8 u/s y su hurtbox de 0,44 u le obligan a elegir bien la entrada: `Ida y Vuelta` es su única movilidad y `Respiro` su único sostén. Usa `impactStyle: 'steel'` en la básica y `'slash'` en el resto.

**Tyranitar** es un tanque físico de Roca/Siniestro con una mezcla de cuerpo a cuerpo y presión a distancia: `Triturar` (básica melee de 2 u y 75 de potencia con `Attack` e `impactStyle: 'jaw'`, que materializa una mandíbula 3D de colmillos y la cierra de golpe), `Avalancha` (proyectil de roca de 8,5 u y 75 de potencia con `Shoot`, `projectileStyle: 'rock'` e `impactStyle: 'rock'`, que estalla tanto al golpear a un rival como al chocar con un separador), `Terremoto` (área autocentrada de 3,4 u que dura 2,5 s y hace 40 de daño por segundo, `Hop` durante la preparación y `aoeStyle: 'ground'`) y `Roca Afilada` (definitiva: haz de roca de 9 u y 125 de potencia que hace brotar estalagmitas en línea, `Charge` durante la carga y sin animación de lanzamiento, `beamStyle: 'rock'`). Sus 175 PV, 154 de ataque y 130 de defensa finales le permiten aguantar intercambios, pero su 4,5 u/s le impide perseguir: `Avalancha` y `Roca Afilada` son su forma de presionar desde media distancia y `Terremoto` castiga a quien se le pegue.

**Groudon** es un coloso de Tierra construido alrededor del control de zona: `Cuchillada` (básica melee de 2,2 u y 55 de potencia con `Attack` e `impactStyle: 'slash'`), `Terremoto` (área autocentrada de 3,4 u que reutiliza su versión persistente: 40 de daño por segundo durante 2,5 s), `Avalancha` (proyectil de roca de 8,5 u y 75 de potencia) y `Filo del Abismo` (definitiva: abre una falla de 3,2 u a 4,5 u de distancia con 130 de potencia, 35 % en el borde y empuje de 0,6 u, `Charge` durante 0,7 s y `aoeStyle: 'ground'`). Comparte los visuales de tierra y roca de Tyranitar. Sus 175 PV, 170 de ataque y 160 de defensa finales le convierten en uno de los intercambios más duros del roster, pero su 5,6 u/s le obliga a elegir bien cuándo entrar: `Avalancha` presiona a media distancia y `Filo del Abismo` castiga a los grupos que se le acercan.

**Donphan** es un tanque rodante de Tierra: `Cornada` (básica melee de 2,15 u y 52 de potencia con `impactStyle: 'ground'`), `Giro Rápido` (giro de 1,7 u que golpea alrededor con 35 de potencia, empuja 0,5 u y da un 25 % de velocidad durante 3 s; puede moverse mientras lo ejecuta), `Rodada` (dash de 5,2 u y 90 de potencia con `impactStyle: 'rock'`, para entrar o salir arrollando) y `Giga Impacto` (definitiva: carga 0,8 s con 60 de armadura y embiste en un cono de 2,8 u con 145 de potencia, 1,2 u de empuje y 1,1 s de recuperación). Sus 120 de ataque y 120 de defensa le permiten aguantar intercambios, pero su velocidad base de 50 lo obliga a elegir bien cuándo comprometerse.

**Celebi** es un híbrido de sostén y presión a media distancia, guardián del tiempo y del bosque: `Hoja Mágica` (básica a distancia: proyectil de Planta de 8 u y 40 de potencia), `Rayo Solar` (haz de Planta de 9,5 u y 75 de potencia que se carga 0,65 s con `Charge` y se dispara con `Shoot`), `Deseo` (se concentra 1,2 s con `Twirl` y libera una onda autocentrada de 3,2 u que revive con el 50 % de su vida máxima a los aliados caídos cuyos marcadores estén dentro del área; 13 s de enfriamiento y cancelable si le golpean) y `Futuro Siniestro` (definitiva: marca un punto a 5,5 u y, tras 1 s, cae una explosión psíquica de 2,8 u con 90 de potencia, el 100 % en el centro y el 35 % en el borde, y ralentiza un 35 % durante 2 s). Sus 175 PV, 120 en todas las stats y hurtbox de 0,34 u le permiten aguantar intercambios y colarse por los bordes, pero su daño sostenido es bajo: depende de acertar el haz cargado y de castigar grupos con la definitiva. Usa `projectileStyle`/`impactStyle` `'grass'`, `beamStyle: 'grass'` (nuevo), `aoeStyle: 'psychic'` en la definitiva y `aoeStyle: 'recovery'` en `Deseo`, con el color `#8fd05a` de su `accent`.

**Lugia** es un tanque de sostén y zona, guardián de los mares: `Onda Mental` (básica a distancia: proyectil psíquico de 8,5 u y 45 de potencia), `Marea` (área de Agua de 3,2 u a 4,5 u de distancia que permanece 2,5 s, hace 20 de daño por segundo y ralentiza un 30 % durante 1,2 s; permite moverse durante los 0,35 s de preparación), `Ciclón` (golpe de ala que desata tres vórtices separados que giran alrededor de un ojo central mientras el conjunto avanza 10 u hacia delante con un vaivén senoidal, 45 de daño por segundo durante 2,5 s y ralentiza un 35 % durante 1,5 s; 4 s de enfriamiento) y `Aerochorro` (definitiva: haz de Volador de 11 u y 110 de potencia que se carga 0,8 s con `Charge`, atraviesa a todos los rivales en línea, empuja 2,2 u y ralentiza un 30 % durante 2 s). Sus 181 PV, 150 de defensa y 174 de defensa especial le permiten aguantar intercambios, y su 7,5 u/s con 12,4 u de visión le deja elegir el ángulo del haz; no cura ni se autodaña, así que su sostén es puro control y su daño sostenido es bajo. Usa `projectileStyle`/`impactStyle` `'psychic'` en la básica, `aoeStyle: 'water'` en `Marea`, `aoeStyle: 'cyclone'` (nuevo) en `Ciclón` y `beamStyle: 'air'` en `Aerochorro`, con el color `#8aa9e8` de su `accent`.

**Ho-Oh** es un fénix de sostén y presión física, guardián de las torres: `Golpe Ala` (básica melee de 2,2 u y 55 de potencia), `Pájaro Osado` (dash de 6 u y 100 de potencia que se prepara 0,4 s con `Charge` y se lanza con `Attack`; empuja 1,2 u y le cuesta el 12 % de su vida máxima, sin llegar nunca a 0), `Recuperación` (se concentra 0,75 s con `Charge` y libera una onda dorada de 3,2 u que cura el 30 % de su vida máxima y el 15 % de la de sus aliados; 13 s de enfriamiento y cancelable si un golpe supera su armadura) y `Fuego Sagrado` (definitiva: exhala un cono de fuego de 25° desde 1 u por delante de Ho-Oh que avanza 7,5 u y permanece 1,5 s, con 50 de daño por segundo y ralentización del 35 % durante 1,5 s). Sus 181 PV, 150 de ataque y 174 de defensa especial le permiten aguantar intercambios, pero su 6,9 u/s y su hurtbox de 0,62 u le obligan a elegir bien la entrada: `Pájaro Osado` es su forma de entrar o salir y `Fuego Sagrado` castiga a los grupos que se queden en la zona. Usa `impactStyle: 'air'` en las alas y `impactStyle: 'fire'`/`aoeStyle: 'heat'` en la definitiva, con el dorado como color de habilidad.

**Gyarados** es un bruiser de asalto Agua/Volador: `Acua Cola` (básica melee de 2,5 u y 55 de potencia con `impactStyle: 'water'`), `Cascada` (dash de 4,6 u y 70 de potencia con 0,2 s de carga), `Triturar` (melee Siniestro de 2,2 u y 85 de potencia, `impactStyle: 'jaw'`) y `Dragoaliento` (definitiva: haz de Dragón de 10 u y 150 de potencia que atraviesa a todos los rivales en línea y ralentiza un 45 % durante 2,5 s; se carga 0,55 s con 40 de armadura). Sus 170 PV, 145 de ataque y 120 de defensa especial le permiten aguantar intercambios, pero su 4× debilidad a Eléctrico, su hurtbox de 0,60 u y su falta de ataque a distancia le obligan a elegir bien la entrada: `Cascada` es su única forma de acercarse y `Dragoaliento` su mejor castigo contra los grupos alineados. Usa `impactStyle` `'water'` en las habilidades de Agua, `impactStyle: 'jaw'` en `Triturar` y `beamStyle`/`impactStyle` `'psychic'` en la definitiva; no necesita animaciones nuevas.

**Gardevoir** es una maga hada de medio alcance: `Voz Cautivadora` (básica a distancia: proyectil de hada de 7,5 u y 44 de potencia), `Beso Drenaje` (melee de 2,4 u y 62 de potencia que cura el 16 % de su vida máxima si impacta, con 6 s de recarga), `Paz Mental` (se concentra 0,45 s con 35 de armadura y gana un 30 % de Ataque Especial y un 25 % de Defensa Especial durante 4,5 s, con 12 s de recarga) y `Fuerza Lunar` (definitiva: carga 0,65 s con 45 de armadura y dispara un haz de hada de 10 u que atraviesa a todos los rivales en línea, 120 de potencia y ralentización del 35 % durante 2 s, con 16 s de recarga). Sus 155 PV, 145 de ataque especial y 135 de defensa especial le permiten presionar a media distancia, pero sus 90 de defensa y su falta de dash la castigan si falla la entrada: `Beso Drenaje` es su sostén en el cuerpo a cuerpo y `Paz Mental` su ventana de poder. Se mueve a 6,4 u/s, con hurtbox de 0,40 u y 10,8 u de visión. Usa `projectileStyle`/`impactStyle`/`beamStyle` `'psychic'` teñidos de rosa y estrena una receta melee propia para `Beso Drenaje`.

Las habilidades de estado pueden declarar una `slow` (`{ multiplier, duration }`), que se aplica a los enemigos alcanzados aunque la habilidad no haga daño. La velocidad se multiplica por ese valor mientras dure el efecto; al reaparecer o morir se limpia. `Paralizador` es el primer caso: `slow: { multiplier: 0.55, duration: 3 }`.

También pueden curar al lanzador con `target.self.heal`, una fracción de la vida máxima (`{ fraction: 0.35 }` = 35 %) o una cantidad fija de PV (`{ amount: 25 }`). Por defecto la curación se aplica al ejecutar la habilidad; con `healOnHit` solo se activa si la habilidad impacta en al menos un enemigo. Nunca supera la vida máxima y muestra un número flotante verde con prefijo `+`. Las áreas pueden repartir curación a otros objetivos con `target.ally.heal`, que la resolución por defecto aplica a los aliados con línea de visión. `Recuperación` de Mew usa `{ fraction: 0.27 }` para sí misma y un área autocentrada de `3,2 u` que cura el `20 %` a los aliados; se concentra `0,75 s` y se cancela si le golpean antes de completarla. `Come Sueños` de Gengar combina `{ fraction: 0.15 }` con `healOnHit`: si el haz no alcanza a nadie, no cura. Las áreas también pueden revivir aliados caídos con `target.ally.revive`, que la resolución por defecto aplica a los marcadores con línea de visión: `Deseo` de Celebi devuelve a la vida con el `50 %` de la vida máxima a los compañeros cuyo marcador de KO esté dentro del radio.

Las básicas melee pueden declarar una rampa de enfriamiento al repetirse: `.repeatCooldown({ step: 0.1, max: 0.5, resetAfter: 1.5 })` suma un `10 %` del cooldown base por uso consecutivo, hasta un `50 %`, y reinicia la racha al usar otra habilidad o tras `1,5 s` sin volver a usar esa misma básica. Sin esa declaración el cooldown es fijo; las habilidades 1-3 no la tienen por defecto. El HUD usa el cooldown real del último lanzamiento para que la barra no se llene antes de tiempo.

### Cerebro de los bots (experimental)

En `/lobby`, la tarjeta **Bots** permite elegir el **cerebro** de la IA: `Reglas` (por defecto) o `Director IA`. El director usa la **Prompt API** de Chrome con **Gemini Nano** en el dispositivo para elegir una postura de equipo (`engage`, `hold`, `retreat`), un foco y una agresividad cada pocos segundos. Recibe el modo (`tdm`/`koth`), su condición de victoria, el tiempo restante, el marcador y el estado de la zona (dueño y disputa), además de los rivales visibles de cada equipo. No genera inputs: esos valores solo sesgan los pesos de `BotDecision`, así que el movimiento, el apuntado y los cooldowns siguen resolviéndose con la IA determinista de siempre.

- Solo funciona en **Chrome 148+ de escritorio** (Windows, macOS, Linux o Chromebook Plus) con el modelo local disponible: hace falta espacio libre y GPU/CPU compatibles. La primera activación descarga el modelo, y el botón queda deshabilitado si el navegador no lo ofrece.
- Si el modelo no está, falla o tarda demasiado, los bots vuelven solos a `Reglas`; una orden caduca a los 10 s.
- La app de escritorio (Wails/WebView2), Firefox y Safari no exponen la API: el director aparece como no disponible.
- `pnpm sim`, `pnpm balance` y los benchmarks usan siempre `Reglas`, así que siguen siendo deterministas.

### Arquitectura y patrones

El combate está separado por responsabilidades para que `game.ts` solo orqueste:

- **Builder por forma** (`core/abilities/builder.ts`): cada habilidad se declara con `ability(shape, identity)`, que devuelve un builder discriminado y solo expone los métodos que esa forma lee. `AbilityDef` es una unión discriminada por `shape`; el golpe vive en `target.enemy`, el apoyo a aliados (curación, buffs y limpieza) en `target.ally`, los efectos propios en `target.self` y la geometría en `area`/`tick`. Las resoluciones por defecto reparten `target.ally` sin necesidad de `resolve`; cuando una `resolve` hace algo que no se deduce del contrato (daño o control propios), la habilidad lo declara con `.bot({ customDamage, customControl })` para que la IA no la trate como inofensiva.
- **Strategy + Registry** (`abilityExecutors.ts`): `ABILITY_EXECUTORS[shape]` resuelve `melee`, `projectile`, `beam`, `aoe`, `dash` y `self`. La geometría y el objetivo los decide el motor; qué se aplica a cada objetivo lo decide `def.resolve` (`abilityResolve.ts`), con una función por defecto por forma.
- **Compose** (`effects.ts`): `CAST_EFFECTS` encadena buffs y curación al lanzar. Las habilidades con `healOnHit` omiten esa curación y la reciben al impactar. `compose(...)` permite añadir pasos sin tocar el orden de los existentes.
- **Decorator** (`combat.ts`): `DAMAGE_MODIFIERS` aplica crítico → aleatorio → STAB → efectividad en cadena; cada decorador redondea con `floor` y conserva la fórmula oficial.
- **Factory** (`combatFx.ts`): `projectileFactories`, `beamFactories`, `aoeFactories` e `impactEffects` eligen el VFX por estilo sin cadenas de `if`. `spawnImpact` es el punto de entrada para los impactos.
- **Strategy de colisión** (`combat.ts`): cada tipo de collider declara su distancia a un punto y a un segmento; el raycast y el bloqueo de línea de visión comparten esas estrategias.
- **Command/Registry del editor** (`MapEditorScreen.tsx` y `mapEditor.ts`): las herramientas de pintado son comandos por id y la validación del mapa es una lista ordenada de reglas, así que añadir una regla no toca las demás.

`Game` conserva el estado mutable de la partida (`matchState.ts`) y delega el resto. `matchState.ts` define jugadores, proyectiles, áreas, dash y lanzamientos pendientes sin depender de la clase `Game`.

El fuego tiene efectos dedicados: el proyectil es una bola con núcleo blanco-amarillo y estela de llamas; el haz es un chorro de lenguas de fuego solapadas con núcleo brillante y llama en la punta; las áreas usan dos estilos (`aoeStyle`): `whirl` levanta tres brazos espirales de llamas que giran como un remolino, y `fire` reparte tres anillos concéntricos de llamas por todo el disco; cada impacto genera además una explosión con núcleo, halo, llamas ascendentes, chispas y anillo en el suelo. Las llamas combinan quads cruzados con una textura procedural (`createFlameCanvas` en `textures.ts`) y partículas orientadas a cámara con esa misma textura, de modo que el fuego tiene volumen y movimiento en todas las vistas del splitscreen. El destello lo dan únicamente los materiales emisivos y el resplandor aditivo del propio efecto: los efectos de combate ya no crean luces omni efímeras, que añadían coste por frame sin cambiar apenas la lectura del golpe. El visual eléctrico de `Impactrueno`/`Rayo` sigue disponible con `projectileStyle`, `beamStyle` e `impactStyle` a `'electric'`.

Planta y Veneno tienen estilos propios: `aoeStyle: 'grass'` levanta un torbellino bajo y ancho de hojas que gira en espiral y ocupa todo el radio del área, con partículas de hoja y un anillo verde; `aoeStyle: 'poison'` levanta una nube de esporas con puffs y motas aditivas, disponible para futuras áreas. Los golpes melee usan `impactStyle: 'grass'` (hojas despedidas) o `'spore'` (rocío de partículas pequeñas de verde oscuro que nace en el vértice y se abre hacia todos los ángulos del borde, como `Paralizador`, manteniendo el cono visible como guía), y hay proyectiles `projectileStyle: 'grass'`/`'poison'` para futuras habilidades. `Rayo Solar` de Celebi estrena `beamStyle: 'grass'`: columna verde con núcleo claro, tres hélices de hojas que giran en espiral alrededor de la línea y anillos de polen que viajan hasta la punta. La silueta de hoja se genera en `createLeafParticleCanvas` y las esporas reutilizan `createPollenCanvas`.

Los golpes cuerpo a cuerpo con `impactStyle: 'slash'`, como `Arañazo`, dibujan tres zarpas blancas paralelas tumbadas sobre el cono: cubren su superficie desde el lanzador hasta el borde (`0,10–0,99 × range`) con la misma apertura que el área de golpe (`0,95 × halfAngle`), separadas en profundidad y con puntas afinadas y borde exterior ligeramente serrado. Cada garra se genera como tramos estáticos que se encienden de derecha a izquierda, de modo que el tajo se dibuja sobre el cono (la punta entra por el borde derecho y el filo se extiende hasta el izquierdo) y nunca sobresale del alcance ni del ángulo reales de la habilidad.

Psíquico tiene un estilo propio: la básica `Telequinesis` marca un cono tenue y hace avanzar cinco frentes de onda curvos que recorren el cono desde el lanzador hasta el borde, alternando el color de la habilidad con un tono más claro del mismo y ondulando en el eje Y con un ligero retorcimiento entre sus bordes (`impactStyle: 'psychic'`). Las ondas usan mezcla normal para que el violeta o el rosa se lean sobre cualquier terreno, en vez de lavarse a blanco con el aditivo; `Psíquico` dibuja un haz con núcleo luminoso, anillos de energía que recorren la línea y una punta pulsante (`beamStyle: 'psychic'`); y `Psicoataque` implosiona en el centro y estalla en tres ondas de choque y 54 esquirlas radiales (`aoeStyle: 'psychic'`). `Recuperación` usa `aoeStyle: 'recovery'`: disco y aro del color de la habilidad (rosa en Mew, verde en `Deseo` de Celebi) que cubren todo el radio, tres ondas que lo recorren y 56 motas que ascienden repartidas por el área. Cada impacto psíquico genera un núcleo blanco, un anillo violeta y 16 esquirlas que salen despedidas. Los colores van del violeta (`#AA68FF`) al malva claro (`#F2BEFF`).

El arco de ataque (`impactStyle: 'arc'`, usado por `Placaje`) expande tres frentes curvos con la apertura del cono desde el lanzador hasta su borde, con la geometría estática y solo escalado y fundido: sirve para leer la dirección y el alcance del golpe sin tapar el cuerpo. Su abanico base queda muy tenue.

El agua tiene estilos propios con mezcla normal, para que el azul se lea sobre cualquier terreno: el proyectil (`projectileStyle: 'water'`) son tres burbujas pequeñas que giran entre sí alrededor de un centro común mientras avanzan, con destellos que patinan por su superficie; el haz (`beamStyle: 'water'`) es un chorro fuerte a presión: neblina exterior, cuerpo azul con bultos turbulentos que recorren la línea, núcleo blanco con vetas rápidas, espuma en la boca del lanzador, partículas de rocío y una salpicadura de ondas y gotas en la punta; el impacto (`impactStyle: 'water'`) es una salpicadura con núcleo, dos ondas en el suelo y gotas radiales; y `aoeStyle: 'water'` llena el disco de chorros 3D con silueta de salpicadura —base estrecha, cuerpo acampanado, corona ondulada, labio interior, charco y gotas— repartidos por toda la superficie. Cada chorro es una malla de revolución con color por vértice (azul → cian → blanco) y hay cuatro variantes de onda que giran y respiran, así que se leen desde cualquier cámara; el conjunto va sobre un relleno tenue y un aro de borde. Es el visual de `Marea` de Lugia. `aoeStyle: 'primordialPulse'` es el de `Pulso Primigenio` de Kyogre: un estanque profundo con un disco interior que respira y un aro de borde que sostiene el área, sobre el que se abren dos cúpulas de presión —la segunda más ancha y alta— con tres cáscaras translúcidas cada una. Las cúpulas crecen desde el suelo, vibran como una membrana y colapsan antes del golpe siguiente; sus bandas de refracción se pegan a la superficie, 52 gotas orbitan dentro del volumen y dos ondas de choque marcan los beats. El segundo pulso añade una onda verde-cyan con la curación a aliados. Todo se anima en el vertex shader con `MOTION_PRIMORDIAL_POOL`, `MOTION_PRIMORDIAL_RING`, `MOTION_PRESSURE_DOME`, `MOTION_PRESSURE_BAND` y `MOTION_PRESSURE_ORBIT`: no hay chorros verticales y la CPU solo actualiza `uEffectTime`, así que el área cuesta un puñado de draw calls y no transforma entidades por frame.

El aura de Lucario usa tres estilos nuevos: el proyectil (`projectileStyle: 'aura'`) es una esfera con núcleo blanco, cuerpo azul translúcido, dos anillos girados que la envuelven, cuatro motas en órbita y una estela corta de esferas; el impacto de la esfera (`impactStyle: 'aura'`) expande un núcleo, un cuerpo azul, dos ondas y siete motas radiales. `impactStyle: 'steel'` dibuja tres tajos largos que se cruzan, esquirlas metálicas y chispas con un destello pequeño, y en melee usa dos filos de acero en lugar de las tres zarpas blancas de `Arañazo`. `impactStyle: 'fighting'` escalona tres focos de golpe con líneas cruzadas, una onda azul en el suelo y polvo de aura, y en melee avanza cuatro frentes curvos en vez de tres. Los tres usan mezcla normal para que el azul y el acero se lean sobre terreno claro.

Greninja añade el lenguaje de sombra y shuriken. `projectileStyle: 'shuriken'` dibuja una estrella de cuatro puntas que gira en el plano de vuelo, con un núcleo blanco y una estela de gotas; el `impactStyle: 'shuriken'` expande esa misma estrella de agua sobre el punto de golpe, con dos ondas y gotas radiales. `projectileStyle: 'shadow'` queda disponible para futuros ataques a distancia de tipo Sombra: es un orbe violeta con tres jirones en órbita y estela de esferas. `impactStyle: 'dark'` combina un núcleo claro, tres tajos cruzados, humo violeta y jirones que suben, y en melee usa dos filos violetas en lugar de las tres zarpas de `Arañazo`. `beamStyle: 'dark'` es una columna violeta con núcleo claro, jirones de oscuridad que orbitan la línea y anillos que viajan hasta la punta, todo con mezcla normal para que el violeta no se lave sobre terreno claro.

La `Explosión` de Voltorb usa `aoeStyle: 'explosion'`: destello blanco central, cúpula de energía, tres ondas de choque concéntricas en el suelo, cuatro arcos eléctricos que cruzan el diámetro girando, escombros que salen despedidos y humo que se eleva. El relleno del suelo y la cúpula se abren hasta el radio completo del daño, de modo que la deflagración ocupa toda el área marcada por el aro y no deja el borde vacío. Las ondas y los escombros usan mezcla normal para que el amarillo se lea sobre terreno claro; el destello y los arcos son aditivos.

`aoeStyle: 'thunder'` es el de `Trueno`: primero cae un rayo desde lo alto del cielo, dibujado con una cinta zigzagueante blanca y un halo amarillo más ancho que crece desde arriba hasta el centro del área; al tocar el suelo detona la misma explosión eléctrica de `aoeStyle: 'explosion'` (destello, cúpula, ondas, arcos, escombros y humo), de forma que el impacto se lee como un rayo que revienta el punto marcado y no como una explosión sin origen. El rayo se apaga con un parpadeo rápido mientras la deflagración sigue su ciclo.

Gengar añade el lenguaje fantasma: `projectileStyle: 'ghost'` es un orbe morado con núcleo claro, tres jirones que ondulan detrás, dos ojos que parpadean y una estela de esferas. `impactStyle: 'ghost'` expande un cuerpo oscuro, dos ondas, jirones que suben y un par de ojos fugaces, y en melee usa tres trazos violetas. `beamStyle: 'ghost'` se usa en `Come Sueños`: columna morada con jirones en órbita, anillos viajeros y ojos en la punta. `aoeStyle: 'ghost'` queda implementado para futuras habilidades de área de tipo Fantasma: dibuja un anillo, jirones y ojos alrededor del borde. En cono (`Alarido` de Raikou) lanza tres frentes curvos del vértice al borde, jirones que viajan por el abanico y ojos que parpadean dentro del área.

Moltres añade el lenguaje de aire: `projectileStyle: 'air'` son dos ruedas de aspas de viento cruzadas que giran alrededor del eje de vuelo, con núcleo claro, halo del color de la habilidad y una estela de plumas; `impactStyle: 'air'` expande tres ondas finas, seis ráfagas radiales y plumas que suben y caen, y en melee avanza tres frentes curvos del color de la habilidad. `aoeStyle: 'air'` dibuja dos anillos finos en el suelo, aspas que giran dentro del radio y plumas en espiral, y es el visual de `Ataque Celeste`. `aoeStyle: 'cyclone'` es el huracán de `Ciclón` de Lugia (se dibuja uno por cada vórtice): tres brazos espirales de nube en cuatro capas de altura, 74 nubes volumétricas repartidas por los brazos, la banda exterior y el muro de dos anillos que rodea al ojo, un ojo azul oscuro con su aro y un aro tenue de radio; todo el vórtice gira a 300°/s, respira en vertical y las nubes suben y bajan con fases distintas. `aoeStyle: 'heat'` es el de `Onda Ígnea`: tres anillos de llamas reales, columna central, partículas de fuego, brasas y un vórtice de viento que gira por encima, para que se lea como una onda de calor y no como viento. Cuando el área es un cono, el estilo reutiliza el chorro de fuego de `Fuego Sagrado` para que `Aliento Ígneo` salga del vértice y llene el abanico en vez de inscribir un disco. `beamStyle: 'air'` es una columna de viento con tres hélices, anillos viajeros y plumas arrastradas; lo estrena el `Aerochorro` de Lugia. Los tintes claros de todos estos efectos se derivan del color de la habilidad con `tintColor`, así que el mismo estilo se lee naranja cálido en Moltres y azul plateado en Lugia; el blanco y los filos usan mezcla normal para leerse sobre el terreno y el color de la habilidad aporta los acentos aditivos.

Articuno añade el lenguaje de hielo: `projectileStyle: 'ice'` es un grupo de cristales que gira alrededor de un núcleo blanco con estela de esquirlas; `impactStyle: 'ice'` expande un destello, un cuerpo azul, dos ondas de escarcha, esquirlas y copos; `beamStyle: 'ice'` es una columna azul con núcleo blanco, cristales incrustados que giran, anillos de escarcha y una punta de cristales; `aoeStyle: 'ice'` tiñe el suelo de azul, dibuja anillos finos y hace brotar 26 púas de cristal repartidas por todo el radio, con niebla fría y destellos, y es el visual de `Viento Gélido`; en cono, `Tajo Gélido` cambia al zarpazo de hielo: dos juegos de garras que se cruzan de vértice a borde, con esquirlas, niebla y chispas recorriendo el ángulo real del área. y `aoeStyle: 'blizzard'` es el de `Ventisca`: 26 cristales caen desde el cielo, se clavan en el suelo y quedan sobresaliendo mientras el área se enfría, con copos, niebla y un destello inicial. Los cristales son prismas hexagonales irregulares con normales planas, color por cara (blanco hielo, cian, azul medio y azul profundo) y material iluminado, así que cada faceta se sombrea y el cristal se lee en 3D. El azul y el blanco usan mezcla normal para no lavarse sobre hierba o arena; solo los destellos son aditivos.

Tyranitar añade el lenguaje de roca y tierra: `projectileStyle: 'rock'` es un pedrusco facetado que gira con dos esquirlas en órbita y una estela de polvo; `impactStyle: 'rock'` expande un núcleo claro, dos ondas, esquirlas de piedra y grietas radiales; `impactStyle: 'ground'` cambia las esquirlas por losas de suelo que se levantan, rocas pequeñas que caen y más polvo, y es el golpe por objetivo de `Terremoto`; `beamStyle: 'rock'` levanta una línea de estalagmitas desde el lanzador hasta el objetivo, con una grieta luminosa y polvo a lo largo del recorrido; y `aoeStyle: 'ground'` dibuja un disco agrietado con anillos de polvo y una lluvia de rocas pequeñas que caen del cielo y levantan polvo al impactar, con mezcla normal para que el marrón se lea sobre hierba, arena o asfalto. Las partículas reutilizan la textura procedural de polvo (`createDustCanvas`); las rocas de la lluvia son esferas de baja poligonización y las estalagmitas del haz, conos facetados, todas con material iluminado, así que cada cara recibe luz distinta y la piedra tiene volumen en todas las vistas.

La Mordida de Tyranitar usa `impactStyle: 'jaw'`: materializa una mandíbula 3D en el centro del cono, con dos filas de colmillos blancos semitransparentes (11 arriba y 10 abajo, desfasadas media pieza para que se intercalen) que giran sobre una bisagra en la garganta. La boca se abre y se cierra de golpe con un pequeño rebote, y se desvanece después. Mantiene el arco melee en blanco como guía del área de golpe, y el impacto de cada objetivo suma tres marcas de colmillos cruzadas y una lluvia de esquirlas, también blancas. Los dientes son conos compartidos, así que el efecto reutiliza geometría y no crea mallas nuevas por golpe.

El proyectil de `Impactrueno` tiene un visual eléctrico propio: núcleo brillante, halo, tres arcos zigzagueantes que giran y parpadean, y una estela orientada hacia la dirección de vuelo. Al impactar genera una pequeña explosión eléctrica con núcleo, halo, arcos cortos y anillo en el suelo. Se configura con `projectileStyle: 'electric'` e `impactStyle: 'electric'`; el resto usa el orbe y el impacto estándar. `Rayo` usa también `impactStyle: 'electric'`, así que cada enemigo alcanzado por el haz recibe su propia explosión eléctrica.

Cada habilidad declara tres tiempos: `startup` (desde la pulsación hasta el efecto), `active` (ventana del golpe, dash o haz) y `recovery` (bloqueo posterior). Durante el `startup` el Pokémon se queda quieto y no puede lanzar otra habilidad, salvo que use `moveWhileStartup`; el efecto sale exactamente en `startup`. Si recibe un golpe durante la preparación, el casteo se cancela y se retira el efecto 3D que ya hubiera salido; si el golpe no es letal y el efecto aún no había salido, el enfriamiento restante de esa habilidad se queda como máximo a la mitad. Las habilidades con `armorPool` tienen **armadura de casteo**: cada golpe resta su daño final a un pozo sin mitigarlo y, mientras quede, no cancela el casteo ni aplica hitstun, empuje o flinch. Cuando el daño acumulado agota el pozo, el casteo se rompe; los estados, el control explícito y los golpes letales la ignoran. La ventana de armadura y de cancelación es el `startup`, salvo cuando `interruption.phase` es `'entire'`, donde cubre todo el casteo. `interruption.ignoreSources` decide qué fuentes no cuentan como intento de interrupción: por defecto `['tick']`, así que los ticks de un área persistente solo rompen el casteo si la habilidad declara un array vacío. Una fuente ignorada no intenta cortar aunque el golpe sea de control o letal. Cuando el daño acumulado agota la armadura, el casteo se rompe y se retira su área persistente y su efecto 3D. Mientras la ventana está abierta, la armadura se dibuja como una **franja metálica sobre la barra de vida**, tanto en la flotante de PlayCanvas como en la del HUD: se alinea a la derecha con el tramo verde de la vida actual, comparte su altura, su ancho representa la armadura restante respecto a la vida máxima y se recorta contra el borde izquierdo si supera la vida actual; el tooltip del HUD muestra el valor restante y el máximo. El cuerpo se adapta al tiempo definido en código: su `HitFrame` se ancla al instante del efecto y el resto del clip se reparte entre `active` y `recovery`. La simulación autoritativa corre a paso fijo de 60 Hz, así que el instante del efecto no depende del framerate del render.

La animación se elige con `.animation('shoot')` y la carga con `.startup(segundos, { animation: 'charge' })`. Si no se declara ninguna de las dos, no se reproduce animación y el Pokémon mantiene su reposo.

Las habilidades con `shape: 'aoe'` separan su aviso en dos capas. El **aro del borde** usa el color del equipo lanzador y muestra el radio real del área: aparece al empezar el `startup`, se mantiene durante el efecto y se apaga al terminar (`aoeDuration`); si el lanzamiento se cancela (golpe, KO o choque), se retira de inmediato. La **capa de preparación** añade relleno tenue, un disco que se llena hasta el impacto y un destello final, y solo dura el `startup`. El centro y el aro se fijan al empezar el lanzamiento salvo que la habilidad declare `aoePrepareMovement` o `area.followCaster`, que recolocan el aviso cada frame durante la preparación (como `Explosión` o el remolino de `Giro Fuego`); el efecto de la habilidad (llamas, hojas, cristales...) empieza justo después del `startup`. Las áreas sin preparación crean el aro al ejecutarse y lo mantienen toda su duración. `Giro Fuego` prepara `0,5 s`, `Anillo Ígneo` `0,75 s`, `Onda Ígnea` `0,3 s`, `Ataque Celeste` `0,8 s`, `Viento Gélido` `0,3 s`, `Ventisca` `0,75 s`, `Lluevehojas` `0,75 s` y `Terremoto` `0,45 s`; `Paralizador` es melee y prepara `0,2 s`.

El flag `moveWhileStartup` (`.startup(segundos, { move: ... })`) decide cómo se mueve el Pokémon durante la preparación. Acepta `boolean | number`: por defecto es `false` (queda clavado), `true` usa la velocidad normal y un número es un multiplicador de velocidad (`0` bloquea). Si permite moverse, el movimiento sigue funcionando, pero el cuerpo conserva el rumbo fijado al lanzar y el centro del área y su marca permanecen fijados donde se lanzó: el Pokémon puede salir de la zona mientras el ataque sigue cargándose. La excepción son las áreas con `aoePrepareMovement` o `area.followCaster` (como `Giro Fuego`), cuyo centro y aro se mantienen pegados al lanzador. `Giro Fuego` usa `followCaster`; `Anillo Ígneo` lo mantiene desactivado para que la definitiva arraigue al lanzador.

El movimiento se controla fase a fase con `startUp.move` y `active.move`, independientemente de la cancelación. Qué golpes cortan un casteo se declara en `interruption.ignoreSources`: por defecto se ignoran los ticks de área (`['tick']`); un array vacío hace que también los ticks cuenten, y `['hit']` ignora los golpes directos.

Durante el casteo el rumbo del cuerpo y del aviso solo cambia con el stick derecho, y nunca sale del `maxAngle`/`turnRate` declarados en `startUp.aim` o `active.aim`. Antes del startup, la colocación previa de un área mueve solo el aviso: el cuerpo sigue su movimiento normal y no adopta ese rumbo hasta que empieza el casteo. Se confirma con el mismo botón de la habilidad o con A/X (Enter o Espacio en teclado). En los conos, el ángulo del aviso sigue al stick derecho al instante. En los círculos, el aviso mantiene la distancia elegida al lanzador aunque te muevas; el stick derecho la cambia dentro del alcance y los colliders solo la recortan mientras haya obstáculo. Un golpe recibido no retira la colocación; solo la cancelan el botón de cancelar, la muerte o el respawn. El stick izquierdo desplaza sin girar al Pokémon. `facingDuringCast` queda obsoleto.

Algunas habilidades pueden declarar un **autodaño** con `selfDamage`, como fracción de la vida máxima del lanzador. Se aplica después del efecto, así que la habilidad siempre llega a ejecutarse, y **nunca le quita la última vida**: si el golpe lo dejaría a 0, conserva 1 PV. `Explosión` de Voltorb usa `0.35`, que con sus 115 PV son 40 PV por uso.

Las áreas reparten su daño de tres formas con `aoeDamageMode`:

- `once`: un único golpe al completar el `startup`.
- `overtime-global`: el área permanece `aoeDuration` segundos y golpea cada `aoeTickInterval` a los enemigos que sigan dentro. Los ticks están alineados al área: entrar tarde no recupera los anteriores. En este modo `power` se interpreta como **daño por segundo**, así que cada tick usa `power × aoeTickInterval`. Los ticks no aplican hitstun, knockback ni cancelan lanzamientos: solo restan vida, muestran número de daño e impacto. La excepción son los casteos con `ignoreSources` vacío: sus ticks sí cuentan como intento de interrupción, consumen armadura y, al agotarla, retiran el área persistente y su efecto 3D.
- `overtime-target`: cada objetivo lleva su propio temporizador desde que entra. El primer tick cae al entrar y luego cada `aoeTickInterval`; al salir se descarta su estado, así que una reentrada empieza de cero. El daño total depende del tiempo expuesto y no hay una fase global que se pueda explotar. El `resolve` recibe el `elapsed` global del área y el `elapsed`/`tick` propios del objetivo en cada entrada de `targets`. El coste es más estado por área y jugador.

En los tres modos el área visible dura `aoeDuration`: el aro del equipo, el anillo del estilo y las llamas que salen del suelo se mantienen hasta el final y se apagan en los últimos 0,3 s. En `once` el daño se aplica una sola vez al inicio y las llamas quedan como residuo visual; si quieres que sigan dañando, cambia la habilidad a `overtime-global` o `overtime-target`.

Las áreas pueden mover su aviso durante la preparación con `aoePrepareMovement`. La función se evalúa cada frame del `startup` (antes de disparar el efecto) con la misma información que `aoeMovement`, pero `duration` es el `startup` y `elapsed` cuenta desde el inicio del casteo; el motor mueve con ella la marca del equipo y usa el centro resultante al lanzar el efecto. Es lo que usan `Explosión` o `Excavar` para que el aro siga al lanzador mientras se mueve. Sin esta función, el centro y la marca quedan fijados al empezar el lanzamiento.

Las áreas con ticks pueden mover su centro durante la duración con `aoeMovement`. La función se llama cada frame con el tiempo transcurrido (`elapsed`), la duración, el centro original (`originX`/`originZ`), la dirección del lanzamiento (`dirX`/`dirZ`), el lanzador y la definición, y devuelve el centro actual en coordenadas de mundo. El motor mueve con él el cálculo de cada tick, el aro del equipo y el efecto visual. Por ejemplo, una columna que avanza en la dirección del lanzamiento:

```ts
.area('whirl', 'overtime-global', 3, 0.5)
  .aoeMovement(({ originX, originZ, dirX, dirZ, elapsed }) => ({
    x: originX + dirX * elapsed * 1.5,
    z: originZ + dirZ * elapsed * 1.5
  }))
```

En los **conos**, `aoeMovement` también puede devolver `dirX`/`dirZ` para girar el abanico alrededor de su vértice. El motor normaliza la dirección, la usa en la geometría de cada tick, en la IA y en la rotación del efecto y la telegrafía. El giro es progresivo: `aoeTurnRate` fija los grados por segundo con los que el eje se acerca a la dirección objetivo (`0` lo aplica de golpe). `Fuego Sagrado` lo usa para seguir el apuntado del jugador con un límite de ±15° respecto al eje de lanzamiento y 60°/s de giro:

Para esquivar, la IA no usa solo la geometría actual: `buildBotHazards` añade muestras futuras de `aoeMovement` (0,15/0,30/0,45 s). En las áreas circulares desplaza los círculos; en los conos desplaza el vértice y gira el eje respetando `aoeTurnRate`. Así los bots empiezan a apartarse antes de que el área llegue o de que el abanico termine de girar.

```ts
.aoeMovement(({ caster, originX, originZ, dirX, dirZ }) => {
  const base = Math.atan2(dirX, dirZ);
  const aim = caster.aimYaw ?? caster.facing ?? base;
  const turn = Math.max(-15 * DEG, Math.min(15 * DEG, aim - base));
  return {
    x: originX,
    z: originZ,
    dirX: Math.sin(base + turn),
    dirZ: Math.cos(base + turn)
  };
})
.aoeTurnRate(60)
```

Un área circular puede estar formada por **varios círculos** con `aoeCircles`. Cada entrada es un desplazamiento respecto al centro —`offsetX` hacia la derecha del lanzamiento y `offsetZ` hacia delante— y un radio opcional; el motor los rota con la dirección, así que el patrón gira con el apuntado y se mueve con `aoeMovement`. El daño, los bots y la navegación tratan el área como la unión de sus círculos; el hueco entre ellos no golpea.

```ts
.radius(1.2)
.aoeCircles([
  { offsetX: -2.5, offsetZ: 0 },
  { offsetX: 0, offsetZ: 2.5, radius: 1.8 },
  { offsetX: 2.5, offsetZ: 0 }
])
```

Por defecto cada círculo dibuja su propio efecto. Con `.aoeCircleFx('grouped')` el estilo se dibuja una sola vez sobre el conjunto (útil para visuales caros o cuando el estilo es un volumen grande que no conviene repetir); la telegrafía sigue marcando cada círculo. Los círculos se dibujan a su radio exacto, sin sumar el hurtbox mayor, para que no se fundan en una mancha; el golpe solo añade el cuerpo del objetivo. El daño radial de un patrón se mide desde cada círculo, así que cada impacto tiene su propio centro al 100 %.

Con `aoeCircles` vacío (el valor por defecto) el área es el círculo único de siempre.

Sin `aoeMovement` el centro queda fijo donde se lanzó, como hasta ahora.

Las áreas pueden escuchar tres eventos de su ciclo de vida con `onStart`, `onCast` y `onEnd`. Reciben el mismo contexto que `resolve` (objetivos dentro del área y servicios para golpear, empujar, ralentizar, curar o revivir) más `combatFx`, y se ejecutan en este orden: `onStart` al empezar el lanzamiento (antes del `startup`), `onCast` al aparecer el área (antes del primer golpe o tick) y `onEnd` al terminar —cuando se agota `aoeDuration` o, en las áreas de un solo golpe, cuando acaba su duración visual—. El `power` del contexto es la potencia bruta de la habilidad, sin el escalado por tick. Los eventos también pueden ocultar al lanzador con `setCasterHidden(true)` y volver a mostrarlo con `setCasterHidden(false)`: `Excavar` lo usa para esconderse y volverse invulnerable durante 2 s en `onStart`, ganar un 50 % de velocidad, seguir el aviso con `aoePrepareMovement` y reaparecer en `onCast` con su erupción de tierra; la invulnerabilidad se retira en ese mismo `onCast`.

Las áreas pueden usar **daño radial** con `radialDamage: true`. El centro siempre hace el 100 % de la potencia y el borde hace `radialMinDamage`, con interpolación lineal según la distancia. Por defecto `radialMinDamage` vale `0`, así que el borde no hace daño; con `0.35` el borde hace el 35 %. Funciona igual en `once` y en los modos con ticks (el multiplicador se aplica a cada tick). `Psicoataque` es el primer caso: 100 % en el centro y 35 % en el borde. El resto de áreas siguen haciendo daño completo porque `radialDamage` es `false` por defecto.

`Giro Fuego` usa `overtime-global` (40/s durante 2,4 s, ticks de 0,4 s) y `Terremoto` también (40/s durante 2,5 s, ticks de 0,5 s), así que el área golpea varias veces a quien se quede dentro. `Anillo Ígneo` usa `once` con `aoeDuration: 0,5`, así que su explosión golpea una vez y el estallido de llamas dura medio segundo.

La animación de preparación se controla desde `startup(segundos, { mode, speed, animation })`:

- `animation`: animación propia del `startup`. Si se omite, se usa la animación de lanzamiento (`animation`). Si no hay ninguna, la habilidad no reproduce animación.
- `mode: 'once'` (por defecto): el clip de carga se retima para que su `HitFrame` coincida con el efecto.
- `mode: 'loop'`: repite el clip a `speed` (1 = normal) durante todo el `startup`.

Por ejemplo, `Rayo` prepara `0.35 s` con `Shock` en modo `once`, así que el clip se ajusta para terminar en el `HitFrame` justo al salir el haz. `Psíquico` de Mewtwo usa la animación `shoot` durante sus `0.4 s` de preparación y después vuelve al reposo, porque no declara animación de lanzamiento. `Psicoataque` se carga con `charge` durante `0.8 s`.

Cuando el `startup` reutiliza la animación de lanzamiento (el caso de `Rayo` e `Impactrueno`), el plan no reinicia el clip al ejecutar: continúa desde el `HitFrame` hacia `ReturnFrame` durante `active`/`recovery`. Si se declara una animación de carga distinta, la preparación y el lanzamiento reproducen cada una su propio clip.

El modo `loop` solo afecta al clip de carga: caminar, reposo y el resto de clips siguen en bucle. Así un `startup` móvil sin animación propia, como `Giro Fuego`, no deja la animación de andar congelada en su último frame.

## Mapas definidos por JSON

Cada mapa vive en `public/maps/` y se carga con `fetch` al arrancar, así que se puede editar sin recompilar. `public/maps/index.json` lista los mapas disponibles: la ruta `/lobby` permite cambiar entre ellos con un slider de vistas previas. La elección vive solo en memoria, no en la URL, y al recargar se vuelve al primer mapa del índice.

Un mapa es una **rejilla rectangular de tipos de terreno** más sus respawns, separadores (cordilleras y muros) y ajustes de cámara:

```json
{
  "id": "mi-mapa",
  "name": "Mi mapa",
  "tileSize": 1,
  "waterHeight": 0,
  "spawn": { "x": -4, "z": 4 },
  "respawns": [
    { "team": "blue", "x": -6, "z": 6, "radius": 3.2 },
    { "team": "red", "x": 6, "z": -6, "radius": 3.2 },
    { "team": "yellow", "x": 6, "z": 6, "radius": 3.2 },
    { "team": "green", "x": -6, "z": -6, "radius": 3.2 }
  ],
  "mountains": [
    { "kind": "mountain", "width": 2.2, "points": [[-2, 0], [0, 1], [2, 0]] },
    { "kind": "wall", "width": 1.2, "points": [[-3, -3], [3, -3]] },
    { "kind": "volcano", "width": 4, "points": [[0, 0]] }
  ],
  "pickups": [
    { "type": "potion", "x": -1, "z": 1 },
    { "type": "superPotion", "x": 2, "z": -2 }
  ],
  "tiles": [
    ["jungle", "jungle", "lane", "jungle"],
    ["jungle", "waterLow", "waterLow", "jungle"],
    ["jungle", "waterHigh", "waterLow", "jungle"],
    ["jungle", "jungle", "lane", "jungle"]
  ]
}
```

- La fila 0 es el **norte** (Z negativa) y la columna 0 el **oeste** (X negativa). Todas las filas de `tiles` deben tener el mismo número de columnas; el ancho y el alto pueden ser distintos.
- `tileSize` es el lado de cada celda en unidades de mundo. `waterHeight` es la altura de la lámina de agua **sobre el suelo**: `0` (por defecto) la deja a ras, sin separación visible.
- Los `TerrainId` disponibles son `jungle`, `lane`, `road`, `sand`, `waterLow`, `waterHigh`, `base`, `tallGrass`, `fire`, `electric`, `ice`, `poison`, `ghost`, `fairy`, `desert`, `park` y los cuatro santuarios de equipo `teamRed`, `teamBlue`, `teamYellow` y `teamGreen`. Sus nombres y tipos Pokémon están en `src/game/terrain.ts` (`TERRAINS`). Los santuarios no tienen tipo Pokémon y solo dejan pasar al equipo indicado por su nombre.
- `respawns` define la base y los puntos de aparición de cada equipo. `radius` es el radio de la plataforma y del anillo; si un equipo tiene varios respawns, los jugadores se reparten entre ellos. Debe haber entre **2 y 4 equipos** (`red`, `blue`, `yellow`, `green`): el mapa decide cuántos participan. Con dos equipos el tope es de 4 jugadores por equipo; con tres o cuatro, de 2.
- `mountains` son polilíneas con ancho; bloquean el paso y la línea de visión, y proyectan su cuña de sombra. `kind` elige el aspecto: `mountain` (picos de piedra, por defecto), `wall` (sillería con almenas) o `volcano` (cono truncado de roca con cráter de lava). La colisión y la visión son idénticas en los tres. Un `volcano` es una pieza única de huella cuadrada: `width` es el lado del cuadrado y `points` contiene solo su centro, por ejemplo `[[2, -3]]`.
- `pickups` coloca objetos recogibles en coordenadas de mundo. `type` referencia el catálogo de `src/game/items.ts` (`potion`, `superPotion`); la definición del objeto (modelo, cooldown y efecto) no se duplica en el mapa. Al recogerlo se muestra su modelo vacío y reaparece en el mismo sitio cuando termina el cooldown.
- `spawn` es el punto al que mira la cámara mientras se carga la partida. Si falta, se usa el respawn azul (o el primero disponible).
- Los calveros, el agua y su decoración 3D se derivan de las celdas: cada grupo conexo de un terreno decorativo se convierte en una región poligonal, y cada cuerpo de agua se triangula para colocar la lámina superficial.
- `public/maps/map.schema.json` describe el formato para que el editor valide los archivos. Los mapas existentes lo referencian con `"$schema": "./map.schema.json"`.

Para añadir un mapa, crea `public/maps/<id>.json` y añade su entrada a `public/maps/index.json`:

```json
{
  "maps": [
    {
      "id": "mi-mapa",
      "name": "Mi mapa",
      "file": "mi-mapa.json",
      "teams": ["red", "blue", "yellow", "green"]
    }
  ]
}
```

El campo `teams` del índice declara los equipos activos del mapa (2-4) y debe coincidir con sus respawns; es lo que usa el lobby para mostrar las columnas correctas antes de cargar el escenario. `pnpm maps:previews` también lo recalcula y lo escribe automáticamente.

Los previews del slider se generan con `pnpm maps:previews`: el script lee cada archivo del índice, dibuja la rejilla con la paleta del editor y guarda `public/maps/previews/<id>.png`, actualizando el campo `preview` de `index.json`. Hay que volver a ejecutarlo al añadir o editar un mapa.

`perf-256.json` es un mapa de estrés de 256 × 256 celdas (`tileSize` 0.5 y `waterHeight` 0) con quince de los dieciséis terrenos tipados, ocho distritos elementales, un lago central y puentes. Sirve para medir el rendimiento de mapas grandes en el lobby.

## Estado atmosférico

Los cambios atmosféricos se activan en el lobby, en **Clima · Cambios atmosféricos**, y están **desactivados por defecto**. Con el ajuste desactivado todas las partidas se juegan en **Despejado**; al activarlo, cada partida sortea un **clima global** al arrancar. El estado se mantiene durante toda la partida, se anuncia en la barra superior del HUD y se aplica a la vez al render y al combate. La definición completa vive en `src/game/atmosphere.ts`; `src/game/atmosphereVisuals.ts` se encarga de la capa visual y `src/game/world.ts` le pasa el cielo, las luces y las texturas.

| Estado | Efecto de combate | Aspecto |
| --- | --- | --- |
| Despejado | Sin efectos | Cielo y luz base |
| Sol | Fuego +25 %, Agua -25 % | Luz cálida y motas doradas |
| Sol abrasador | Fuego +50 %, Agua -50 % | Cielo anaranjado y resplandor |
| Lluvia | Agua +25 %, Fuego -25 % | Cielo gris, lluvia y niebla baja |
| Diluvio | Agua +50 %, Fuego -50 % | Lluvia densa, ambiente oscuro |
| Tormenta de arena | 2 % de PV cada 3 s a quien no sea Tierra, Roca o Acero; Visión -10 % | Rachas de polvo y calima |
| Granizo | 2 % de PV cada 3 s a quien no sea Hielo | Granos de hielo y cielo frío |
| Niebla | Visión -25 % | Bancos de niebla y niebla de escena cerrada |
| Turbulencias | Proyectiles y haces -20 %; movimiento -10 %, Volador +10 % | Ráfagas de polvo y viento |
| Tormenta | Eléctrico +30 %, Agua +15 %, Fuego -25 % | Lluvia oscura con rayos |
| Nieve | El Hielo recibe 25 % menos daño | Nevada y luz fría |

El daño residual de arena y granizo **nunca baja de 1 PV**: el clima no puede dar KOs ni sumar al marcador. Los multiplicadores de clima se aplican al final del cálculo de daño, después de crítico, STAB, efectividad y Protección, y los proyectiles de turbulencias usan el mismo pipeline que el resto de golpes. El clima también modula la niebla de guerra: el factor de visión se multiplica por el rango de cada observador, incluidos los bots, y el HUD muestra el rango efectivo.

## Editor de mapas

El menú principal (`/`) y la sala de equipos (`/lobby`) enlazan a **Editor**, que también se abre directo en `/editor`. Permite crear un mapa jugable sin editar el JSON a mano:

1. **Dimensiones**: al entrar sin borrador pide id, nombre, ancho y alto de la rejilla (8–128 cada uno), `tileSize`, `waterHeight` y terreno de fondo. También puede cargar un mapa existente de `public/maps/` o importar un archivo `.json`.
2. **Dibujo**: rejilla 2D con los dieciséis terrenos tipados y los cuatro santuarios de equipo. Herramientas de lápiz (interpola al arrastrar para no dejar huecos), relleno, rectángulo y borrador. El clic derecho borra. `Ctrl+Z` / `Ctrl+Y` deshacen y rehacen.
3. **Bases**: las herramientas de base azul y roja (teclas `1` y `2`) colocan cada respawn en el centro de una celda. El radio se ajusta en el panel derecho y se aplica a ambas bases.
4. **Separadores**: la herramienta Separador (`M`) traza una polilínea haciendo clic en las celdas. En el panel derecho eliges si es cordillera o muro, y también puedes cambiar el tipo de uno ya existente. El doble clic o `Enter` cierra el trazado y el clic derecho quita el último punto. Los puntos se pueden arrastrar y las líneas admiten nuevos vértices con doble clic; el clic derecho sobre un punto lo elimina. El ancho se ajusta por separador en el panel derecho y `Supr` borra el seleccionado.
5. **Objetos**: la herramienta Objeto (`P`) coloca la poción elegida en el centro de una celda. Puedes cambiar el tipo del objeto de una celda volviendo a hacer clic y el clic derecho lo elimina. El panel derecho lista los objetos colocados y permite borrarlos.
6. **Exportación**: `Exportar JSON` descarga `<id>.json` y `Copiar JSON` lo pone en el portapapeles. La validación impide exportar sin id válido, sin nombre, sin las dos bases, con separadores incompletos o con objetos fuera de la rejilla.

El borrador se guarda en `localStorage` (`newpoke.map-editor.draft.v1`) y se recupera al volver a abrir el editor. Para jugar el mapa, guarda el archivo en `public/maps/<id>.json` y añade su entrada a `public/maps/index.json`.

El editor dibuja y edita separadores (`mountains`), pero no cambia el `spawn` de cámara, que conserva al importar y exportar. El ancho y el alto de la rejilla pueden ser distintos; al redimensionar, los separadores se desplazan con el terreno. Si un mapa importado declara varios respawns por equipo, el editor conserva el primero de cada uno.

## Objetos recogibles

El catálogo vive en `src/game/items.ts`. Cada definición declara:

- `cooldownSeconds`: tiempo que el objeto permanece usado antes de reaparecer en el mismo sitio.
- `pickupRadius` y `height`: alcance de recogida y altura del modelo 3D en el mundo.
- `healHp`: PV fijos que cura; `0` en objetos que no curan.
- `canPickup({ player, pokemon })`: condición previa. Las pociones no se gastan si el Pokémon tiene la vida completa.
- `resolve({ player, pokemon, heal, showHeal })`: acción de resolución. Recibe el estado del jugador (`MatchPlayerState`) y la entrada del Pokémon (`PokemonEntry`), además de utilidades para curar y mostrar el número de curación.

Por defecto, **Poción** cura 50 PV con 20 s de cooldown y **Poción grande** cura 120 PV con 45 s. La recogida es automática al pasar por encima, exige que el equipo vea el punto y no atraviesa colliders; el estado es global: hay un solo objeto compartido por todos los jugadores. Al recogerlo se cambia al modelo vacío y, al terminar el cooldown, vuelve al modelo lleno.

Los objetos se ocultan con la niebla igual que los Pokémon: cada viewport tiene su propia copia en su capa de render y solo la muestra si la **máscara de niebla del equipo** deja ver ese punto. La máscara incluye los círculos de visión y las sombras de separadores y árboles, pero no la ocultación del terreno: los objetos no se esconden por arena, veneno o hierba alta. Así una poción se ve exactamente en las zonas que el jugador ve despejadas. La recogida además exige que no haya un collider entre el jugador y el objeto. En el menú se muestra una única copia sobre el mundo, sin niebla.

Los bots conocen las posiciones de todos los objetos desde el inicio, sin necesitar verlos, pero no saben si están disponibles o usados hasta que su equipo los ve. Cuando su vida baja del 70%, eligen destino puntuando la curación que aporta cada objeto, la distancia, el peligro de acercarse a la base enemiga y los enemigos visibles en el trayecto. Si ven uno usado, lo descartan sin caminar hasta él.

Los objetos usan el modelo 3D `public/models/items/potion.glb`, con variantes llenas teñidas por objeto y una variante vacía para el cooldown. El GLB se regenera desde `Potions3.blend` con `blender -b Potions3.blend -P tools/blender/export_item_glb.py`. Cada variante es una sola malla con un solo material, así que una poción visible cuesta un draw call. Para añadir un objeto nuevo basta con añadir su definición a `ITEM_DEFINITIONS`, incluirlo en `ITEM_IDS`, usar su `type` en los mapas y mapear su variante en `src/game/itemModels.ts`.

## Multijugador local

- **Sala de equipos en la misma pantalla**: la lista de mandos se refresca con el Gamepad API. Cada dispositivo tiene identidad propia (`kbd`, `pad-0`, `pad-1`…), así que un jugador puede unirse, cambiar de equipo, marcar listo o salir sin afectar a los demás.
- **Auto-equilibrio al entrar**: el nuevo jugador cae en el equipo con menos gente; después puede cambiar de lado mientras queden huecos. El límite es 4 por equipo.
- **Selección simultánea de Pokémon**: cada jugador tiene su cursor y su propio estado de listo. Los cursores se dibujan como chapas del color del equipo sobre la tarjeta, de modo que varios jugadores pueden ver a la vez dónde está cada uno.
- **Una cámara por jugador**: `computeSplitLayout` reparte el canvas en rejillas de 1 a 8 vistas (1×1, 2×1, 2+1, 2×2, 3+2, 3×2, 4+3 y 4×2). Cada cámara usa su propio `rect`, su aspect ratio y su capa de render.
- **Actores duplicados por viewport**: cada vista tiene su propia capa de render (`match-view-N`) con una copia de cada actor, para que cada cámara dibuje los cuerpos con su encuadre y su niebla. La cámara N solo dibuja el mundo y su propia capa.
- **Identidad de equipo**: el anillo del suelo se genera con el color del equipo y cada vista lleva el nombre, el Pokémon y el terreno del jugador.
- **Aparición en bases**: el equipo azul sale alrededor de su nexo en la esquina suroeste y el rojo en la noreste, mirando al centro del mapa. La cámara arranca detrás de cada jugador para que `W`/stick arriba avance hacia el centro.
- **Pausa compartida**: `Start` o `Esc` congelan la partida. Si la ventana pierde el foco durante el combate (alt-tab, minimizar o cambiar de pestaña), la partida se pausa sola. Desde la pausa se puede continuar, volver a elegir Pokémon, volver a elegir equipos o abrir controles y créditos.

> **Rendimiento**: cada vista vuelve a dibujar el mundo completo y sus actores. Con 7-8 jugadores el coste es alto; la demo baja el `maxPixelRatio` automáticamente a partir de 5 vistas. Si necesitas 8 vistas fluidas, reduce la calidad de sombras o el detalle de vegetación en `world.ts`.

## Bots

La sala de equipos (`/lobby`) permite añadir **bots** para completar los equipos sin necesidad de más mandos. El panel **Añadir IA** tiene un selector de dificultad (`Fácil`, `Normal`, `Difícil`), un botón por equipo y **Rellenar equipos** para completar ambos bandos hasta cuatro jugadores. Los bots eligen Pokémon con moveset, instinto común y se marcan listos solos; se pueden quitar con el mismo botón que un jugador humano. Su especie se decide **después** de los jugadores humanos: si un humano elige la que llevaba un bot, el bot pasa a rellenar otra de las que queden libres en el equipo.

Los bots **no ocupan un panel del splitscreen**: solo los jugadores humanos tienen cámara, capa y niebla propias. Un humano contra tres bots se sigue viendo a pantalla completa, y los bots aparecen como actores en esa vista. Aunque no tengan panel, sus ojos cuentan para la visión compartida del equipo. El motor separa `matchPlayers` (todos) de `views` (solo humanos) en `src/game/game.ts`; las copias del cuerpo 3D se indexan por vista, no por jugador.

### Cómo juega la IA

Cada bot produce el mismo `DeviceInputSnapshot` que un mando (`src/game/bot.ts`) y pasa por `stepPlayer`, así que comparte habilidades, cooldowns, colisiones, tiempos de casteo, daño y reglas de respawn con los humanos. La IA se divide en:

- **Percepción** (`vision.ts`): ve rivales dentro de su rango efectivo, con la ocultación del terreno y la línea de visión, y **comparte la visión del equipo**: también reacciona a lo que ven sus aliados vivos. Recuerda la última posición vista unos segundos según la dificultad.
- **Navegación** (`botNav.ts`): rasteriza colliders, agua profunda y santuarios de equipo sobre la rejilla del mapa y usa A* con simplificación de ruta. Cada bot considera transitable su propio santuario y bloqueado el de los demás equipos. Si el objetivo está a la vista y en línea recta, va directo.
- **Combate** (`bot.ts`): elige objetivo (prefiere heridos y mantiene el foco), selecciona habilidad por rango, forma, cooldown y situación, y usa el instinto común que le tocó (Protección, Impulso, Regeneración o Frenesí). También tiene en cuenta la **rampa de repetición**: si una habilidad acumula cooldown por usarla seguidas veces, su valor baja y el bot prefiere alternar cuando hay otra opción; el DPS del rival usa la duración observada de su último lanzamiento, no solo el cooldown base. Aplica las **condiciones atmosféricas** en daño por tipo, proyectiles y haces, velocidad, visión, defensa del Hielo bajo la nieve y daño residual de arena o granizo, que descuenta al estimar el intercambio. Además lee la **tabla de tipos**: prefiere rivales a los que sus ataques les hacen más daño, evita gastar habilidades poco eficaces y desconfía de los Pokémon que son eficaces contra él.
- **Instinto común**: Protección e Impulso se activan como cualquier botón, con tirada de uso y condiciones de vida/distancia. Regeneración y Frenesí son pasivas: Regeneración hace que, si el bot tiene poca vida y está oculto, se desplace despacio por puntos cercanos que sigan ocultos y no ataque ni use habilidades hasta recuperarse o ser descubierto; si le ven, se retira antes para romper la línea de visión. Frenesí no cambia su comportamiento, pero el bot se beneficia del reinicio de enfriamientos al matar.
- **Movimiento**: calcula su rango de combate con todas sus habilidades ofensivas (no solo con la elegida): usa las que tiene listas y, si no hay una seleccionada, toma el mayor alcance cómodo del kit para acercarse a la distancia de su arquetipo. En peleas de equipo reparte a los aliados en un abanico de plazas angulares alrededor del objetivo, a un radio acorde a su propio rango, para no aglutinarse en el mismo punto. Se acerca para encarar antes de lanzar. Si el rival es eficaz contra él mantiene algo más de distancia sin salirse del alcance de su habilidad; si resiste su daño, se acerca sin miedo. Si dos aliados se encuentran de frente, el de la plaza más alta cede el paso y retrocede; si aun así no progresa, deshace su rastro para salir del bloqueo en vez de empujarse indefinidamente. Tampoco se queda girando alrededor de un aliado detenido: si otro bot ya ocupa su destino, elige uno nuevo, y si avanza en círculo sin acercarse a él, da un paso lateral comprometido para romper la órbita.
- **Huida**: con poca vida se retira de un rival cercano y usa una curación si la tiene. También huye si el rival le supera claramente en tipos y ya está tocado. Un enemigo lejano visto solo por un aliado no la activa, y si llega a la base sin curación disponible la huida termina: vuelve a patrullar en vez de quedarse quieto allí.
- **Santuarios**: al huir busca primero la celda propia de santuario más cercana (hasta 32 u) antes que una cobertura normal. Una vez dentro no lo abandona por una poción exterior ni por una cobertura peor: se acerca a su base si esta también está protegida o mantiene la posición. Con Regeneración prefiere puntos dentro de su santuario, aunque el suelo no oculte. Si el objetivo se refugia en su propio santuario, lo penaliza cuando está fuera de alcance y se acerca solo al borde exterior para orbitar y atacar desde ahí, sin empujar contra la barrera.
- **Búsqueda**: sin rival visible, elige celdas transitables por el mapa, prefiere la mitad rival y evita las inmediaciones de ambas bases. En cuanto llega a un punto elige otro, así que no se queda esperando respawns ni acampa en la base enemiga.

El apuntado es **fiel al juego**: `facing` se deriva de la velocidad, igual que para un humano. Para disparar, el bot avanza un frame hacia el objetivo y lanza en ese mismo frame; no hay aim assist ni un `facing` artificial. Las habilidades de área se usan cuando el rival cae dentro del centro real del área (`range` por delante del lanzador), no cuando simplemente está cerca. Los bots no usan `Explosión` con poca vida y no curan a vida casi llena.

Los bots también **juegan con los `startup`**, pero no son infalibles: por cada lanzamiento rival deciden una sola vez si van a castigarlo (con una probabilidad que sube con la dificultad), reaccionan con un tiempo variable y estiman el tiempo restante con cierto error. Por eso a veces ignoran la ventana, reaccionan tarde o eligen una habilidad demasiado lenta. Si un rival visible está preparando un área, un cono o una línea que les va a alcanzar, intentan salir del área o de la línea; si se han comprometido a castigarlo y tienen una habilidad rápida que puede impactar antes de que termine el `startup`, la usan para **interrumpir** el lanzamiento (un golpe cancela el `ActiveCast`). Si el rival está clavado preparando algo que no les amenaza, pueden priorizarlo como objetivo y preferir ataques instantáneos frente a preparaciones largas. Durante sus propios `startup` móviles siguen reposicionándose, pero no encadenan otra habilidad mientras canalizan.

Dificultades: `Fácil` reacciona más tarde, apunta con más error, ve algo menos y apenas pondera los tipos; `Normal` y `Difícil` reaccionan antes al `startup` rival, predicen proyectiles, usan más el instinto común y aprovechan mejor las ventajas de tipo. `Experto` apura al máximo esas ventajas: reacciona casi al instante, apenas falla el apuntado y el castigo de casteos, y mantiene la distancia de su kit con más precisión. `Adaptativa` empieza cerca de fácil y ajusta su perfil durante la partida: sube hacia experto cuando los rivales acumulan más nivel de XP, van por delante en el marcador del modo (KOs en Deathmatch, puntos de zona en Rey de la colina) o cuando el propio bot lleva un K/D bajo; y afloja cuando es su equipo el que domina. El cambio se suaviza para no notarse de golpe y la visión se mantiene en rango humano.

## Qué demuestra

- **Modelo 3D de pie**: el GLB se coloca sobre el terreno con la caja de apoyo horneada y se orienta en Y hacia la cámara; no se inclina, así que el personaje permanece erguido.
- **Rumbo real del cuerpo**: cada actor conserva una dirección propia (`facing`) derivada de su velocidad; el modelo se orienta a la cámara sin falsear hacia dónde avanza.
- **Rumbos independientes**: cada jugador empieza mirando al centro desde su base y solo cambia de rumbo al moverse.
- **Movimiento y cámara independientes**: el stick izquierdo mueve en cualquier ángulo relativo a la cámara; el derecho orbita 360°. La cámara mantiene una inclinación fija de 45°.
- **Velocidad propia por Pokémon**: cada compañero tiene su velocidad punta en `src/game/roster.ts` (Voltorb 8,2 u/s, Mewtwo 7,8, Raikou 7,7, Zapdos 7,6, Gengar 7,6, Lugia 7,5, Greninja 7,4, Entei 7,2, Scyther 7,2, Celebi 7,1, Moltres 7,0, Mew 7,0, Suicune 7,0, Ho-Oh 6,9, Pikachu 6,9, Articuno 6,8, Lucario 6,5, Gyarados 6,2, Eevee 6,1, Charmander 5,8, Squirtle 5,2, Bulbasaur 4,6, Onix 4,6, Tyranitar 4,5). La animación de andar escala con la velocidad real, así que el más rápido también mueve las patas más deprisa. El HUD de cada vista muestra la velocidad actual y el multiplicador del terreno, y la tarjeta de selección indica la velocidad base.
- **Velocidad modulada por el terreno**: cada terreno aplica un multiplicador según sus tipos frente a los del Pokémon (detalle más abajo). Combinado con la velocidad propia, el mismo Pokémon se mueve distinto en cada zona del mapa.
- **Niebla de guerra compartida por equipo**: cada vista sombrea el mundo fuera de la unión de los radios de visión de su equipo y oculta a los Pokémon que nadie del equipo ve. Cada especie tiene un rango propio; el terreno bajo el objetivo aporta una ocultación base que sus tipos mejoran o empeoran, y los separadores (cordilleras y muros) y los árboles bloquean la línea de visión. El sombreado exterior es un quad con `ShaderMaterial` por cámara, dentro de PlayCanvas, que muestrea la máscara world-space del equipo para oscurecer también lo que queda detrás de separadores y árboles; el HUD de cada vista resume el rango, la ocultación y el radio de detección.
- **Apoyo horneado**: la caja de la pose `idle` se calcula al exportar el GLB (`extras.newpoke.grounding`) y se usa para colocar el cuerpo y medir su altura visible. Todas las copias nacen con el mismo apoyo sin depender del frame en que aparezcan.
- **Anillo de rumbo**: cada jugador lleva un anillo pixel art en el suelo con una flecha que sigue su `facing` real, tintado con el color de su equipo. Es geometría plana, no un billboard: gira solo en Y y permanece por encima de la sombra de contacto.
- **Profundidad real**: los modelos escriben profundidad, reciben la niebla de la escena y tienen sombra de contacto; los props del mapa proyectan sombras direccionales.
- **Contorno de equipo**: los Pokémon que no controlas llevan un borde del color de su equipo dibujado con `pc.OutlineRenderer` (`src/game/render/teamOutline.ts`) en cada viewport. Comparte escala con el cuerpo y no necesita una malla manual por personaje.
- **Silueta de oclusión**: cuando un árbol (o cualquier obstáculo) tapa al Pokémon que manejas, aparece una silueta plana de color cálido a través de él, para que no pierdas de vista a tu personaje. Se resuelve por píxel con la misma malla del cuerpo y la prueba de profundidad invertida (`depthFunc = FUNC_GREATER`), así que solo se pinta donde ya hay algo más cerca que el Pokémon. Donde el cuerpo se ve, la profundidad coincide y la silueta se descarta. En splitscreen solo la lleva la copia de tu propio avatar en tu vista; el **anillo de rumbo y su flecha** usan la misma técnica para verse a través de los obstáculos.
- **Mapas definidos por JSON**: la arena es una rejilla de tipos de terreno cargada desde `public/maps/*.json`, con respawns y separadores declarados en el mismo archivo. La vegetación, el agua y los detalles se generan por código a partir de esa rejilla; no hay assets de escenario externos.
- **Clima de partida opcional**: el lobby permite activar los cambios atmosféricos (desactivados por defecto). Con ellos activos, once estados se sortean al empezar y cambian a la vez cielo, luz, niebla, partículas, visión y daño de tipo; con ellos desactivados, siempre se juega en despejado. El HUD muestra el estado activo y su efecto; arena y granizo cobran daño residual sin poder dar KOs.
- **Vegetación con volumen**: la hierba alta, la hierba oscura de la ciénaga, el claro feérico y el páramo generan matas 3D con geometría y color por vértice (briznas, flores con tallo, hojas y pétalos, frailejones con tronco y roseta, y hierba seca pajiza), sin texturas ni recortes alfa. El desierto añade cactus 3D con tronco y brazos, la escarcha racimos de cristales de hielo con nieve, la colada volcánica placas de basalto con coronas de lava, brasas y columnas de humo, el bosque umbrío árboles secos, fuegos fatuos y niebla rastrera, y el claro feérico polen dorado flotante y mariposas revoloteando. El páramo añade rayos con luz azul y chispas crepitando entre la hierba seca.
- **Terrenos tipados**: el catálogo tiene dieciséis terrenos asociados a tipos Pokémon, desde la jungla base hasta calveros de Fuego, Hielo, Fantasma o Desierto, pasando por el carril central asfaltado de tipo Normal. El HUD muestra el terreno bajo los pies y su tipo; las aguas profundas solo admiten Pokémon de tipo Agua. Además hay cuatro **santuarios de equipo** sin tipo (`teamRed`, `teamBlue`, `teamYellow`, `teamGreen`) que solo puede pisar su equipo: el resto los trata como un muro. Sirven para rodear respawns y bases con una zona segura.
- **Multijugador local real**: hasta ocho vistas simultáneas de la misma arena, cada una con su cámara, su jugador y sus copias del cuerpo 3D. Dos equipos con base, anillo y nombre propios y un team deathmatch con límite de KOs configurable (15 por defecto) con reaparición.
- **Bots con input virtual**: la IA produce los mismos snapshots que un mando y pasa por el mismo `stepPlayer`; navega con A*, comparte la visión del equipo y no consume una vista del splitscreen.
- **Combate direccional**: habilidades en cono, proyectiles, haces, áreas y dashes que salen hacia el `facing` del Pokémon, con daño oficial de Pokémon, tipos, STAB, críticos, vida, enfriamientos y pantalla de victoria.
- **UI en español** con menú principal, pantalla de opciones, selector de equipos, selector de Pokémon por jugador, HUD de telemetría y combate por vista (terreno, tipo, velocidad, multiplicador, vida y habilidades), controles y créditos.

## Terrenos y tipos Pokémon

El mapa por defecto (`public/maps/arena.json`) es una **arena cuadrada de estilo MOBA** de 76 × 76 celdas de 0,5 u (38 u de lado, con el doble de resolución de edición que antes). Dos bases ocupan esquinas opuestas de la diagonal suroeste-noreste: la azul en `(-13,2, 13,2)` y la roja en `(13,2, -13,2)`, ambas con radio 3,6 u. Tres carriles las conectan y el resto del terreno es jungla, con nueve calveros temáticos y un lago en la jungla sureste.

Los nombres y tipos Pokémon de cada terreno se definen en `src/game/terrain.ts` (`TERRAINS`) y la rejilla se consulta con `terrainAt(x, z)`. Los siete terrenos base cubren toda la arena, los nueve calveros añaden variedad temática y los cuatro santuarios de equipo permiten crear zonas exclusivas:

| Terreno | Tipo | Dónde |
| --- | --- | --- |
| Jungla | Planta | césped base de la arena, entre carriles |
| Carril | Normal | carriles superior e inferior de tierra |
| Carretera | Normal | calzada asfaltada del carril central, con arcenes de tierra |
| Arena | Tierra | orilla del lago |
| Aguas someras | Agua | anillo exterior del lago, transitable por todos |
| Aguas profundas | Agua | centro del lago, solo Pokémon de tipo Agua |
| Base | Roca | plataformas de las bases azul y roja |
| Colada volcánica | Fuego | calvero de basalto con grietas de lava en la jungla sureste |
| Páramo | Eléctrico | calvero de frailejones y hierba seca en la jungla noroeste |
| Escarcha | Hielo | calvero de cristales de hielo y nieve en la jungla noroeste |
| Ciénaga | Veneno | ciénaga de hierba oscura y agua turbia en la jungla noroeste |
| Desierto | Tierra | calvero de arena y cactus en la jungla norte |
| Bosque umbrío | Fantasma | calvero de árboles secos, fuegos fatuos y niebla en la jungla sureste |
| Claro feérico | Hada | calvero de flores 3D en la jungla sureste |
| Parque | Lucha | pista de caucho rojo con paneles, disponible en el editor |
| Hierba alta | Bicho | dos manchas, una en cada jungla |
| Santuario rojo | — | zona exclusiva del equipo rojo, disponible en el editor |
| Santuario azul | — | zona exclusiva del equipo azul, disponible en el editor |
| Santuario amarillo | — | zona exclusiva del equipo amarillo, disponible en el editor |
| Santuario verde | — | zona exclusiva del equipo verde, disponible en el editor |

`terrainAt` consulta directamente la celda de la rejilla que contiene la posición. Las celdas se pintan con bloques de 4 px en la textura del suelo y cada terreno tiene una paleta propia; los calveros reciben encima el detalle procedural de su tipo. El lecho del agua también está pintado en el suelo, sin cilindros elevados; encima se coloca una lámina plana y translúcida.

Los calveros ya no se declaran a mano: al cargar el mapa, cada **grupo conexo de celdas** de un terreno decorativo se convierte en una región poligonal (`TERRAIN_ZONES`). Esa misma forma se usa para pintar el detalle, repartir la decoración 3D y colocar el agua de la ciénaga, así que el borde visible y el terreno jugable coinciden. El agua se agrupa por cuerpos (someras + profundas juntas) y se triangula para construir su malla.

Los **carriles** y la **carretera** son celdas de tipo `lane` y `road` en la rejilla: el carril de tierra se pinta con su paleta y la calzada con asfalto, grano y tono más oscuro. En el mapa por defecto el superior rodea la jungla noroeste, el inferior la sureste y el central cruza en diagonal de base a base. Todo carril es de tipo **Normal**, así que la velocidad cambia al pisar exactamente sus celdas.

La **colada volcánica** (`fire`, tipo Fuego) sustituye el antiguo calvero de brasas por un campo de basalto. El suelo se pinta en bloques de 2 px a partir de un Voronoi celular de placas de basalto casi negro. Entre las placas corre una red de grietas rojas incandescentes, con tramos ya enfriados, vetas secundarias más finas y algunas chispas de rescoldo; los bloques duros conservan el aspecto pixel art. Encima hay **placas de basalto 3D**: un mínimo de un racimo por zona (la cantidad escala con el área), cada uno con uno o dos bloques facetados de base irregular y corona inclinada. El color va por vértice: la base y los laterales caen a un gris azulado casi negro, mientras la cara superior y los vértices de la corona se encienden en naranja, amarillo y rojo, como lava solidificada. Son bajos y no colisionan. De las grietas sube **una brasa aditiva** que se enciende, deriva y se apaga, y una luz omni naranja de corto alcance tiñe las rocas con un parpadeo lento. Además, **cada racimo de basalto emite su propia columna de humo**: una por racimo y hasta ocho por calvero, con 24 bocanadas cada una que nacen del centro de la roca, suben en vertical, se ensanchan y se desvanecen, con un tono cálido en la base que pasa a gris. El tipo sigue siendo Fuego: Charmander corre por ella, Squirtle la resiste y Bulbasaur y Lucario se frenan.

La **ciénaga** (`poison`) conserva la hierba oscura pintada en el suelo, con briznas de 1–2 px entre el lodo, y añade encima una lámina de agua turbia recortada por el contorno de sus celdas, más opaca, más lenta y **mate**: sin brillo especular, para que se lea como agua estancada y no como un espejo. También genera matas 3D de hierba oscura, ahora **dispersas**: 11 briznas por mata, más bajas y repartidas con poca densidad para que la ciénaga parezca un lodazal y no un prado frondoso. Son casi negras en la base y verde apagado en la punta, sobresalen del agua y se mecen despacio. Del suelo sube además un **humo bajo y verdoso**: 65 bocanadas suaves que nacen a ras del agua, ascienden lentamente, se ensanchan y se desvanecen, con textura de jirones y opacidad baja. Se comporta como **aguas someras**: cualquier Pokémon puede cruzarla y el cuerpo se hunde hasta `submergeShallow`, con el anillo de rumbo flotando sobre la superficie. No tiene zona profunda ni collider, y el terreno sigue siendo de tipo Veneno para la velocidad.

El **desierto** (`desert`, tipo Tierra) es una mancha de arena en la jungla norte, pintada con bandas de dunas, rizos, grietas y piedras sueltas. Dentro del calvero crecen cactus 3D por zona (la cantidad escala con el área, con un mínimo de 1): tronco y brazos de cilindros con un verde apagado, alturas y giros variados, sin collider (son puramente decorativos y no frenan el paso). Sobre la zona flota una capa de **polvo en suspensión**: hasta 90 partículas suaves (la cantidad se reduce con el área de la zona, con un mínimo de 8) repartidas en una caja amplia que derivan con el viento, crecen y se desvanecen, con textura de manchas difusas para que se lean como polvo y no como chispas. El terreno es de tipo Tierra, así que frena a Pikachu, Charmander y Lucario, mientras Bulbasaur queda neutro porque su tipo Planta resiste Tierra pero su tipo Veneno la recibe.

El **parque** (`park`, tipo Lucha) es una pista de caucho rojo como las de los parques infantiles y las canchas de barrio. El suelo se pinta en rojo ladrillo con juntas finas y oscuras que dividen la superficie en paneles de 2,4 u alineados con el mundo, de modo que varias zonas de parque contiguas comparten la misma retícula; cada losa recibe un tono ligeramente distinto y el conjunto se cubre de virutas claras y oscuras para que se lea como caucho granulado y no como pintura plana. El borde oscuro separa la pista del césped de la jungla, que la rodea por fuera. La ocultación es mínima (5 %), porque es un espacio abierto. Al ser de tipo Lucha, Lucario corre por ella (×1,10) y los Pokémon de tipo Normal, Roca, Siniestro y Acero la sufren (×0,95), mientras los que la resisten o son inmunes —Psíquico, Volador, Bicho, Hada y Fantasma— se mueven cómodos (×1,05).

La **escarcha** (`ice`, tipo Hielo) suma al suelo helado un efecto 3D propio. El calvero se llena de **racimos de cristales**: cada racimo es una malla de 5–7 esquirlas facetadas de 4–5 caras, con una base poligonal, una cintura estrechada y una punta inclinada hacia fuera. El color va por vértice, de azul profundo en la base a blanco casi puro en la punta, con el tono variando por faceta y un material de brillo alto para que el hielo destelle al girar la cámara. Se reparten de forma determinista por el calvero con cuatro variantes de malla, escala y giro aleatorios, y no colisionan. Encima cae **nieve fina**: 70 copos suaves con textura de cristal de cuatro brazos que descienden despacio, derivan con el viento y se desvanecen al final de su vida, con `preWarm` para que la nevada ya esté en el aire al cargar.

El **bosque umbrío** (`ghost`, tipo Fantasma) pasa de ser solo suelo pintado a tener volumen propio. En cada calvero se levantan **cinco árboles secos y retorcidos** con tres variantes de malla: raíces cortas, tronco en dos tramos inclinados y tres o cuatro ramas quebradas en dos segmentos, todo con prismas facetados y color por vértice, del casi negro de la base al gris violeta de las puntas. Son los únicos árboles del mapa que proyectan sombra real y tienen collider circular. Entre ellos flotan **fuegos fatuos** aditivos (hasta 18, menos en calveros pequeños): orbes pequeños que nacen en una caja baja, derivan muy despacio y parpadean con una textura neutra teñida de violeta por el `colorGraph`. Una luz omni violeta de corto alcance respira con un pulso lento y tiñe troncos y suelo. Por último, una **niebla rastrera** de hasta 130 partículas (la cantidad se reduce con el área de la zona, con mínimos de 1 fuego y 4 bocanadas) cubre el calvero con una capa continua: caja ancha y casi plana, vida larga, opacidad media-alta y deriva horizontal, para que se lea como un bosque húmedo y no como el humo vertical de la ciénaga. Los árboles se mecen muy poco y muy despacio en `world.update`.

Las **bases** son plataformas de piedra pintadas en el suelo con un anillo y cuatro losanges del color del equipo (azul o rojo). En el centro hay un nexo 3D: pedestal de dos tambores de piedra, cristal emisivo del color del equipo y una luz omni corta que tiñe la plataforma. El cristal y el pedestal son colliders circulares. Cada base es el punto de aparición de su equipo.

La **hierba alta**, la **hierba oscura de la ciénaga**, el **claro feérico** y el **páramo** son los calveros con volumen propio. La hierba alta, además de pintarse en el suelo con briznas de 2 px y punta clara, genera matas 3D hechas con geometría real. Cada mata es una malla de 18 briznas (dos tramos y punta, con curvatura y alturas variadas) coloreadas por vértice con verdes profundos, de tono oscuro en la base a más claro en la punta; no usa texturas ni recortes alfa, así que tiene volumen desde cualquier ángulo y se resuelve en una sola llamada de dibujo por mata. Las matas se colocan de forma determinista dentro de las regiones derivadas de las celdas `tallGrass` (`TERRAIN_ZONES`), con densidad alta para que el calvero se lea frondoso, no colisionan y se mecen con el viento en `world.update` inclinándose sobre su base con una fase ligada a la posición.

El **claro feérico** usa la misma técnica con flores en vez de briznas. Cada mata 3D es una malla de siete flores con tallo de dos cintas cruzadas, tres hojas a media altura y una corola de cinco o seis pétalos alrededor de un corazón amarillo. Los pétalos salen en rosa, lila, blanco, amarillo pálido y azul cielo, con una ligera variación de tono por pétalo, y todo el color va por vértice: sin texturas ni recortes, con volumen desde cualquier ángulo. Las matas se reparten de forma determinista por el calvero (tipo `fairy`) con densidad alta, no colisionan y se mecen con el viento algo más despacio que la hierba, porque el tallo es más rígido que una brizna. Sobre las flores flota **polen dorado**: 64 motas aditivas diminutas con un núcleo brillante y cuatro destellos que derivan despacio, titilan y se apagan, para que el calvero se lea como un lugar encantado y no como un prado cualquiera. Y entre el polen revolotean **mariposas 3D** (la cantidad escala con el área del claro, con un mínimo de 2 por zona): un cuerpo fino y dos alas horizontales con color por vértice (más oscuras junto al cuerpo y casi blancas en la punta) que aletean rápido y vuelan hacia objetivos aleatorios dentro del calvero, eligiendo otro al llegar.

El **páramo** cambia las briznas verdes por frailejones y hierba seca. Cada mata de frailejón es uno o dos ejemplares de 0,3–0,64 u: un tronco leñoso oscuro de siete caras y tres bandas con sombreado plano y ligera inclinación, rematado por una roseta de hojas lanceoladas. La roseta lleva una corona exterior casi horizontal, otra interior más erguida, un brote central y un faldón de hojas secas hacia abajo; las hojas van de verde grisáceo en la base a blanco plateado en la punta, todo por color de vértice y sin texturas, así que la planta se lee como frailejón desde cualquier ángulo. Entre los frailejones crece hierba seca: matas de 14 briznas con la misma geometría y volumen que la hierba alta, pero más cortas y en tonos pajizos, de marrón oscuro en la base a ocre claro en la punta. Todo se reparte de forma determinista por el calvero (tipo `electric`), no colisiona y se mece con el viento: apenas los frailejones y algo más la hierba seca. Sobre el calvero descargan **rayos** a intervalos irregulares: una polilínea quebrada de 4,2 u de alto, con una rama lateral, cae sobre un punto aleatorio del páramo y parpadea durante medio segundo. El rayo se construye con malla y color por vértice —un núcleo blanco azulado en cintas cruzadas, sin halo—, así que tiene volumen desde cualquier giro de cámara y no usa texturas. En el impacto, una luz omni azul de corto alcance ilumina frailejones y hierba con el mismo parpadeo. Entre descarga y descarga, **34 chispas** aditivas por calvero asoman entre la hierba seca y se apagan enseguida, de modo que la zona nunca queda del todo quieta.

Las **aguas profundas** (`waterHigh`) bloquean el paso solo a los Pokémon que no sean de tipo Agua: el resto puede entrar en las someras y rodear el centro, pero no cruzar las celdas profundas. La colisión se resuelve empujando el círculo del jugador fuera de cada celda profunda. El HUD lo avisa cuando estás en aguas someras con un Pokémon no acuático. El HUD de telemetría muestra el nombre del terreno y una insignia con su tipo.

Los **santuarios de equipo** (`teamRed`, `teamBlue`, `teamYellow`, `teamGreen`) no tienen tipo Pokémon. Cada celda pertenece a un equipo y solo ese equipo puede transitarla; para los demás se comporta como un muro: la colisión empuja su círculo fuera de la celda, igual que hace el agua profunda. La textura del suelo usa el color del equipo con franjas claras para que la zona se lea de un vistazo. Son la pieza natural para rodear un respawn con un anillo protector: los aliados salen y entran sin freno (el terreno es neutro para velocidad y ocultación), mientras que los rivales tienen que rodearlo o entrar por una abertura. Los bots de cada equipo también lo respetan al trazar rutas: su propio santuario es transitable y el ajeno cuenta como bloqueado.

### Velocidad según el terreno

Cada terreno modula la velocidad del Pokémon que lo atraviesa. La relación se resuelve en `src/game/terrainSpeed.ts` con la tabla de tipos de Pokémon, usando el tipo del terreno como atacante:

| Relación | Multiplicador |
| --- | --- |
| Terreno propio (el Pokémon comparte el tipo del terreno) | ×1,10 |
| Terreno hostil (el tipo del terreno es súper eficaz contra el Pokémon) | ×0,95 |
| Terreno cómodo (lo resiste o es inmune a él) | ×1,05 |
| Neutro | ×1,00 |

Algunos ejemplos con el roster actual: Squirtle nada más rápido en aguas someras (×1,10) pero se frena en la jungla (×0,95); Pikachu sufre en la Arena y el Desierto porque el tipo Tierra es súper eficaz contra Eléctrico (×0,95) y va neutro por los carriles; Charmander corre por la Colada volcánica (×1,10) y se frena en las bases y el Desierto (×0,95); Bulbasaur agradece la Ciénaga y la jungla (×1,10); Eevee va más rápido por los carriles y la Carretera porque comparte el tipo Normal (×1,10) y nota una leve ventaja en el Bosque umbrío (×1,05); Lucario también agradece los carriles y el asfalto, ya que el Acero resiste el tipo Normal (×1,05), pero el Desierto le cuesta (×0,95). Greninja se mueve como pez en el agua (×1,10 en aguas someras y profundas), resiste la Colada volcánica y la Escarcha (×1,05) y el Bosque umbrío (×1,05 por su tipo Siniestro), pero la jungla y la hierba alta lo frenan (×0,95) y el Páramo eléctrico y el Claro feérico lo castigan (×0,95). Mewtwo y Mew, Psíquicos puros, se mueven neutros por casi toda la arena (×1,00); solo el Bosque umbrío y la hierba alta los frenan (×0,95, porque Fantasma y Bicho son súper eficaces contra Psíquico). Onix, de tipo Roca/Tierra, corre por la Arena, el Desierto y las bases (×1,10) y se atasca en el agua, la jungla y la Escarcha (×0,95). Scyther, Bicho/Volador, corre por la hierba alta (×1,10, comparte Bicho) y agradece la jungla, la Arena y el Desierto (×1,05), pero las bases, la Colada volcánica, la Escarcha y el Páramo lo frenan (×0,95). Los legendarios también tienen sus zonas: Articuno corre por la Escarcha (×1,10) y sufre en las bases, la Colada y el Páramo (×0,95); Zapdos domina el Páramo (×1,10) y va cómodo por la jungla, la hierba alta, la Arena y el Desierto (×1,05), pero las bases y la Escarcha lo frenan (×0,95); Moltres y Ho-Oh campan a sus anchas por la Colada (×1,10), agradecen la jungla, la hierba alta, la Arena y el Claro feérico (×1,05) y se atascan en el agua y las bases (×0,95); Lugia planea cómodo sobre la Arena y el Desierto (×1,05), pero el Bosque umbrío, la Escarcha, el Páramo y las bases lo castigan (×0,95); y Celebi florece en la jungla (×1,10), agradece la Arena, el agua y el Páramo (×1,05), y se frena en la hierba alta, la Colada, la Escarcha, la Ciénaga y el Bosque umbrío (×0,95). Las tres bestias legendarias tienen su propio circuito: Raikou domina el Páramo (×1,10) y sufre en la Arena y el Desierto (×0,95); Entei corre por la Colada (×1,10), agradece la jungla, la hierba alta, la Escarcha y el Claro feérico (×1,05) y se atasca en el agua, las bases, la Arena y el Desierto (×0,95); y Suicune nada a sus anchas por el agua (×1,10), resiste la Colada y la Escarcha (×1,05) y se frena en la jungla y el Páramo (×0,95). El HUD muestra el multiplicador activo junto al terreno, con una nota explicando el motivo, y la velocidad punta final combina la del Pokémon con la del terreno.

### Niebla de guerra y visión

Cada equipo comparte la visión: la niebla de una vista revela la **unión de los círculos de visión de todos sus Pokémon vivos**, incluidos los bots. No es un estado global del mapa ni la visión de un único jugador. Dentro de esa unión el mundo se dibuja normal; fuera, un degradado oscurece el terreno y los Pokémon que el equipo no ve se ocultan. La visibilidad de cada Pokémon es binaria (visible u oculto); el degradado es solo la lectura visual del borde, no una tercera transición de juego. Los proyectiles ignoran la ocultación del terreno: siguen viéndose mientras cruzan hierba alta, aunque los muros y montañas sí les cortan la línea de visión.

Los rangos base viven en `POKEMON_VISION` (`src/game/vision.ts`):

| Pokémon | Rango | Motivo |
| --- | --- | --- |
| Bulbasaur | 8,8 u | Bajo, pesado y con poca altura de ojos |
| Onix | 8,8 u | Vive bajo tierra: poca luz y vista corta |
| Squirtle | 9,2 u | Vista corta pero constante |
| Charmander | 9,5 u | La llama de la cola ilumina el entorno cercano |
| Eevee | 9,5 u | Olfato y oído finos |
| Voltorb | 9,5 u | Rueda sin ojos, pero detecta la electricidad cercana |
| Tyranitar | 9,6 u | Depredador nocturno, pero con poca altura de ojos |
| Gyarados | 10,2 u | Depredador marino, atento a lo que se mueve cerca |
| Lucario | 10,5 u | Percibe el aura |
| Gengar | 10,8 u | Ve en la oscuridad y siente el miedo cercano |
| Scyther | 10,8 u | Ojos de depredador y reflejos de mantis |
| Pikachu | 11,0 u | El más alerta por sus sentidos eléctricos |
| Mew | 11,0 u | Sentidos psíquicos y curiosidad infinita |
| Entei | 11,4 u | Su fuego ilumina y atemoriza a distancia |
| Moltres | 11,5 u | La luz de sus llamas le abre el horizonte |
| Greninja | 11,5 u | Instinto de ninja, alcance notable |
| Articuno | 11,6 u | Ojo de ave rapaz sobre el hielo |
| Suicune | 11,6 u | Vigila y purifica las aguas a su paso |
| Celebi | 11,7 u | Siente el bosque y el tiempo a su alrededor |
| Zapdos | 11,8 u | Percibe la electricidad del aire a distancia |
| Ho-Oh | 11,9 u | Vista larga desde las alturas |
| Raikou | 11,9 u | Percibe las tormentas antes de que lleguen |
| Mewtwo | 12,0 u | Poder psíquico: percibe a distancia |
| Lugia | 12,4 u | Guardián de los mares: el que más lejos percibe |

La **ocultación base** depende del terreno que pisa el Pokémon al que se intenta ver (`TERRAIN_CONCEALMENT`). Los tipos del Pokémon la mejoran o empeoran con la misma relación que la velocidad (`terrainSpeed.ts`): comparte tipo con el terreno ×1,5; el terreno es súper eficaz contra él ×0,5; lo resiste o es inmune ×1,15; neutro ×1. La ocultación final se limita al 85% para que nunca sea imposible ver a alguien pegado.

| Terreno | Ocultación base |
| --- | --- |
| Hierba alta | 45% |
| Bosque umbrío | 40% |
| Ciénaga | 30% |
| Claro feérico | 26% |
| Jungla / Páramo | 22% |
| Aguas profundas | 20% |
| Escarcha / Desierto | 14% |
| Colada volcánica | 12% |
| Aguas someras | 10% |
| Arena | 8% |
| Carril / Carretera / Base | 0% |
| Santuarios de equipo | 0% |

Ejemplos con el roster actual: en la hierba alta (tipo Bicho) Bulbasaur y Squirtle conservan el 45% base (Bicho es neutro contra sus combinaciones de Planta/Veneno y Agua), Scyther sube al 67,5% (45% × 1,5 por compartir Bicho) y Charmander, Lucario y Moltres se quedan en el 51,75% (45% × 1,15 porque resisten Bicho). Pikachu pasa del 45% de la hierba alta al 7% del desierto, donde Ground lo delata. Greninja, Mewtwo y Mew se esconden mal en la hierba alta (22,5%, porque Bicho es súper eficaz contra Siniestro o Psíquico), pero Greninja en el Bosque umbrío sube al 46% (40% × 1,15 porque su tipo Siniestro resiste Fantasma). Lugia conserva el 45% base en la hierba alta (Bicho es súper eficaz contra Psíquico pero Volador lo resiste), pero en el Bosque umbrío baja al 20% (40% × 0,5, porque Fantasma es súper eficaz contra Psíquico).

La fórmula de visibilidad es:

```
visible = la máscara de niebla del equipo deja ver el punto
          && distancia ≤ rangoVisión × (1 − ocultación)
```

La **máscara de niebla** (círculos del equipo y cuñas de sombra de separadores/árboles) alimenta el sombreado del terreno y de los objetos. La visibilidad de actores y la de los FX se resuelven con la misma geometría (radio efectivo y línea de visión) en cada frame, de modo que el recompuesto a `CONFIG.vision.mask.updateHz` no retrasa la aparición o desaparición de un rival. La **ocultación** del terreno del objetivo reduce el radio efectivo del observador. Los píxeles de la máscara se copian una vez al recomponerla, no en cada frame.

La ocultación se evalúa en el terreno del **objetivo**, no en el del observador. El jugador siempre se ve a sí mismo. La **histéresis** de 0,2 u evita que un Pokémon parpadee justo en el borde del radio. La visión es **compartida por equipo**: un rival (o un aliado) se dibuja en todas las vistas del equipo si lo ve cualquier Pokémon del equipo, aunque esté fuera del radio del jugador de esa vista. La histéresis también se guarda por equipo para que las vistas no parpadeen de forma distinta.

La línea de visión la bloquean los **separadores** (cordilleras y muros) y los **árboles** (incluidos los árboles secos del bosque umbrío). Para ello, sus colliders llevan un `sightRadius` mayor que el radio de colisión de los árboles, de modo que la copa tapa aunque el tronco sea fino. Los cactus y los adornos de las bases no bloquean. Un oclusor solo cuenta si queda **entre** ambos puntos: si el observador o el objetivo está dentro de su radio (bajo una copa o pegado a una cresta), o si ambos están del mismo lado de la cresta, el obstáculo está a un lado, no en medio, y no corta la visión. El chequeo es una distancia segmento-segmento/círculo en `vision.ts`, sin raycasts contra mallas, y los oclusores se indexan en una rejilla espacial para no recorrer todos los tramos del mapa en cada par observador-objetivo.

El HUD de cada vista muestra el rango base de la especie, la ocultación actual y el radio al que te detectaría un observador con tu mismo rango; el motivo y el desglose (base × multiplicador) aparecen en el `title` del bloque de visión. Además, el panel inferior de cada vista resume tu estado frente al otro equipo: **Oculto** si ningún rival vivo te ve y **Descubierto** (con el número de rivales que te ven) en cuanto alguno te detecta; se recalcula cada frame con la prueba de línea de visión directa de cada rival vivo, aunque la visión compartida del equipo muestre tu posición al resto. Ese mismo panel reúne la identidad del jugador, la vida, la visión, el terreno, las cuatro habilidades y el instinto común, dejando el resto de la pantalla libre para el mundo 3D. El sombreado se resuelve en una **única capa** en el motor: cada vista monta un quad pegado a su cámara, en su propia capa de render, con un `ShaderMaterial` que recibe por uniformes los centros y radios proyectados de los círculos de visión del equipo y la textura de la máscara world-space (`src/game/fog.ts`). El shader calcula el borde suave con el mínimo de todos los círculos y, en el mismo fragment, reconstruye el punto del suelo bajo el píxel y muestrea la máscara para añadir las sombras de separadores y árboles. Así el exterior de la unión y las sombras interiores comparten una sola capa y no pueden desafinar sus bordes. Se dibuja al final de las transparencias y sin `depthTest`, así que cubre el mundo de esa vista pero no el HUD de React. Los números flotantes de daño y curación viven en una capa propia posterior a la niebla, de modo que se leen siempre por encima; si el Pokémon está oculto, su número no se crea. No hay capa HTML de niebla ni decal aparte. Como la sombra se muestrea con el suelo que queda detrás de cada píxel, los separadores (cordilleras y muros), los billboards de los Pokémon y los modelos de los objetos escriben esténcil 1 mientras la niebla solo pinta donde el esténcil sigue a 0: así la cara visible de una cordillera o la mitad superior de un Pokémon alto no heredan la sombra de lo que hay detrás de ellos (`src/game/fogStencil.ts`).

La **máscara world-space** se compone por equipo: para cada observador vivo se pinta su círculo de blanco y sus cuñas de separador de negro, y las máscaras se unen. El resultado es blanco donde ve al menos un Pokémon del equipo y negro donde no ve ninguno, así que una sombra solo oscurece si tapa a **todos** los aliados que podrían ver ese punto. Los árboles también proyectan su cuña de sombra, igual que los separadores. La ocultación del terreno solo reduce el radio de detección: no oscurece el suelo visible ni tiñe a los Pokémon.

### Sumergirse en el agua

Cada cuerpo de agua combina el lecho pintado en el suelo con dos láminas planas y translúcidas a ras de suelo (`waterHeight` 0 por defecto, con un margen mínimo para evitar z-fighting), sin paredes ni grosor: una capa base y una capa de brillos que se desplazan en sentidos opuestos con sus UVs animadas, más un latido de opacidad en la capa de brillos para que la corriente se lea de un vistazo. La malla se construye triangulando el contorno de las celdas de agua y las UVs se escalan por el tamaño del cuerpo, así que el oleaje se lee igual en lagos grandes y pequeños. El desplazamiento de UVs se aplica con `diffuseMapOffset` seguido de `material.update()` en cada frame: sin esa llamada, PlayCanvas no sube las transformadas de textura al uniform buffer y el agua queda congelada. Al entrar en el agua, el cuerpo se hunde de forma progresiva (`submergeShallow` en aguas someras y `submergeDeep` en profundas): la parte del cuerpo que queda bajo la superficie la tapa la lámina, la sombra de contacto se oculta y el anillo de rumbo flota sobre el agua. La inmersión se mide como fracción de la altura de cada cuerpo, así que Pokémon altos y bajos se mojan de forma parecida. Los modelos cuya altura visible exagera el volumen real pueden reducir esa fracción con `submergeScale` en el catálogo; Onix lo usa para que su cabeza erguida no haga desaparecer medio cuerpo en un charco. Al salir, el cuerpo emerge con la misma interpolación.

## Retratos y tiempos de animación

Cada especie conserva un único retrato en `public/sprites/<id>/portrait.png`. Las interfaces HTML (roster, HUD, versus y diálogos) lo cargan con `PokemonPortrait`; no hay hojas de animación ni variantes shiny o recolor.

`public/data/pokemon.json` es la fuente de verdad del catálogo y de los **tiempos de gameplay**. Por cada especie guarda `targetHeight`/`targetWidth` (tamaño de referencia del cuerpo en unidades de mundo) y, por cada animación, las `durations` en ticks de 1/60 s y los marcadores `rushFrame`/`hitFrame`/`returnFrame`. El cuerpo 3D aporta el clip visual; el manifiesto decide cuándo cae el impacto y con qué escala se dibuja el modelo. Los retratos y el manifiesto se versionan con el repositorio: no hace falta ningún importador.

`public/sprites/CREDITS.md` recoge la atribución de los retratos (PMD Sprite Collab, CC BY-NC 4.0) y la licencia del arte.


## Estructura

```
scripts/import-sfx.mjs       descarga los MP3 de habilidades e impactos
scripts/generate-map-previews.mjs  renderiza los PNG del slider de mapas
public/data/pokemon.json     catálogo y tiempos de gameplay
public/sprites/              retratos y CREDITS.md
public/audio/sfx/            MP3 de habilidades e impactos + CREDITS.md
public/audio/music/          tema de combate de la partida
public/maps/
  index.json                 lista de mapas disponibles y ruta de su preview
  map.schema.json            esquema JSON para validar los mapas
  previews/                  vistas cenitales PNG generadas para el lobby
  arena.json                 mapa por defecto en rejilla + respawns + separadores
  laberinto.json             laberinto 128 × 128 con bases en esquinas opuestas
  perf-256.json              arena de estrés 256 × 256 para medir rendimiento
public/models/pm0001/
  pm0001_00.glb              modelo convertido (46 animaciones, 3.996 triángulos)
public/models/pm0002/
  pm0002_00.glb              modelo convertido (49 animaciones, 64 huesos)
demo/                        visor GLB independiente con PlayCanvas y selector de modelo
tools/blender/
  convert_model.mjs          elige modelo y llama a Blender (pnpm convert:model)
  export_pm_glb.py           .blend → GLB: horneado de materiales y animaciones
  models.json                opciones por modelo (materiales de ojos, UVs, lianas…)
  models/                    .blend de origen (pm0001_00, pm0002_00)
src/game/
  config.ts                  escala de píxel, cámara, jugador, niebla y visión
  types.ts                   tipos del manifiesto y del estado del juego
  map.ts                     carga y validación de los mapas JSON
  mapEditor.ts               rejilla del editor, pintura, historial y serialización
  multiplayer.ts             equipos, spawns, reparto de viewports y tipos compartidos
  terrain.ts                 rejilla, consultas, regiones derivadas y agua
  textures.ts                texturas procedurales (suelo por celdas, calveros, agua, cielo, sombra, props)
  world.ts                   mundo, bases, nexo, árboles, luces y colisiones
  camera.ts                  rig orbital a 45° con viewport y capas por jugador
  input.ts                   1 teclado + mandos, snapshots por dispositivo y acciones de menú
  roster.ts                  velocidad punta de cada Pokémon
  pokedex.ts                 stats base y stats finales a nivel 50
  typeChart.ts               tabla de tipos completa y STAB
  abilityCatalog/             catálogo de habilidades, un archivo por Pokémon
  abilities.ts               contrato público, movesets y helpers del catálogo
  abilityRuntime.ts          lecturas derivadas del contrato para motor e IA
  abilityExecutors.ts        estrategias de ejecución por forma de habilidad
  aimAssist.ts               corrección angular opcional de proyectiles y haces
  aimAssistSettings.ts       ajuste persistido de la ayuda de apuntado
  abilitySounds.ts           mapa habilidad → MP3 y sonidos de impacto
  audio.ts                   SoundManager de PlayCanvas, volumen y precarga
  audioSettings.ts           ajustes de volumen persistidos (sin PlayCanvas)
  bot.ts                     IA: percepción, objetivo, habilidades y snapshots virtuales
  botNav.ts                  rejilla de navegación y A* sobre el mapa activo
  matchState.ts              estado mutable de jugadores, proyectiles, áreas y dash
  effects.ts                 composición de efectos al lanzar (buffs, curación)
  combat.ts                  fórmula de daño, decoradores y geometría
  combatFx.ts                fábricas de proyectiles, arcos, haces, áreas, dashes y auras
  damageNumbers.ts           texto de daño en PlayCanvas: textura, quad y fadeout
  terrainSpeed.ts            multiplicadores de velocidad por terreno y tipo
  vision.ts                  rangos de visión, ocultación, tipos y línea de visión
  fog.ts                     quad de visión, decal de sombra y shaders
  marker.ts                  anillo de jugador con flecha de rumbo y color de equipo
  actor.ts                   cuerpo 3D + sombra de contacto + posición + capa de render
  game.ts                    orquestador: mapa, cámaras, actores, combate y colisiones
src/session/
  sessionContext.ts          contexto y contrato del estado compartido
  SessionProvider.tsx        manifiesto, mapas y jugadores que sobreviven a la ruta
  useSession.ts              hook de acceso al estado compartido
src/screens/
  HomeScreen.tsx             menú principal con Jugar, Editor y Opciones
  OptionsScreen.tsx          controles, ajustes de partida y créditos a pantalla completa
  EditorRoute.tsx            entrada a `/editor`
  LobbyRoute.tsx             entrada a `/lobby`, entrada de mandos y equipos
  RosterRoute.tsx            entrada a `/roster`, selección de Pokémon
  PlayScreen.tsx             entrada a `/play`, monta PlayCanvas y la partida
  SessionGate.tsx            espera de manifiesto/mapas antes de una pantalla
src/assets/types/            SVG de los 18 tipos (solo el símbolo, `currentColor`)
src/ui/
  PokemonPortrait.tsx        retrato normal para las interfaces HTML
  Brand.tsx                  logotipo compartido (versión normal y compacta)
  KeyPill.tsx                tecla/botón de los textos de ayuda
  BootScreen.tsx             pantallas de carga y error compartidas
  InfoPanels.tsx             contenido de controles y créditos
  InfoDialog.tsx             modal de controles/créditos durante la pausa
  LobbyScreen.tsx            sala de equipos y detección de mandos
  MapEditorScreen.tsx        editor de mapas: dimensiones, dibujo y exportación
  RosterScreen.tsx           carrusel y card giratoria por jugador
  MatchHud.tsx               etiquetas, telemetría y bordes del splitscreen
  TypeBadge.tsx              insignia de tipo
  typeInfo.ts                colores, etiquetas e iconos de tipos
  buttonStyles.ts            variantes y tamaños de los botones en Tailwind
  styles.ts                  clases compartidas (eyebrow, pasos del asistente)
  useMenuInput.ts            teclado/mandos para pantallas HTML sin PlayCanvas
  useReturnPath.ts           vuelta a la pantalla de origen de `/opciones` y `/editor`
src/App.tsx                  rutas de wouter y composición de pantallas
src/index.css                Tailwind: tokens del tema y estilos base
```

## Ajustes rápidos

Casi todo lo “mágico” está en `src/game/config.ts`:

- `CONFIG.actor.alphaToCoverage`: recorte alfa suave en los materiales de objetos y efectos.
- `PITCH_DEG` (45): inclinación de la cámara orbital.
- `camera.distance`, `fov`, `followLerp`: encuadre y suavidad. En partidas de 3-8 jugadores cada cámara arranca un 12 % más lejos para compensar el viewport estrecho.
- `player.speed`, `acceleration`, `deceleration`, `turnRate`, `turnLerp`, `radius`: sensación de movimiento y colisión. `turnRate` (rad/s) controla con cuánta rapidez el rumbo de avance gira hacia la entrada; subirlo elimina el derrape al cambiar de dirección. `turnSnapAngle` (grados) marca a partir de qué giro (por defecto 135°) la velocidad se invierte en seco, para que un cambio a la dirección opuesta no trace un arco lateral. La velocidad final de cada Pokémon sale de `src/game/roster.ts`; `player.speed` queda como respaldo. Los multiplicadores por terreno están en `TERRAIN_SPEED_FACTOR` (`src/game/terrainSpeed.ts`).
- `player.perPokemonHitbox` (activado por defecto) y `POKEMON_HIT_RADIUS` en `src/game/roster.ts`: hurtbox de combate por especie. Desactivarlo devuelve a todo el roster al `player.radius` único. No cambia la colisión de movimiento ni la navegación de los bots.
- `CONFIG.debug.showHitboxes` (desactivado por defecto): dibuja bajo cada Pokémon un círculo magenta con su hurtbox de combate (`player.hitRadius`) y bajo cada proyectil un anillo con su radio de colisión. El impacto se produce cuando ambos círculos se tocan. Es solo una ayuda de pruebas y no afecta al combate.
- `CONFIG.combat`: KO necesarios para ganar por defecto (15; el lobby permite 15, 30 o 50), segundos de reaparición (5), invulnerabilidad (2), hitstun (0,15 s), stun/empuje del choque melee (0,25 s / 1 u), desaceleración del empuje (40 u/s²; el empuje se reparte en varios pasos con esa frenada), probabilidad y multiplicador de crítico y rango del factor aleatorio de daño.
- `POKEDEX_STATS` y `COMBAT_LEVEL` en `src/game/pokedex.ts`: stats base reales de cada especie y nivel de combate. `ABILITY_DEFS` y `MOVESETS` en `src/game/abilities.ts` deciden qué habilidades existen y quién las tiene.
- `POKEMON_VISION`, `TERRAIN_CONCEALMENT` y `CONCEALMENT_TYPE_FACTOR` en `src/game/vision.ts`: rango base por especie, ocultación de cada terreno y cuánto la modulan los tipos. La fórmula y la oclusión están en el mismo módulo.
- `CONFIG.vision` (`src/game/config.ts`): histéresis de visibilidad, tope de ocultación, opacidad, color y suavizado del borde del sombreado. El `sightRadius` de árboles y separadores se define al crear sus colliders en `src/game/world.ts`.
- `CONFIG.vision.mask` (`src/game/config.ts`): resolución de la máscara world-space (`size`, por defecto 128), frecuencia máxima de recompuesto (`updateHz`, 15), umbral de movimiento por observador (`moveEpsilon`), rejilla espacial de oclusores (`spatialGrid`, `gridCellSize`, compartida con la línea de visión) y alcance de las cuñas (`shadowLength`). `MASK_CIRCLE_MARGIN` e `INSIDE_EDGE_EXTENSION` siguen en `src/game/fog.ts`. Proyectan las cuñas de separadores y árboles que caen dentro del radio de visión de cada observador. La ocultación del terreno no se pinta en la niebla: solo reduce el radio de detección de los actores.
- `CONFIG.performance` (`src/game/config.ts`): `warmUpShaders` precompila durante la carga los shaders de los efectos de las especies de la partida, `warmUpBatchSize` controla cuántos efectos se crean por lote para no disparar el pico de memoria, `groundTexturePixels` fija el presupuesto de téxeles de la textura del suelo (4 M por defecto; 8 M en mapas pequeños no cambia nada) y `dynamicResolution` ajusta `device.maxPixelRatio` según el FPS con histéresis (solo cambia la resolución interna, no la jugabilidad).
- **Partículas ambientales** (`batchedParticles.ts`): todas las motas de un mismo tipo (polvo, brasas, humo, niebla, polen, chispas, nieve…) comparten una malla y un material, y su movimiento se calcula en el vertex shader con un único `uTime`. No hay un `ParticleSystem` por zona: en `caldera` las partículas pasan de **72 draw calls por vista a 6** y desaparece la pasada de simulación de cada emisor. La caja de emisión, la fase, el tamaño y el color usan los mismos valores que tenían los emisores, y las motas más allá del final de la niebla se descartan en el shader. **Para medir FPS usa siempre la build de producción**: el servidor de desarrollo añade la instrumentación de PlayCanvas y casi duplica el coste del tick.
- `CONFIG.performance.anisotropy` (8 por defecto): filtrado anisotrópico del suelo, la tierra y el agua. Evita que las líneas finas del terreno se vean como un peine y centelleen al caminar. El coste en GPU es despreciable; `1` lo desactiva.
- El suelo de cada mapa se pinta **troceado** (`createGroundCanvasAsync`) y el mundo se construye por secciones (`buildWorldAsync`): ambas tareas ceden el hilo con `yieldToBrowser()` cada ~8 ms, así que la pantalla de carga sigue animándose y cambiar de mapa en el lobby no congela la pestaña. El canvas pintado se guarda en un caché LRU por mapa y tamaño. `applyMap()` hace un primer `app.render()` antes de terminar para que la compilación de shaders y la subida de texturas del mundo nuevo ocurran detrás de la pantalla de carga.
- **Decoración instanciada** (`world.ts`): los cactus del desierto se dibujan en una única malla instanciada aunque estén repartidos por decenas de calveros; antes cada cactus pequeño eran cinco primitivas. En `caldera`, con la cámara en el centro del mapa, el frame baja de 312 a 202 draw calls con 1 vista y de 1193 a 650 con 4. Los picos y muros se dejan sueltos: el instancing medido empeoraba el descarte por cámara en `perf-256`.
- **Splitscreen**: cada actor sigue teniendo una copia por viewport (cada cámara dibuja los cuerpos con su capa y su niebla), pero las barras de vida se dibujan en una capa 2D por jugador (`healthBarOverlay.ts`), el anillo de rumbo solo lo lleva la copia del dueño y los recursos compartidos se reutilizan entre copias. Con 8 vistas el frame baja de ~413 a ~269 draw calls y el arranque de una partida de ~4,6 s a ~0,45 s. Las capas de animación se crean por tandas (3 ms/frame) durante la cuenta atrás.
- `CONFIG.damageNumbers.onlyOwn` (activado por defecto): cada vista solo muestra los números que afectan a su jugador. Incluye el daño que hace y el que recibe (también el autodaño de Explosión y el del clima) y la curación que reparte o recibe, con habilidades o pociones. Con `false` se ven todos los números visibles de cualquier Pokémon.
- `player.markerDiameter`, `markerHeight` y `markerOpacity`: tamaño del anillo de rumbo, su altura sobre el suelo y su transparencia.
- `player.submergeShallow`, `submergeDeep` y `submergeLerp`: fracción de la altura del cuerpo que se sumerge en cada tipo de agua y con qué suavidad lo hace.
- `public/maps/*.json`: rejilla de terrenos, `tileSize`, `waterHeight`, respawns de cada equipo, separadores y punto de cámara del menú. `public/maps/index.json` decide qué mapas aparecen en el selector. `TERRAINS` en `src/game/terrain.ts` mantiene los nombres y tipos Pokémon de cada `TerrainId`.
- `MAX_PLAYERS`, `MAX_TEAM_SIZE`, `TEAM_INFO`, `spawnForTeam` y `computeSplitLayout` en `src/game/multiplayer.ts`: límite de jugadores, tope por equipo, colores/coordenadas de base y rejilla del splitscreen.

Los colores de acento, tipos y créditos vienen del manifiesto.

## Limitaciones conocidas

- El catálogo de habilidades cubre 39 de las 52 especies: Eevee y las 12 marcadas «Pronto» todavía no tienen moveset y el tablero las muestra deshabilitadas. Cada habilidad se define en el archivo de su Pokémon dentro de `src/game/abilityCatalog/` y su `moveset` se declara en ese mismo archivo. No hay captura ni estados alterados más allá de la ralentización, el daño en el tiempo y la parálisis.
- El multijugador local es un **team deathmatch con límite de KOs configurable** (15 por defecto); no hay súbditos, torretas ni otros objetivos MOBA.
- Los bots cubren las plazas que no ocupan mandos, pero **no sustituyen a una vista humana**: la partida necesita al menos un jugador local. Su IA es deliberadamente sencilla (percepción, A*, rotación de habilidades y huida) y solo usan las 39 especies con moveset definido.
- La selección de Pokémon es única por equipo: no se puede repetir especie dentro de un mismo bando, aunque los rivales sí pueden llevar la misma.
- La niebla es un quad de pantalla por vista (unión de los círculos de visión del equipo) que muestrea una máscara world-space compartida por equipo para añadir las sombras de separadores y árboles. No es un polígono de visibilidad exacto: la máscara se recompone a 15 Hz y los bordes exteriores se calculan analíticamente cada frame.
- No hay audio, guardado ni soporte táctil específico (la demo está pensada para escritorio con mandos o teclado).
- La arena es una demostración visual de estilo MOBA: no hay oleadas de súbditos, torretas ni objetivos.
- En splitscreen, el mundo se dibuja una vez por vista. Con 7-8 jugadores el rendimiento baja de forma notable, sobre todo en equipos modestos.
- El editor de mapas edita celdas, bases, separadores y metadatos; el `spawn` de cámara sigue siendo manual en el JSON.

## Créditos y licencia

Los retratos pertenecen a la comunidad de **[PMD Sprite Collab](https://sprites.pmdcollab.org/)** y se distribuyen bajo **[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)**. Esta demo es **no comercial** y muestra la atribución en la interfaz y en `public/sprites/CREDITS.md`.

El código del proyecto es una demo técnica y no reclama propiedad sobre esos retratos.

Los iconos de tipo de `src/assets/types/` son los símbolos de la [tabla de tipos oficial](https://sg.portal-pokemon.com/game/type-chart/) de Pokémon, sin fondo ni marco. Pokémon y los nombres de los tipos son marcas de Nintendo, Creatures Inc. y GAME FREAK inc.
