# Animaciones y tiempos de habilidad

Este documento describe el sistema de fases de casteo y de presentación con
clips 3D. La regla de oro:

> **La simulación define los tiempos; el montaje elige el clip y su `hitAt`
> cae exactamente en el instante del efecto.**

Así el balance no depende de cómo esté dibujada una especie, y los bots, las
telegrafías y el HUD pueden predecir el golpe con un único número.

## 1. Fases de una habilidad

Toda habilidad se describe con dos tiempos en `AbilityDef`:

| Campo | Significado |
| --- | --- |
| `startup` | Desde que se pulsa hasta que ocurre el efecto (golpe, proyectil, haz, área…). |
| `active` | Ventana que empieza con el efecto: compromiso del melee, desplazamiento del dash o duración de un haz. Puede ser `0`. |

No hay `recovery`: el casteo completo dura `startup + active` y, al terminar esa
ventana, el lanzador vuelve a estar libre. Durante ese tiempo no se puede lanzar
otra habilidad. El movimiento se controla en cada fase con `startUp.move` y
`active.move`:

- `false` o `0` bloquea el movimiento en esa fase;
- `true` usa la velocidad normal y un número multiplica la velocidad;
- en un dash, lo controla el propio desplazamiento.

Durante el casteo el rumbo del cuerpo y del aviso solo cambia con el stick
derecho, y nunca sale del `maxAngle`/`turnRate` de `startUp.aim` o `active.aim`.
Antes del startup, la colocación previa de un área mueve solo el aviso: el
cuerpo sigue su movimiento normal y adopta ese rumbo al empezar el casteo. Se
confirma con el mismo botón de la habilidad o con A/X (Enter o Espacio en
teclado). En los conos, el ángulo del aviso sigue al stick derecho al instante.
En los círculos, el aviso conserva la distancia al lanzador al moverse; el stick
derecho la cambia dentro del alcance y los colliders solo la recortan mientras
haya obstáculo. Un golpe no retira la colocación; solo la cancelan el botón de
cancelar, la muerte o el respawn. El izquierdo desplaza sin girar al Pokémon.

`interruption.ignoreSources` declara qué fuentes de golpe no cuentan como
interrupción; por defecto se ignoran los ticks de área (`['tick']`). El
movimiento y la cancelación son independientes.

## 2. Clips: estados base y clips de habilidad

Hay dos vocabularios distintos y no se mezclan:

- **Estados base** (`BaseAnimation`): `idle`, `walk`, `run`, `sleep`, `hurt`,
  `faint`. Son los únicos estados que el motor pide a cualquier especie. El
  catálogo de modelos (`src/game/modelCatalog.ts`) traduce cada estado al nombre
  literal del GLB de esa especie.
- **Clips de habilidad**: un `AbilityClip` pide un nombre literal del GLB de esa
  especie. No pasa por ningún mapa semántico ni por fallbacks de ataque.

```ts
interface AbilityClip<Name extends string = string> {
  /** Nombre literal del clip en el GLB. */
  name: Name;
  /** Overrides del nombre literal por terreno. */
  terrain?: Partial<Record<TerrainId, Name>>;
  /** Fracción 0..1 del clip en la que ocurre el impacto. */
  hitAt?: number;
}
```

El catálogo tipa `Name` con `PokemonModelAnimationName<Id>`, así que un nombre
de otra especie o un typo no compila. `resolveAbilityModelClip` busca ese nombre
exacto en `ModelAsset.clipsByName` y devuelve `null` si el modelo no lo trae.

## 3. Montaje de habilidad

`AbilityAnimation` es un `AbilityMontage` o `[]` si la habilidad no tiene
animación:

```ts
type AbilityAnimation<Name extends string = string> =
  | AbilityMontage<Name>
  | readonly [];
```

Un montaje tiene dos formas:

```ts
// Una sola animación para todo el casteo.
{ cast: ClipSection }

// Preparación + ventana activa.
{
  windup?: ClipSection,
  active: ClipSection | { loop: ClipSection, tail?: ClipSection }
}
```

Cada `ClipSection` es:

