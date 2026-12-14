# Modelos 3D: atlas y rendimiento

Este documento resume el pipeline de los cuerpos 3D y las optimizaciones que se
aplican después de exportarlos desde Blender.

## Por qué un atlas

El exportador de Blender (`tools/blender/export_pm_glb.py`) hornea una textura
de color y otra de normales **por material**. Un Pokémon normal acaba con 4-7
materiales, 8-14 texturas y 5-7 primitivas. En PlayCanvas cada primitiva es un
draw call, y el contorno de equipo (`OutlineRenderer`) vuelve a dibujar todas
esas primitivas en su propio pase.

Por defecto los materiales del shader ScVi se hornean por su socket `Albedo`,
que pierde los tintes que el grafo aplica después (por ejemplo `Lym`). Los
modelos con piezas tintadas por ese camino se marcan en `models.json` con
`"bakeGroup": true` para hornear el color final del grupo: así las lentes rojas
de los ojos de Flygon o las placas de Arceus y el cuerpo de Darkrai no salen
grises.

`tools/models/atlas-glb.mjs` trabaja sobre el GLB ya exportado, sin necesitar
Blender ni los `.blend`:

1. Empaqueta las texturas de color en un atlas y las de normales en otro.
2. Remapea las UV de cada primitiva a su celda del atlas, con margen para que
   los mips no mezclen celdas vecinas.
3. Fusiona todas las primitivas del mismo grupo en una sola malla y un solo
   material. Los materiales emisivos (fuego, humo) van en un segundo grupo,
   porque necesitan su propia textura de emisión.
4. Conserva nodos, esqueleto, skin, pesos, colores y animaciones tal cual. El
   contorno de equipo sigue funcionando porque solo depende de las mallas.
5. Hornea la caja de la pose de espera en `extras.newpoke.grounding` (ver
   «Apoyo horneado»).

## Uso

```bash
# Informe sin escribir nada
pnpm models:atlas

# Reescribir public/models
pnpm models:atlas --write

# Un solo modelo o una carpeta de salida
pnpm models:atlas --only pm0001_00
pnpm models:atlas --out .cache/atlas
pnpm models:atlas --input otra/carpeta --out .cache/atlas

# Mantener el detalle original en modelos de 3+ materiales
pnpm models:atlas --cell 1024 --write

# Recalcular solo la caja de apoyo de los GLB ya atlaseados
pnpm models:atlas --refresh-grounding --write
```

Por defecto usa celdas de 1024 px con 1-2 materiales y de 512 px con 3 o más.
512 px es la mitad de lado que el horneado original: en una cámara cenital y
con los cuerpos a poca pantalla no se aprecia, y evita que el atlas de 7
materiales pida una textura de 4096 px. `--cell 1024` conserva el detalle a
cambio de más VRAM.

También acepta PNG indexados o en grises (1/4 bits), materiales con `alphaMode`
distinto de `OPAQUE`, cara doble y `KHR_texture_transform` (se hornea en la
textura y se descarta la extensión). Los materiales totalmente transparentes
(alfa 0) no gastan celda.

Además normaliza la escala de bind. Algunos exportadores (Sketchfab) dejan el
modelo a otra escala en el nodo raíz y la compensan con las matrices inversas de
bind; PlayCanvas dibuja el cuerpo a esa escala, pero los `min`/`max` de
`POSITION` no la incluyen y el juego escalaría el modelo con una caja falsa. El
script calcula `mundo(joint) · inverseBindMatrix`; si todas valen `s·I`, divide
la raíz por `s` y multiplica `POSITION` por `s`. El resultado se ve igual, pero
la caja de los accessors pasa a ser la real. No se usa la escala del nodo raíz
como señal porque no siempre coincide: en Onix la raíz escala `0,01` y el bind
real es `1`.

El script es idempotente de forma segura: si el `asset.generator` ya contiene
`newpoke atlas` y el GLB tiene apoyo horneado, omite el modelo. Si el atlas ya
existe pero le falta el apoyo (GLB publicados antes de este cambio), añade solo
`extras` sin tocar geometría ni texturas. Para volver a atlasear hay que partir
del GLB original: reexpórtalo con Blender o restaura la versión anterior desde
git (`git checkout <commit> -- public/models`) y vuelve a lanzar el script.

