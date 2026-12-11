# Habilidades comunes («Instintos») — v10 (decisiones cerradas)

> Documento de diseño. Los valores son puntos de partida, no cifras cerradas.

## Decisiones cerradas

| Tema | Decisión |
|---|---|
| Qué es «oculto» | No visible para **ningún enemigo vivo**. Usa visión, niebla y línea de visión |
| Retardo | **2 s** oculto antes de empezar a curar |
| Regeneración | **5 PV fijos por segundo** (no porcentaje), con acumulador interno |
| Tope | **Sin tope** mientras siga oculto |
| Activación | **Pasiva**, sin botón ni cooldown |
| Frenesí | Al derribar a un rival, **reinicia todos los enfriamientos** (incluidas penalizaciones y rampa). Sin CD interno en v1; no dispara si el killer muere primero |
| Cortes | Ser visto, **perder HP** (incluido cada tick de DoT), atacar o **usar cualquier habilidad**, morir o reaparecer. Un slow o empuje sin daño **no** corta |
| Gracia de visibilidad | **0,2 s** antes de reiniciar el contador si la visibilidad parpadea |
| Movimiento | **No corta** la regeneración mientras siga oculto |
| Base | **Misma regla**: si ningún enemigo te ve, cuenta como oculto. Al reaparecer la vida ya está al máximo |
| Icono | **Solo lo ve el jugador**. El rival nunca lo ve mientras regenera: si lo ve, la regeneración ya está cortada |
| Uso de activos | Solo si **no estás casteando, ni en dash, ni en hitstun, ni en el lock de una melee** |
| Bloqueo de casteo | Comparten el mismo bloqueo de casteo que una habilidad no melee |
| Protección | Reduce un 60 % **todo el daño recibido** durante 2 s, incluidos DoT y áreas; no el autodaño. Ralentiza un 12 % y bloquea otras habilidades mientras está activa |
| Animación de Protección | **Ninguna por defecto**; cada Pokémon puede definir una o no. El escudo esférico siempre aparece |
| Color del escudo | **`accent` del Pokémon** en el manifiesto, no el color del equipo |
| Impulso | Distancia fija; **no atraviesa enemigos ni separadores**; se detiene al chocar |
| Selección | **Por Pokémon**, cambiable en el roster y **visible para ambos equipos en el lobby** |
| Tecla | **I** en teclado y **X** en mando |
| HUD | **Cuenta atrás de 2 s** y luego estado activo |

## Decisión

El set queda en **cuatro instintos**:

1. **Protección** — activo, defensa.
2. **Impulso** — activo, movilidad.
3. **Regeneración** — pasivo, sustain condicionado.
4. **Frenesí** — pasivo, recompensa por cerrar bajas.

Cada Pokémon elige **uno**. Los dos primeros ocupan un botón; los dos pasivos no: son condiciones que premian una forma de jugar.

Por ahora el set está cerrado en estos cuatro: no se añaden más instintos hasta validarlos.

## Por qué estos cuatro

- **Protección e Impulso** son universales, periódicos y fáciles de leer: aguantar el burst o reposicionarse.
- **Regeneración** cubre el sustain sin añadir otro botón y sin obligar a curarse en mitad de la pelea. Su condición —estar oculto— ya existe en el juego gracias a la visión, la niebla y la ocultación por terreno.
- **Frenesí** convierte una baja en una ventana de presión: el jugador que gana un intercambio puede encadenar habilidades en vez de retirarse a esperar enfriamientos. Compite con Regeneración por el mismo espacio pasivo: una premia desaparecer y la otra premia comprometerse.
- El resto de la v2 seguía siendo situacional, débil o solapado con los kits.

La diferencia con la antigua «Recuperación» es importante: aquella era un botón de curarse un 6 % cada 9 s, y se notaba poco. **Regeneración no es un botón**: es una recompensa por romper la línea de visión y desaparecer un rato.

## Núcleo activo

### Protección

**Efecto:** durante 2 s, el Pokémon recibe un 60 % menos de daño y su velocidad normal se multiplica por 0,88 (−12 %). Se aplica a todo el daño recibido, incluidos DoT y áreas, pero no al autodaño.

**CD:** 8 s.

**Reglas:**

