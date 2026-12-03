# Animator

Editor de montajes de animación para las habilidades de NewPoke.

Es un miniproyecto dentro del repositorio, **sin `package.json` propio**. Usa el Vite,
TypeScript y PlayCanvas de la raíz. No modifica `demo/` ni el catálogo del juego:
solo guarda borradores en `localStorage` y exporta TS/JSON por el portapapeles.

## Arrancar

```bash
pnpm dev:animator
```

Y abre:

```text
http://localhost:5173/animator/
```

También puedes abrir un modelo y una habilidad concretos:

```text
http://localhost:5173/animator/?model=0094&ability=lenguetazo
```

También funciona con `pnpm dev` y entrando a mano a `/animator/`.

## Qué hace

- Carga el GLB de cualquier especie registrada en `src/game/modelCatalog.ts`.
- Lista todos los clips del GLB, con duración y marca de loop.
- Permite montar una habilidad con las dos ventanas reales del gameplay:
  - `windup`: `[0, startup]`.
  - `active`: `[startup, startup + active]`.
- Modos de ventana activa:
  - `single`: un clip ocupa toda la ventana.
  - `loop + tail`: un loop se estira y un tail ocupa el final.
- Cada clip tiene:
  - `name`: nombre literal del clip del GLB.
  - `terrain`: overrides del nombre por terreno (`waterLow`, `waterHigh`…).
  - `fit`, `hold` y `playback`.
- Previsualiza el montaje con el mismo compilador que el juego, con scrubber y
  playhead.
- Avisa de clips que faltan y tails que no caben.
- Guarda borradores por `modelo/habilidad` en `localStorage`.
- Exporta el fragmento TS o el JSON del borrador.

## Límites

El animator es un editor de montajes, no un editor del catálogo ni del gameplay.
Estos límites son deliberados:

### Qué no puede expresar

- Solo montajes (`AbilityMontage`). No puede autorar `animation: []`, es decir,
  habilidades sin clip de casteo como `impulso` o `proteccion`; esos casos se
  escriben a mano.
- Solo existen dos ventanas: `windup` en `[0, startup]` y `active` en
  `[startup, startup + active]`. No hay recuperación, fases intermedias ni un
  timeline libre de N clips.
- La ventana activa solo admite un clip único o `loop` + un `tail`. No hay
  varios tails, loops encadenados ni ramas.
- No expone `from`/`to` por sección del contrato: solo `hitAt`, `fit`, `hold` y
  `playback`. Un montaje que use `from`/`to` no se puede reproducir fielmente en
  el editor.
- Las variantes de terreno solo cambian el nombre del clip. `hitAt`, `fit`,
  `hold` y `playback` son únicos para todas las variantes.
- No edita las animaciones base (`idle`, `walk`, `run`, `hurt`, `faint`): viven
  en el catálogo de modelos.

### Qué no lee ni escribe

- No importa montajes existentes del catálogo. El borrador empieza con un clip
  heurístico (`attack01/02/03`, luego cualquier `attack`, luego el primero) y hay
  que rehacer la selección.
- `startup` y `active` se escriben a mano; no se leen de la definición de la
  habilidad, así que el editor no sabe si coinciden con el gameplay real.
- El id de habilidad es texto libre: no valida que exista, que pertenezca a ese
  Pokémon ni que sea único.
- No escribe archivos ni el catálogo. Exporta TS/JSON al portapapeles para
  pegarlo a mano.
- Los borradores viven solo en `localStorage`, por `modelo/habilidad`. No hay
  historial, undo, control de versiones ni export/import de borradores.
- El TS exportado asume que `AbilityMontage` ya está en el scope y solo contiene
  el valor del montaje, no la definición completa de la habilidad.
- No comprueba el nombre exportado contra `PokemonModelAnimationName<Id>`; de
  eso se encarga `tsc` al pegar el fragmento.
- Un borrador vacío puede exportar un `{}` inválido; hay que revisar los avisos
  antes de copiar.

### Qué no simula

- Solo un modelo y un clip a la vez, con reproducción manual a `speed = 0` y
  transiciones instantáneas: no hay blends reales.
- No simula movimiento, dash, empuje, pausa de impacto ni efectos de gameplay.
- No muestra sonido, VFX, partículas ni la cámara del juego.
- La preview usa el compilador real, pero el visor es una aproximación: no
  reproduce el estado completo de la partida.
- Solo se pueden previsualizar especies con GLB en `POKEMON_MODELS`.

### Fuera de alcance

- No edita `demo/`.
- No tiene `package.json` propio: depende del Vite, TypeScript y PlayCanvas de la
  raíz.
- No sustituye a `pnpm validate:anims` ni a los tests; la verificación final
  sigue siendo del repo.

## Estructura

```text
animator/
  index.html
  style.css
  src/
    main.ts      # UI, estado y eventos
    scene.ts     # PlayCanvas, carga del GLB y previsualización
    draft.ts     # borrador, preview y exportación
    types.ts     # tipos del editor
```

## Flujo recomendado

1. Elige el Pokémon.
2. Escribe el id local de la habilidad (por ejemplo `lenguetazo`).
3. Ajusta `startup` y `active` a los valores reales del gameplay.
4. Selecciona un slot (`Windup`, `Activo`, `Loop`, `Tail`).
5. Haz clic en un clip de la lista para asignarlo.
6. Ajusta `Impacto (0-1)`: la fracción del clip donde pega. El motor la alinea
   con el instante del efecto.
7. Añade variantes de terreno desde el selector `Variante`.
8. Si quieres una sola animación para todo el casteo, asigna el mismo clip a
   `Windup` y `Activo`: el export sale como `cast`.
9. Revisa los avisos y el resumen de segmentos.
10. Copia el TS generado y pégalo en el catálogo del Pokémon.

## Nota sobre el contrato

El TS exportado usa el contrato que consume el motor:

```ts
export const LENGUETAZO: AbilityMontage = {
  cast: { clip: { name: 'attack01 [set2]', hitAt: 0.4 } }
};
```

- `name` es el nombre literal del clip en el GLB de esa especie; el catálogo
  lo tipa con `PokemonModelAnimationName<Id>`, así que un typo no compila.
- `terrain` agrupa los overrides de nombre por terreno.
- `hitAt` (0..1) marca la fracción del clip donde ocurre el impacto. El motor
  la usa para que ese instante caiga en el efecto del gameplay.
- El motor usa la **duración real del clip del GLB**, no las duraciones ni los
  `HitFrame` del manifiesto de sprites.

Si el mismo clip está en `Windup` y `Activo`, el editor exporta directamente el
modo compacto `cast`, que significa «una sola animación para todo el casteo».
Para secuencias distintas se exporta `windup` + `active` (clip único o `loop` +
`tail`).

El editor no mantiene etiquetas de timing propias: el nombre del clip es el del
GLB y `hitAt` es el único dato temporal que se exporta.

El fragmento se integra en la definición de la habilidad de ese Pokémon. El
catálogo compartido sigue existiendo para el gameplay, pero la animación puede
afinarse por especie sin `clipOverrides` ni `animationBySpecies`.