```ts
interface ClipSection<Name extends string = string> {
  clip: AbilityClip<Name>;
  from?: number;      // fracción inicial (0..1)
  to?: number;        // fracción final (0..1)
  fit?: 'stretch' | 'trimStart' | 'trimEnd' | 'natural';
  hold?: boolean;     // mantiene la pose si sobra ventana
  playback?: number;  // multiplicador de velocidad
  fullBody?: boolean; // el clip mueve el cuerpo entero (salto, cadera)
}
```

`active` admite un `ClipSection` suelto o `{ loop, tail }` para cargas que se
repiten y terminan con una pose de liberación. No existe `recovery`: el fin de
`active` es el fin del casteo.

`fullBody` desactiva la locomoción en capas para ese tramo: el clip se
reproduce entero en la capa base aunque el lanzador se desplace. Es necesario en
saltos y golpes que mueven la cadera, porque la capa superior solo anima desde
la columna y el salto se perdería (ver `Martillo Gigatón` y `Carantoña`).

### `hitAt`

`hitAt` alinea la pose de impacto con `startup`:

- si el montaje es `cast` y `startup > 0`, el clip se parte en `[0, hitAt]` para
  la anticipación y `[hitAt, 1]` para la ventana activa;
- si `startup = 0`, el clip arranca directamente en `hitAt`;
- si `startup = 0` y no hay `hitAt`, el clip llena todo el casteo;
- en un montaje con `windup`, el `hitAt` del `windup` recorta su final y el
  `hitAt` del clip activo marca la pose forzada.

El plan no lee marcadores de la era de los sprites. Los `hitAt` del catálogo se
sembraron a partir de los antiguos `HitFrame`; ajústalos en el animator si el
impacto no cae donde toca.

## 4. Plan de casteo

`src/game/castPlan.ts` convierte el montaje y los tiempos de gameplay en un
`CastPlan`:

```ts
interface CastSegment {
  clip: AbilityClip;
  clipFrom: number;   // fracción 0..1
  clipTo: number;     // fracción 0..1
  clipRate: number;   // fracción del clip por segundo
  startAt: number;
  endAt: number;
  playback: number;
  loop: boolean;
  fullBody?: boolean; // no admite la capa de locomoción
}

interface CastPlan {
  segments: CastSegment[];
  effectAt: number;      // = startup
  activeEnd: number;     // = startup + active
  endAt: number;         // = startup + active
  animationEndAt: number;
  impact: { clip: AbilityClip; at: number } | null;
}
```

`buildCastPlan(def, options)` usa la duración real del clip (`clipDuration`)
para `natural`, `trimStart` y `trimEnd`. Sin esa duración se comporta como
`stretch`. El runtime fija el tiempo del clip visual con la fracción que
devuelve `clipProgressForSegment`.

Las habilidades con `animation: []` producen un plan sin segmentos: el cuerpo
mantiene su estado base durante el casteo y el efecto sale en `startup`.

## 5. API de `AbilityDef`

```ts
projectileAbility(
  'bolaSombra',
  'Bola Sombra',
  'Ghost',
  'special',
  defaultProjectileResolve
)
  .power(80)
  .animation({
    cast: { clip: { name: 'rangeattack01', hitAt: 0.45 } }
  })
  .startUp({ time: 0, move: false, aim: false })
  .active({ time: 0.45, move: { speedRatio: 1 } })
```

Builder:

- `startUp(phase)` → `{ time, move, aim }`. `move` puede ser `false` o
  `{ speedRatio }`; `aim` puede ser `false` o un límite de giro.
- `active(phase)` → `{ time, move, aim? }`. Al terminar, el lanzador queda
  libre.
- `animation(montage)` → montaje de animación de la habilidad, o `[]`.
- `facingDuringCast(value)` → **obsoleto**: durante un casteo el rumbo lo
  controla solo el stick derecho; el movimiento ya no gira el cuerpo.

No existen `startup()`, `active(seconds)`, `recovery()` ni `presentationFor()`.
El builder solo acepta las fases y el montaje completos.

## 6. Casos especiales

### Sin animación de lanzamiento

No es un caso especial del compilador: se escribe `animation: []`. El efecto
sale en `startup` y el Pokémon mantiene su reposo o caminar. Es lo que usan
`proteccion` e `impulso`.

### Dash