- No impide slow, empuje ni stun.
- No se acumula con otros buffs de defensa hasta volverse invulnerable; el tope total de reducción es del 65 %.
- **Mientras está activa no se puede usar ninguna otra habilidad**, incluida la básica.
- La reducción de velocidad se mantiene **todo el tiempo que el escudo está activo**, no solo al lanzarlo.
- Afecta a la velocidad de movimiento normal; los dash de kit conservan su distancia.
- Solo se puede usar si no estás casteando, ni en dash, ni en hitstun, ni en el lock de una melee.
- Se puede usar mientras se mueve.
- Lanzarla **no frena al Pokémon**: conserva su inercia (`preserveMomentum`) y solo se ajusta al multiplicador 0,8× mientras dura el escudo.
- Comparte el mismo bloqueo de casteo que una habilidad no melee.
- VFX muy visible: el rival debe saber que está activa.

**Contrajuego:** baitearla con un ataque débil, usar control para que no sirva o mantener daño sostenido.

**Palancas de ajuste:**

| Palanca | Rango |
|---|---|
| Reducción | 35-45 % |
| Duración | 1,5-2,5 s |
| Cooldown | 7-10 s |
| Velocidad mientras está activa | 0,7-0,9× |

**Implementación:** `damageReductionTimer` en el estado del jugador; aplicar el multiplicador a cada golpe y a cada tick de daño antes de restar vida en `src/game/game.ts`. Mientras el timer sea > 0, multiplicar la velocidad normal por `shieldSpeedMultiplier`.

**Escudo esférico:**

- Al usar Protección siempre aparece una **esfera de escudo** alrededor del Pokémon durante los 2 s que dura la reducción. Está centrada en el cuerpo, no en el suelo.
- El color es el **`accent` del Pokémon** en `public/data/pokemon.json` (el mismo que usa el roster). No usa el color del equipo ni el de la habilidad.
- La esfera sigue al Pokémon y se desvanece suavemente. No lleva **anillo horizontal**: el brillo exterior lo aporta una capa aditiva envolvente.
- El centro es una esfera translúcida de baja opacidad para no tapar el cuerpo.
- Si absorbe daño, puede emitir una onda o pulso en el punto de impacto. Es opcional, pero ayuda a leer la mitigación.
- Debe ser visible para ambos equipos: es información de combate, no un efecto privado.

**Animación:**

- Protección **no reproduce ninguna animación** (`animation: []`).
- Al ser una habilidad común, su presentación vive en
  `src/game/abilityCatalog/common.ts`, no en el archivo de cada Pokémon.
- El escudo esférico es un efecto de gameplay y no depende de que haya clip.

Impulso también usa `animation: []`: el dash lo mueve el propio desplazamiento
y el cuerpo mantiene su estado base.

El color del escudo no necesita tabla nueva: se toma de `ActorAsset.entry.accent`. Si faltara, se usa el color del tipo primario y, como último recurso, blanco.

### Impulso

**Efecto:** dash de 2,2 u en la dirección en la que mira el Pokémon. Sin daño, sin i-frames. Se detiene al chocar con muros, separadores o enemigos.

**CD:** 3 s.

**Reglas:**

- Más corto que los dash de kit (4-5 u) y con un cooldown mucho menor (3 s frente a 4-8 s).
- No cancela animaciones ni `startup`.
- No atraviesa enemigos ni separadores: se detiene en el primer choque.
- Distancia y duración fijas; no escalan con la velocidad ni con slows.
- Solo se puede usar si no estás casteando, ni en dash, ni en hitstun, ni en el lock de una melee.
- Comparte el mismo bloqueo de casteo que una habilidad no melee.
- Animación: `quickstrike`; si la especie no la tiene, el cuerpo cae a `attack`/`idle`.

**Contrajuego:** paredes, cuerpos enemigos, control, áreas y proyectiles predictivos. Si se usa para entrar, el Pokémon se queda sin escape.

**Palancas de ajuste:**

| Palanca | Rango |
|---|---|
| Distancia | 1,8-2,5 u |
| Cooldown | 3-6 s |
| i-frames | 0-0,1 s |

**Implementación:** reutiliza el sistema de dash existente, añadiendo colisión con enemigos.

## Regeneración

### Efecto