## Apoyo horneado

La pose de espera no ocupa la misma caja que el bind: Rayquaza mide ~10,9
unidades estirado, pero en `idle` aparece enroscado y mucho más bajo. Por eso el
cuerpo no se apoya con la caja de `POSITION`, sino con la caja de la pose de
espera.

El script evalúa el clip `idle` en `t = 0` (la misma pose canónica para todas
las copias), deforma cada vértice con sus cuatro huesos ponderados
(`mundo(hueso) · inverseBind`, como en pantalla) y guarda en el GLB la caja real
de esa malla. Antes se unían cajas por hueso —cada vértice entraba entero en
todos sus huesos—, lo que daba una envolvente de más: en Tinkaton el martillo
estiraba el mínimo 0,57 u por debajo de los pies y el modelo se dibujaba
flotando. La medición ponderada coincide con lo que se ve.

```json
"extras": {
  "newpoke": {
    "grounding": { "version": 1, "clip": "20000_defaultwait01_loop", "minY": -0.144166, "maxY": 3.856079 }
  }
}
```

`minY` y `maxY` están en unidades del modelo. En runtime
`ModelBillboard` coloca la entidad en `-minY · scale` y usa
`(maxY - minY) · scale` como altura visible para la barra y el agua. No hay
ninguna medición de `meshInstance.aabb` en partida: todas las copias —dueño,
aliados y bots enemigos revelados por la niebla— nacen con la misma altura, sin
depender del frame en que aparezcan ni de la pose que tuvieran ocultas. Los GLB
antiguos sin `extras.newpoke.grounding` conservan el desplazamiento de bind como
fallback.