El dash no tiene un instante de golpe único: el clip completo se reproduce
durante la ventana `active` y el barrido comprueba daño cada frame. Por eso
`hitAt` no se usa como ancla. Si un obstáculo o un enemigo acorta el
desplazamiento, `syncDashCast` reconstruye el plan con la duración real, así que
el clip termina cuando termina el dash.

### Casteo interrumpido

Un golpe de control cancela el `ActiveCast` mientras su ventana de
interrupción esté abierta: se destruyen las marcas de área/haz y se limpia el
clip manual. La ventana la define `interruption.phase`: `'startup'` la cierra en
cuanto sale el efecto y `'entire'` la mantiene durante todo el casteo; sin
declaración (`interruption: false`) cualquier golpe puede cortarlo. Un choque de
melee, un KO o un respawn cancelan siempre. Si el efecto ya había salido y el
casteo se corta, también se retira: las áreas persistentes dejan de hacer ticks
y su efecto 3D se destruye en el acto. El casteo nunca deja bloqueos residuales.

Las habilidades con `interruption` declarada tienen **armadura de casteo**: cada
golpe resta su daño final a un pozo sin mitigarlo y, mientras quede, no cancela
el casteo ni aplica hitstun, empuje o `hurtTimer`. Cuando el daño acumulado agota
el pozo, el casteo se rompe. Los estados, el control explícito (`force`) y los
golpes letales la ignoran. La ventana de armadura es la misma que la de
cancelación: el `startup`, salvo cuando `interruption.phase` es `'entire'`,
donde cubre todo el casteo. La armadura
también dibuja un pulso al absorber y una
fractura cuando se rompe. Además, ambas barras de vida (la flotante de PlayCanvas
y la del HUD) muestran una franja metálica alineada a la derecha con el tramo
verde de la vida actual y con su misma altura; su ancho es la armadura restante
respecto a la vida máxima y se recorta contra el borde izquierdo si lo supera.
En el HUD el tooltip incluye el valor restante y el máximo.

`interruption.ignoreSources` filtra qué fuentes intentan cortar el casteo. Por
defecto se ignoran los ticks de área persistente (`['tick']`), así que no
consumen armadura ni interrumpen. Una fuente ignorada no intenta cortar aunque
el golpe sea de control o letal. Con un array vacío, esos ticks sí cuentan como
intento: no aplican hitstun ni empuje, pero consumen armadura y, al agotarla,
rompen el casteo. Si el efecto 3D ya había salido, esa interrupción lo retira
igual que cualquier otra cancelación: el área persistente
deja de hacer ticks y desaparece en el acto.

Si el efecto ya estaba en `queuedCasts` cuando llega la cancelación, el casteo
se marca como `canceled` y la fase de resolución lo descarta. Así un cambio
futuro del orden de fases no puede ejecutar el efecto de una habilidad que ya
había sido interrumpida.

## 7. Paso fijo de simulación

La simulación autoritativa corre a **60 Hz** con un acumulador:

- `FIXED_STEP = 1/60`; cada render acumula su `dt` real y ejecuta los pasos que
  quepan (máximo 2). Recuperar todo el tiempo perdido en un solo render
  encadenaba simulaciones y el siguiente render llegaba aún más tarde: la
  presentación se mantiene al día, no persigue el tiempo perdido. Por debajo de
  30 fps se pierde tiempo de simulación a cambio de no bloquear el frame.
- El render y la presentación (billboards, FX, daño flotante, mundo y objetos)
  se actualizan **una vez por render** con su `dt` real.
- El daño flotante se crea con presupuesto por render
  (`POPUP_RENDER_BUDGET_MS`): los números que no caben salen en el render
  siguiente, no se pierden.
- Efectos, cooldowns, proyectiles, áreas, bots y regeneración avanzan en pasos
  fijos. El error del instante del efecto queda en **≤ 1/60 s**,
  independientemente del framerate.
- La niebla y la visibilidad (`updateVision`) se resuelven **una vez por
  render**, no por paso; los bots usan la visibilidad del render anterior.
- Las pulsaciones de borde (habilidades, rueda, desplazamiento de ratón) se
  acumulan hasta el siguiente paso: a 144 Hz hay renders sin paso y no se
  pierden.