Si el Pokémon permanece **2 s oculto**, a partir de ese momento empieza a recuperar **5 PV por segundo** mientras siga oculto.

- Es un instinto **pasivo**: no tiene tecla ni cooldown.
- No cura durante los primeros 2 s; solo a partir de ahí.
- Se detiene al llegar a la vida máxima.
- No cura si el Pokémon está muerto.
- No tiene tope: mientras siga oculto, sigue curando 5 PV/s.
- Cada tick de curación muestra un **número flotante verde** con los PV recuperados, igual que las curaciones de habilidad.

### Qué significa «oculto»

«Oculto» significa **no visible para ningún enemigo vivo**. Se usa el sistema de visión que ya existe:

- fuera del rango de visión enemigo;
- detrás de una montaña, árbol o muro que corte la línea de visión;
- en terreno de ocultación, si el enemigo no está lo bastante cerca para verlo.

No basta con estar en hierba alta si un enemigo está pegado y te ve. La comprobación debe ser la misma que usa la niebla de guerra.

### Condiciones y cortes

**Empieza a contar cuando:**

- el Pokémon está oculto para todos los enemigos vivos.

**Se reinicia el contador y se detiene la regeneración cuando:**

- un enemigo vuelve a verlo;
- **pierde HP**, incluido cada tick de un área o DoT;
- ataca;
- usa **cualquier habilidad**, incluida una defensiva, de movilidad, buff o curación;
- muere o reaparece.

**No la cortan:**

- un slow o empuje que no quite HP, salvo que también lo deje visible;
- moverse mientras sigue oculto;
- estar a vida máxima (simplemente no hace nada).

**Gracia de visibilidad:** si la visibilidad parpadea en el borde, se conceden **0,2 s** antes de reiniciar el contador. Así un frame visible no arruina la regeneración.

Regla cerrada: **cualquier pérdida de HP, ataque o habilidad corta la regeneración**. Si se permite atacar o usar habilidades desde la hierba y seguir curándose, el instinto deja de ser una recompensa por desaparecer y se convierte en sustain gratis dentro del combate.

### Números iniciales

- Retardo: **2 s**.
- Regeneración: **5 PV/s**.
- Sin tope mientras siga oculto.

Para ponerlo en contexto con la vida del juego:

| Pokémon | Vida aproximada | 5 PV/s equivale a | 10 s oculto |
|---|---:|---:|---:|
| Pikachu | ~110 PV | ~4,5 %/s | ~45 % de su vida |
| Greninja | ~145 PV | ~3,4 %/s | ~34 % |
| Mewtwo | ~181 PV | ~2,8 %/s | ~28 % |

Es una curación considerable: tras el retardo, cada segundo oculto devuelve entre un 3 % y un 4,5 % de la vida típica. Al no tener tope, el límite real es **el tiempo que el jugador acepta dejar de presionar el mapa**.

### Contrajuego

- **Revelar:** ataques en área, empujar hacia zonas visibles o perseguir hasta encontrar.
- **Cortar la ocultación:** entrar en la hierba, rodear la montaña o forzar al Pokémon a salir de la zona oculta.
- **Presión:** si se esconde, deja de presionar el mapa y de generar KO.
- **Burst:** si pierde HP antes de los 2 s, el contador se reinicia.
- **DoT:** un charco de Bomba Lodo, un Terremoto o un Giro Fuego reinician el contador en cada tick. No se puede regenerar dentro de un área dañina.

El coste real no es el cooldown: es **el tiempo que pasa sin participar**.

### Palancas de ajuste

| Palanca | Rango |
|---|---|
| Retardo | 2-4 s |
| Regeneración | 3-6 PV/s |
| Tope por ocultación | Sin tope por ahora; revisar si aparece stall |

### Implementación

- Añadir al estado del jugador `hiddenTimer` (segundos oculto), `regenerating` (booleano para HUD) y `regenAccumulator` (PV fraccionarios acumulados).
- El tick vive en `stepPassives` (`src/game/sim/passives.ts`), que lee `enemiesSeeing`:
  - si el jugador está oculto para todos los enemigos vivos, suma `dt` a `hiddenTimer`; si la visibilidad parpadea, usa una gracia de `0,2 s` antes de resetear;
  - si `hiddenTimer >= 2`, suma `dt * 5` a `regenAccumulator`; cura los PV enteros acumulados y conserva la fracción;
  - si deja de estar oculto, pone `hiddenTimer = 0` y `regenAccumulator = 0`.