Algunos clips cambian de postura mucho más que `idle`: dormir tumba al Pokémon
en el suelo, y en especies que flotan en espera la diferencia es enorme (Celebi
pasa de un apoyo de `0,370807` a `-0,0031`. El catálogo marca esos clips con `groundMinY`, medido sobre todo el
loop, y `ModelBillboard` interpola su apoyo durante la misma transición que la
pose. Sin ese dato el cuerpo se hundía bajo el terreno al dormirse.

## Resultado medido

Con los 27 modelos originales:

| Métrica                         |    Antes |  Después |
| ------------------------------- | -------: | -------: |
| Tamaño de los GLB               | 219,8 MB | 187,4 MB |
| Texturas                        |      236 |       54 |
| Materiales                      |      128 |       29 |
| Primitivas (draw calls base)    |      148 |       29 |
| VRAM de texturas (RGBA8 + mips) |   632 MB |   405 MB |
| Media por modelo                |  23,4 MB |  15,0 MB |

Greninja (`pm0658`) se añadió después. Su GLB de Sketchfab pasó de 8
materiales, 10 primitivas y 5 texturas a 1/1/1; el tamaño no baja porque el
peso son las 74 animaciones, no la geometría.

Tras importar los 31 modelos de ZA, los GLB normales suman ~345 MB y sus 31
`_rare` otros ~345 MB. En partida solo se descarga la skin que eligió cada
jugador, así que el coste de VRAM no se duplica salvo que coincidan shiny y
normal de la misma especie.

En una partida de 8 especies eso pasa de ~44 primitivas base a ~9, y el pase de
contorno baja en la misma proporción. La VRAM de los Pokémon baja de ~187 MB a
~120 MB.

## Animaciones de Unite retargeteadas

`tools/models/retarget-glb-anim.mjs` copia clips entre modelos con esqueletos
distintos. No es un copia-pega: Unite usa un Biped de 3ds Max (`Bip001 Pelvis`,
`Bip001 L Thigh`...) y los modelos de Game Freak usan su propio rig (`waist`,
`left_leg_01`...). Una animación glTF apunta a nodos por nombre, así que copiarla
tal cual no movería nada.

El script empareja los huesos, calcula en cada fotograma la rotación mundial del
hueso de origen respecto a su pose de reposo y aplica ese delta a la pose de
reposo del hueso destino. También copia la traslación de la raíz escalada por la
diferencia de altura y elimina la deriva lineal para que el clip empiece y acabe
en el mismo sitio. Escribe canales de rotación y traslación para todos los
huesos del destino (constantes en los que no se mueven), de modo que un clip no
hereda la pose del anterior.

Los dos látigos de Unite son las cadenas `Bone_Tail*` de 7 huesos. Se reparten
sobre las cadenas `left_feeler_*` y `right_feeler_*` de 10 huesos que deforman
`left_tuta_mesh` y `right_tuta_mesh`. En reposo los látigos están recogidos
dentro del bulbo; al girar las cadenas salen y se ven, como en el ataque
original.

Como los látigos de Game Freak son más cortos, el hueso raíz de cada cadena
recibe una escala constante: `--whip-scale` alarga (1,6 por defecto) y
`--whip-thickness` engrosa (1,15 por defecto). Se escala el hueso, no la malla,
así que no hay que duplicar geometría ni tocar el atlas.

```bash
# El GLB de Unite no se guarda en el repositorio: se descarga del dataset
# aqi94/pokemon-unite-models de Hugging Face y se pasa con --source.
pnpm models:retarget --source <unite_pm0001_00.glb> \
  --target public/models/pm0001/pm0001_00.glb \
  --clips atk1,atk2,atk3 --out /tmp/pm0001.glb
```

Látigo Cepa usa el clip exacto disponible en el GLB de Bulbasaur (`attack01` en
el modelo actual). Si un modelo no trae ese clip, `resolveAbilityModelClip`
aplica los mismos fallbacks semánticos que el resto del motor. El zarcillo 3D
que dibujaba el efecto melee se eliminó: ahora el látigo lo anima el propio
modelo.

## Modelos de Legends Z-A y skins

Dieciséis especies del roster (`0001`, `0002`, `0004`, `0007`, `0025`, `0094`,
`0095`, `0123`, `0130`, `0133`, `0150`, `0248`, `0382`, `0383`, `0384` y `0448`)
se regeneran desde el volcado de Legends Z-A con `pnpm models:za`. Los GLB de ZA
ya traen mallas, esqueleto y animaciones, así que no pasan por Blender:

```bash
pnpm models:za            # informe y tamaños
pnpm models:za --write    # reescribe public/models
pnpm models:za --only 0001
pnpm models:za -- --input otra/ruta/za
```

El script (`tools/models/import-za.mjs`) hace tres cosas antes de reutilizar
`tools/models/atlas-glb.mjs`:

1. **Solo LOD 0.** La escena de ZA incluye `_lod1..3` como nodos hermanos. El
   juego no tiene LOD de malla, así que se quitan de la escena y sus mallas
   quedan fuera del binario al reconstruir.
2. **Materiales.** Cada material tiene un gemelo `@rare` con la textura shiny ya
   horneada. La geometría solo usa el normal. Se generan dos GLB: el normal y
   `<archivo>_rare.glb`, con las mismas mallas, UVs y clips, pero el atlas de
   color de la variante rare.
3. **AO y emisión.** El AO de ZA ya está horneado en la textura `_baked`, y la
   emisión de los ojos vive en el color base; el atlas solo necesita color y
   normales, así que esas texturas sueltas se descartan.

El catálogo marca los shiny con `rareFile`. El roster permite alternar
Normal/Shiny por jugador y el motor carga el GLB `_rare` solo para quien lo
elige (`assets` cachea `id` e `id:rare`). Las especies sin `rareFile` mantienen
el botón Shiny deshabilitado.

Los apoyos horneados coinciden con los modelos anteriores en casi todas las
especies (misma escala de unidades); Gyarados cambia de pose de espera y su
`grounding` se recalcula a `-0.36..2.72`.

## Tinkaton: GLB de Scarlet/Violet

Tinkaton (`0959`) no viene del volcado de Legends Z-A. Se descarga de Nostalgia64
(`pokemon-violet/models/tinkaton.glb` y `tinkaton-shiny.glb`), que ya entrega el
GLB con esqueleto y animaciones; no pasa por Blender. Sus dos skins se atlasearon
con `pnpm models:atlas --write --only pm0959` y el catálogo las registra como
`pm0959/pm0959.glb` y `pm0959/pm0959_rare.glb`.

Estos clips usan nombres legibles en vez de los códigos de Game Freak, así que
las animaciones base del catálogo apuntan a `Idle`, `Hit Reaction - Short`,
`Walk`, `Run`, `Sleep on Hammer` y `Fall Over`.

El GLB de Scarlet trae dos nodos llamados `pm1106_00_00`: la raíz de la escena y
el armazón. PlayCanvas enlaza las pistas de animación por nombre, así que la
pista constante de la raíz acababa aplicándose al armazón y el cuerpo salía
tumbado, aunque el mismo GLB se viera bien en otros visores que enlazan por
índice. `pnpm models:atlas` elimina ahora esas pistas duplicadas de la raíz
(`dropDuplicateRootTracks`) después de comprobar que son constantes, así que no
cambian ninguna pose y el modelo se regenera ya correcto.

Su apoyo horneado quedó en `-0,022..1,935`: los pies tocan el origen de la pose
de espera. El valor anterior (`-0,594..2,344`) era la envolvente conservadora de
cajas por hueso, que contaba el martillo como si colgara por debajo de los pies
y hacía que el modelo flotara 0,57 u.

La especie ya tiene stats y moveset propios (`Martillazo`, `Carantoña`,
`Giro Vil` y `Martillo Gigatón`) y se puede elegir en el roster, incluida su
skin shiny.

## LOD de animación

`CONFIG.performance.animationLod` (en `src/game/config.ts`) para el reloj del
`AnimComponent` de los cuerpos que están a más de `distance` unidades
horizontales del foco de la cámara. Siguen dibujándose con su contorno, pero el
esqueleto se evalúa cada `interval` segundos en vez de cada frame. Los casteos
manuales y el jugador cercano no se ven afectados.

## Locomoción y casteos con movimiento

`src/game/modelCatalog.ts` expone `modelLocomotion(id)` con dos valores:

- `ground`: se desplaza apoyado en el suelo; puede necesitar una animación de
  paso lateral cuando se mueve durante un casteo.
- `airborne`: vuela, planea o levita. No necesita ese paso lateral; conserva su
  pose de casteo mientras se desplaza.

La lista es explícita porque el tipo del manifiesto no basta: Scyther y Scizor
tienen el tipo Volador pero caminan, y Kyogre, Celebi o Gyarados flotan sin ser
Voladores. La forman Gyarados, Articuno, Zapdos, Moltres, Dragonite, Mew,
Skarmory, Lugia, Ho-Oh, Celebi, Flygon, Milotic, Kyogre, Rayquaza, Giratina y
Darkrai. `ModelAsset.locomotion` lleva el valor ya resuelto para que el render
no consulte el catálogo.

La locomoción durante casteos está implementada detrás de
`CONFIG.actor.castLocomotion.enabled`:

- Solo especies `ground`. Las `airborne` no crean capa de casteo.
- Solo con un `activeCast` cuya fase actual permita movimiento
  (`castMovementMultiplier > 0`) y velocidad horizontal por encima de
  `CONFIG.player.minFacingSpeed`.
- De frente y en diagonal (`|delta| < lateralAngle`, 45° por defecto) se usa
  `walk`/`run` tal cual.
- En la franja lateral (`lateralAngle..backwardAngle`) se usa
  `strafe_left01_loop` o `strafe_right01_loop`.
- Hacia atrás (`|delta| >= backwardAngle`, 135° por defecto) se usa
  `backwalk01_loop`.
- El clip del casteo se mantiene en una capa superior enmascarada desde la
  primera columna (columna, brazos y cabeza) y la capa base reproduce el clip
  de locomoción. No se sustituye la animación del ataque.
- Un tramo con `fullBody: true` queda fuera de la capa: se reproduce entero en
  la capa base aunque el lanzador se mueva. Es lo que conserva los saltos y los
  golpes que mueven la cadera (la máscara empieza en la columna y el salto se
  perdería).
- Las habilidades con `animation: []` ya muestran `walk`/`run` mientras se
  mueven y quedan fuera del cambio.
- Si falta el clip generado, no se activa la locomoción y se conserva la pose
  de casteo. No hay fallback procedural.

Los clips se generan con `pnpm models:cast-locomotion` a partir del `walk` de
cada GLB:

- `strafe_left01_loop` / `strafe_right01_loop`: el walk con las patas giradas
  ±90° en el mundo y la articulación inferior contrarrotada para que la
  espinilla y el pie sigan mirando al frente.
- `backwalk01_loop`: el walk reproducido al revés.

```bash
pnpm models:cast-locomotion            # informe, sin escribir
pnpm models:cast-locomotion --write    # añade los clips a public/models
pnpm models:animations                 # actualiza modelAnimationNames.ts
```

El generador procesa skins normal y `_rare`, y salta a los voladores/levitadores
del catálogo. Los clips se añaden al GLB sin tocar malla, materiales ni el apoyo
horneado. Las especies sin patas (Onix, Voltorb) solo reciben `backwalk`.

Sigue siendo una aproximación: los `strafe` y `backwalk` son derivados del
`walk`, no animaciones autoradas. No hay IK ni colocación de pies, así que en
bípedos puede notarse el giro de cadera y en cuadrúpedos el paso es más tosco.
Si hiciera falta calidad de animación, el siguiente paso sería autorar o
retargetear clips por arquetipo de cuerpo.

## Precarga de animaciones

Durante la cuenta atrás, `Game.prewarmActors` reparte en tandas de 3 ms el
trabajo de PlayCanvas que antes caía en el primer casteo:

1. **Asignación de estados** (`prewarmStep`): crea el `AnimState` de cada
   animación base (`idle`, `walk`, `run`, `sleep`, `hurt`, `faint`). Los clips
   exactos de cada montaje se crean aparte con `prewarmAbility`, sin loop.
2. **Bind de clips** (`prewarmBind`): entra y sale de cada estado en el mismo
   tick, sin que el `AnimComponent` llegue a evaluar la pose. Así se resuelven
   una vez por copia los targets del binder; el `AnimClip` se recrea al activar
   el estado, pero sus bindings ya están cacheados. Las cachés del
   `AnimComponent` no se comparten entre viewports, por eso se calienta cada
   copia real.

Los montajes no usan las animaciones base directamente: fijan un clip visual
exacto bajo el estado `ability:<clip>`. `prewarmAbility` y `prewarmAbilityBind`
crean y bindean esos estados con las mismas reglas, recorriendo los clips de las
habilidades del moveset de cada Pokémon (más su habilidad común). Así el primer
casteo no tiene que llamar a `assignAnimation` en mitad del combate.

`CONFIG.performance.warmUpAnimations` desactiva la segunda pasada. Para medir el
efecto, `CONFIG.debug.animationWarmupMarks` deja marcas `performance.measure`
por cada bind (`newpoke:anim-warmup:*`) y por el primer cambio real de estado
(`newpoke:anim-first:*`), que debería ser mucho más corto.

La pasada de bind cambia el estado activo y lo devuelve en el mismo tick. En
PlayCanvas eso deja en el evaluador destinos de los clips visitados que ya no
están activos; si el clip visible no anima esa propiedad, el motor le escribe
su valor cero cada frame aunque nadie la use. Con Greninja eso colapsaba
`waist_69.localScale` a cero y la malla entera desaparecía hasta que otra
animación la escribía. Por eso `ModelBillboard` guarda la pose de bind y, antes
de cada render, repone las propiedades que el clip visible no anima
(`restorePrewarmPose`). Así el cuerpo se ve desde el primer frame de la cuenta
atrás y no arrastra ceros al empezar la partida. La corrección es por frame a
propósito: no se hace `rebind`, que vaciaría las cachés que el precalentado
acaba de construir y devolvería el coste al primer casteo.

## Presupuesto de píxeles

`CONFIG.performance.matchPixelBudget` limita los píxeles internos de la
partida. En 1080p apenas cambia nada; en 1440p/4K evita pedir 6-8 M de píxeles
internos, que es donde el relleno de texturas y el contorno se comen el frame.
La resolución dinámica sigue bajando desde ese valor si el FPS no llega.