- Los ejes mantenidos (movimiento, cámara y zoom) se repiten en cada paso.
- La cámara se actualiza con la simulación (60 Hz); no hay interpolación de
  posición entre pasos.

## 8. Reloj autoritativo

La simulación guarda el clip visual y su tiempo (`castClip`/`castClipTime`).
Las copias del cuerpo 3D de cada viewport solo reproducen ese tiempo manual
(`setManualClip`) mientras hay casteo. Fuera del casteo, el cuerpo vuelve a su
reloj automático para `idle`, `walk`, `run`, `sleep`, `hurt` y `faint`. Esto
evita que dos vistas muestren poses distintas y permite garantizar que la pose
de impacto se dibuja en el instante del efecto.

Si un paso de simulación cruza el impacto de golpe, la simulación fuerza esa
pose durante uno o dos frames de render (`forcedPose`/`forcedFrames`). Así el
efecto se resuelve en el paso en el que el reloj cruza el impacto, pero su pose
nunca se pierde visualmente. El dash queda excluido porque su golpe es un
barrido continuo, no una pose única.

## 9. Validación

```bash
pnpm validate:anims
```

Requiere Node 22.18+ (o 23+) porque ejecuta un `.ts` con el *type stripping*
nativo de Node.

Comprueba, para cada habilidad:

- el efecto cae en `startup`;
- el fin del plan es `startup + active`;
- los segmentos no se solapan ni se salen del casteo;
- los rangos de clip quedan en `[0, 1]`;
- `hitAt` queda en `[0, 1]`;
- avisa si el efecto cae en un hueco sin animación.

## 10. Depuración en partida

Pon `CONFIG.debug.showCastTimings = true` en `src/game/config.ts`. Aparece un
overlay con:

- fase actual (`startup`/`active`/end) y tiempo;
- clip, rango y `clip-rate` del segmento;
- tiempo del clip que se está dibujando;
- clip de impacto, su `hitAt` y si el efecto ya se disparó.

## 11. Cómo añadir una habilidad

1. Elige los clips exactos del GLB de la especie.
2. Añade la definición al archivo `src/game/abilityCatalog/<pokemonId>.ts` de la
   especie y actualiza su `moveset`.
3. Define `startUp.time` y `active.time` pensando en el balance, no en el
   modelo.
4. Escribe el montaje: `cast` si una animación cubre todo el casteo, o
   `windup` + `active` si hay carga y liberación. Marca `hitAt` en el clip que
   golpea.
5. Ejecuta `pnpm validate:anims` y, si hace falta, abre el animator para ver
   caer el impacto y ajustar `hitAt`.

Cada Pokémon tiene su propio archivo con sus cuatro habilidades. Si otra
especie necesita la misma habilidad pero con otro `hitAt`, tiempos o balance, se
duplica en el archivo de esa especie con un id propio (`terremotoGroudon`,
`rayoHieloSuicune`…) y se actualiza su `moveset`; la copia original no cambia.

## 12. Limitaciones conocidas

- Las habilidades compartidas que aún no se han duplicado mantienen el mismo
  `hitAt` para las dos especies. Si una necesita otro impacto, duplícala en su
  archivo con un id propio y actualiza su `moveset`.
- El precalentado cubre las animaciones base y los clips exactos de los
  montajes de cada moveset (`ability:<clip>`), incluidas sus variantes de
  terreno declaradas. Si la cuenta atrás termina antes que las tandas de bind,
  las tareas restantes se descartan: el primer casteo de ese clip aún podría
  notar el coste.
- El `playback` extremo cambia la sensación de peso. Los `fit` recortan o
  mantienen poses antes que deformar una animación.
- El dash reproduce su clip durante la ventana `active` real. Si un obstáculo
  acorta el desplazamiento, `syncDashCast` reconstruye el plan para que el clip
  dure lo mismo que el movimiento; sigue sin anclarse al `hitAt` porque su
  golpe es un barrido continuo.

## 13. Golden master

El test `animationPlans.test.ts` guarda un hash de los planes de todas las
habilidades del catálogo. Si un montaje o el compilador cambia, el hash cambia
y el diff se revisa a propósito.