- Al perder HP, resetear `hiddenTimer` y `regenAccumulator` del objetivo. Esto cubre también los ticks de área y DoT.
- Al atacar o lanzar cualquier habilidad, resetear `hiddenTimer` del lanzador.
- Al morir o reaparecer, resetear `hiddenTimer`, `regenerating` y `regenAccumulator`.
- La base no necesita un caso especial: si ningún enemigo lo ve, cuenta como oculto.

### HUD

Al ser pasivo, no ocupa una tecla. Se muestra como **icono de estado** cerca de la barra de vida:

- **Cuenta atrás de 2 s** mientras se acumula la ocultación;
- `Regeneración` cuando está activa;
- se oculta cuando no está oculto o está a vida máxima.

**Solo lo ve el jugador.** El rival nunca ve el icono mientras regeneras: si tiene visión de ti, la regeneración ya está cortada. No se debe filtrar información de posición a través del HUD.

En el roster se elige como cualquier otro instinto, pero con la etiqueta «Pasivo».

## Frenesí

### Efecto

Al **derribar a un rival**, reinicia todos los enfriamientos del killer.

- Es un instinto **pasivo**: no tiene tecla ni cooldown propio.
- Reinicia el enfriamiento restante de las cuatro habilidades y del instinto común activo, si lo hubiera.
- Devuelve **una carga** a cada habilidad (sin pasar de su máximo) y limpia la **rampa de repetición** de la básica.
- No cancela una habilidad que ya esté casteándose: solo deja listas las recargas.
- Se dispara una vez por cada baja. Tres muertes en el mismo frame reinician tres veces, que es idempotente.
- Si el killer muere en el intercambio antes de que se resuelva la baja, **no se dispara**.

### Reglas

- Solo cuenta como baja un rival del equipo contrario; el autodaño y las muertes entre aliados no activan la pasiva.
- El disparador se resuelve cuando el KO ya está contabilizado, antes de repartir la XP y de avisar al modo.
- No tiene cooldown interno en la primera versión. Si el snowball resulta excesivo, las palancas son añadir un cooldown interno (6-10 s) o limitar el reinicio a la básica y las habilidades 1-3.

### Contrajuego

- No regala valor si el jugador no llega a matar: es una pasiva de cierre, no de desgaste.
- Los intercambios en los que muere primero no la activan.
- El rival puede forzar el gasto de habilidades después de una baja; el reinicio no da vida ni invulnerabilidad.

### HUD

- Se muestra como icono pasivo sin tecla ni cuenta atrás.
- Solo desaparece cuando el jugador está KO.

### Implementación

- La definición vive en `src/game/core/abilities/passives.ts` (`on: { kill: { type: 'resetCooldowns' } }`).
- `src/game/sim/passives.ts` interpreta el efecto: reinicia `cooldowns`, suma una carga por habilidad y limpia la rampa de repetición.
- `src/game/sim/knockout.ts` dispara el hecho `kill` justo después de sumar la baja al killer.
- Regeneración usa el mismo registro con un efecto continuo (`tick`), así que ambas comparten contrato, orden y tests.

## Por qué se descartaron las demás

| Habilidad | Motivo |
|---|---|
| Recuperación activa | 6 % cada 9 s apenas se notaba; Regeneración la sustituye con una condición más interesante |
| Purga | Solo sirve contra slows; muchos kits no la necesitan |
| Onda de Choque | Solo sirve contra melee; los equipos de rango la ignoran |
| Parada | Muy dependiente del timing, solo melee y frustrante de enfrentar |
| Trampa | Situacional y dependiente del mapa |
| Marca | Añade daño y corre el riesgo de volverse obligatoria para los DPS |
| Humo | Niche, compleja de implementar y poco útil sin coordinación |

## Balance entre los cuatro

- **Protección** compite contra el burst.
- **Impulso** compite contra la falta de movilidad.
- **Regeneración** compite contra el desgaste y el poke, pero exige desaparecer y no usar habilidades.
- **Frenesí** compite contra la dependencia de enfriamientos: premia cerrar la baja y castiga al que no remata.

Riesgos:

- Si **Regeneración** se elige siempre, es que esconderse es demasiado seguro o el castigo por no participar es bajo. Subir el retardo.
- Si **Impulso** domina, bajar distancia o subir CD.
- Si **Protección** domina, bajar reducción o duración.
- Si **Frenesí** domina, añadir cooldown interno o limitar el reinicio a las habilidades 1-3.
- Medir **pick rate**, **win rate**, **PV curados por partida**, **tiempo oculto por partida** y **bajas por partida**. Los dos últimos datos separan la pasividad de la agresión.

## Ritmo de combate

- Protección se usa 2-3 veces por pelea de 20 s; Impulso está disponible cada 3 s, así que su valor es reposicionar, no encadenar dashes.
- Regeneración no se «usa»: se activa al romper la visión y desaparecer.
- Frenesí tampoco se «usa»: se activa al cerrar una baja y cambia el ritmo del intercambio siguiente.
- Como cualquier pérdida de HP, ataque o habilidad corta la regeneración, el instinto es **puramente de desenganche**: no sirve para curarse mientras se lucha.
- El instinto pasivo no debe obligar a estar escondido toda la partida. Si el jugador pasa más de un tercio del tiempo oculto, hay que revisar el mapa, la visión o el valor de la regeneración.

## Implementación general

### Modelo de datos

- Añadir `'common'` a `AbilitySlot` y a `ABILITY_SLOTS` en `src/game/abilities.ts`, o crear un tipo separado `CommonAbilityId`.
- **No meter los instintos en `MOVESETS`.** `MOVESETS` define la identidad del Pokémon; el instinto es una elección de loadout.
- Añadir `commonAbilityId` al loadout o al estado del jugador, con validación de que solo haya uno.
- Ids iniciales: `proteccion`, `impulso`, `regeneracion`, `frenesi`.
- Las pasivas se declaran aparte, en `PASSIVES` (`src/game/core/abilities/passives.ts`), y el jugador guarda sus `passiveIds`. La simulación las recorre en orden; no hay suscripciones ni callbacks ocultos.

### Motor

- **Protección:** `damageReductionTimer` en `src/game/matchState.ts`; aplicar a cada golpe y tick de daño; no al autodaño.
- **Escudo de Protección:** `spawnProtectionShield(player, color)`; el color sale de `asset.entry.accent` y la esfera dura lo mismo que `damageReductionTimer`.
- **Animación de Protección:** `COMMON_ANIMATION_OVERRIDES` por `pokemonId` y helper `commonAnimationFor`; usar el helper en todos los puntos donde hoy se lee `def.animation`. Por defecto devuelve `null`.
- **Impulso:** reutilizar el dash actual con colisión contra enemigos y separadores.
- **Regeneración:** `hiddenTimer`, `regenerating` y `regenAccumulator`; comprobación de visibilidad con `isTargetVisible`; gracia de 0,2 s; tick de 5 PV/s en `src/game/sim/passives.ts`.
- **Cortes de Regeneración:** un helper `breakRegen(player)` que ponga `hiddenTimer = 0`, `regenerating = false` y `regenAccumulator = 0`, llamado desde pérdida de HP, ataque, casteo de cualquier habilidad, muerte y respawn.
- **Frenesí:** el KO de `src/game/sim/knockout.ts` dispara `firePassiveTriggers` con el killer; el efecto `resetCooldowns` suma una carga a cada habilidad, reinicia su recarga y limpia la rampa de repetición. No toca el casteo activo.
- **Activos:** Protección e Impulso comparten el bloqueo de casteo de una habilidad no melee y solo se pueden usar si no estás casteando, ni en dash, ni en hitstun, ni en el lock de una melee.

### Input y HUD

- Quinto slot en `src/ui/MatchHud.tsx` para los activos, con tecla **I** y botón **X** del mando, y anillo de cooldown.
- Para Regeneración, icono pasivo sin tecla, visible solo para el jugador, con cuenta atrás de 2 s y estado activo.
- Para Frenesí, icono pasivo sin tecla ni cuenta atrás; solo se oculta con el jugador KO.
- Selector de instinto por Pokémon en `src/ui/RosterScreen.tsx`, cambiable en el roster y visible para ambos equipos en el lobby; etiqueta «Activo» o «Pasivo».
- Los activos **sí** comparten el bloqueo de casteo global de una habilidad no melee.

### Respawn

- Protección e Impulso: conservan cooldown y cargas al reaparecer, igual que el resto del kit.
- Regeneración: resetear `hiddenTimer`, `regenerating` y `regenAccumulator`; la vida ya vuelve al máximo.
- Frenesí: no guarda estado propio; el reinicio es siempre sobre las recargas actuales.
- La base no es una excepción: si ningún enemigo lo ve, cuenta como oculto; si lo ven, no regenera.

## Plan de iteración

1. Implementar **Protección, Impulso, Regeneración y Frenesí**.
2. Medir pick rate, win rate, PV curados, tiempo oculto y bajas por partida.
3. Ajustar primero el retardo de Regeneración; es la palanca que más cambia su feel.
4. Vigilar el «stall»: si la gente pasa demasiado tiempo escondida, subir el retardo o reconsiderar un tope.
5. Vigilar el snowball de Frenesí: si las rachas se encadenan sin coste, añadir cooldown interno o reiniciar solo parte del kit.
6. No añadir más instintos hasta validar estos cuatro.

## Estado de implementación

Implementado:

- Slot `common` por Pokémon, selector en el roster, vista en el lobby y quinta casilla del HUD.
- Tecla `I` y botón `X`, con el mismo bloqueo de casteo que una habilidad no melee.
- **Protección:** reducción del 60 % durante 2 s, −12 % de velocidad, bloqueo de otras habilidades, escudo esférico con el `accent` del Pokémon y sin animación por defecto.
- **Impulso:** dash de 2,2 u sin daño, con colisión contra enemigos y separadores.
- **Regeneración:** 2 s oculto, 5 PV/s con acumulador entero, gracia de 0,2 s y cortes por daño, visibilidad, ataque o habilidad.
- **Frenesí:** al matar a un rival reinicia cooldowns, suma una carga a cada habilidad y limpia la rampa de la básica; el disparador se resuelve en `sim/knockout.ts` y no dispara si el killer muere en el intercambio.
- **Registro de pasivas:** `PASSIVES` en `core/abilities/passives.ts` y el intérprete `sim/passives.ts`; Regeneración y Frenesí comparten `passiveIds`, orden fijo y tests.
- **HUD de Regeneración:** el icono pasivo se oculta si el jugador está KO, lo ve algún rival o está a vida máxima.
- **HUD de Frenesí:** icono pasivo sin cuenta atrás; solo se oculta con el jugador KO.
- **Escudo tras KO:** el VFX se destruye con el jugador mediante el handle `shieldFx`; no queda la esfera sobre el cadáver.
- Overrides de animación por Pokémon mediante `COMMON_ANIMATION_OVERRIDES`; el mapa está vacío por ahora.

Pendiente:

- Ajustar radio, opacidad y pulido del escudo, además de SFX.
- Validar el tope del 65 % cuando haya buffs de defensa.
- Añadir overrides de animación concretos si alguna especie los necesita.
- Sincronización en red si el juego deja de ser multijugador local.

## Resumen

El set queda en **Protección, Impulso, Regeneración y Frenesí**: dos botones activos y dos recompensas pasivas que compiten por el mismo espacio. Protección reduce un 60 % todo el daño recibido (salvo el autodaño), ralentiza un 12 % y bloquea otras habilidades durante 2 s; Impulso es un dash corto que se detiene en enemigos y separadores; Regeneración premia estar 2 s oculto con 5 PV/s; Frenesí reinicia todos los enfriamientos al cerrar una baja. Los activos solo se usan si no estás casteando, ni en dash, ni en hitstun, y comparten el bloqueo global. Cualquier pérdida de HP, ataque o habilidad corta la regeneración, así que el jugador tiene que elegir entre participar o recuperarse; Frenesí empuja en la dirección contraria y premia rematar. Protección no tiene animación por defecto: siempre muestra un escudo esférico con el `accent` del Pokémon, y la animación es opcional por Pokémon. La clave es que esconderse cueste algo y que el snowball de Frenesí tenga un contrapeso.


