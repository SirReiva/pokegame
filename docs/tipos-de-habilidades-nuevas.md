# Nuevos tipos de habilidades para NewPoke

Documento de diseño con las familias de habilidades que se pueden añadir al juego. Ordena las propuestas por **coste**, **impacto** y **encaje en el motor**, y explica qué habría que tocar en cada caso.

> **Estado:** propuesta de diseño. No implementa cambios. Es un menú para decidir qué prototipar, no una lista de la compra.

---

## Índice

1. [Punto de partida](#1-punto-de-partida)
2. [Cómo se implementa una forma nueva](#2-cómo-se-implementa-una-forma-nueva)
3. [Formas nuevas propuestas](#3-formas-nuevas-propuestas)
4. [Mecánicas nuevas sin forma nueva](#4-mecánicas-nuevas-sin-forma-nueva)
5. [Contenido inmediato con lo que ya existe](#5-contenido-inmediato-con-lo-que-ya-existe)
6. [Matriz de coste e impacto](#6-matriz-de-coste-e-impacto)
7. [Orden recomendado](#7-orden-recomendado)
8. [Checklist para implementar una forma nueva](#8-checklist-para-implementar-una-forma-nueva)
9. [Reglas de diseño y riesgos](#9-reglas-de-diseño-y-riesgos)
10. [Preguntas abiertas](#10-preguntas-abiertas)

---

## 1. Punto de partida

### 1.1. Las siete formas actuales

El contrato vive en `src/game/core/abilities/contract.ts`. Hoy existen estas formas:

| Forma | Qué hace | Nº de definiciones | Ejemplos |
| --- | --- | ---: | --- |
| `melee` | Cono o arco en la dirección en la que mira el Pokémon | 37 | Placaje, Triturar, Garra Dragón |
| `aoe` | Área en el suelo, con tick único o daño en el tiempo | 38 | Terremoto, Ventisca, Fuego Sagrado |
| `projectile` | Proyectil que avanza en la dirección de apuntado | 22 | Impactrueno, Bola Sombra, Shuriken de Agua |
| `beam` | Haz instantáneo en la dirección de apuntado | 14 | Rayo, Lanzallamas, Rayo Solar |
| `dash` | Desplazamiento hacia delante, con choque opcional | 16 | Ataque Rápido, Cascada, Rodada |
| `self` | Efecto centrado en el lanzador | 3 | Protección, Danza Espada |
| `shield` | Arco de barrera que bloquea habilidades enemigas | 3 | Refugio, Barrera Psíquica, Barrera Divina |

En total hay **145 definiciones** (incluye los instintos comunes) repartidas entre **35 especies con moveset**. No todas las especies del roster tienen ataques asignados todavía.

Cada forma declara solo los campos que su ejecutor lee. El bloque de golpe (`HitEffect`) se comparte entre formas, y el bloque de aliado (`AllyEffect`) ya permite curar, buffar, limpiar estados o revivir, pero **solo a aliados que la geometría de la habilidad haya reunido**.

### 1.2. Qué no existe hoy

| Capacidad | Estado actual | Consecuencia |
| --- | --- | --- |
| Seleccionar un aliado o rival concreto | No existe; `target.ally` se rellena por geometría | No se puede curar o escudar a un aliado a distancia |
| Trampas o zonas que persisten tras el casteo | No existen; un `aoe` vive atado a su lanzamiento | No hay Trampa Rocas, Púas o Red Viscosa |
| Invocaciones, señuelos o sustitutos | No existen | No hay Doble Equipo ni Sustituto |
| Ataduras o vínculos persistentes | No existen | No hay drenajes que se rompan por distancia |
| Rebotes o cadenas | Solo existe `pierce` en proyectiles | No hay Rayo Cadena ni proyectiles que reboten |
| Muros que bloqueen movimiento | `shield` bloquea habilidades, no movimiento | No hay Muro Hielo ni Roca Afilada como barrera física |
| Campos, terrenos de equipo y pantallas | El clima atmosférico modula multiplicadores, pero no hay capa de campos persistentes | No hay Día Soleado, Pantalla Luz o Reflejo |
| Teletransporte o intercambio de posición | Solo hay `dash` con colisión | No hay Teletransporte ni Cambiazo |
| Haz canalizado o barrido | `beam` se resuelve al entrar en `active` | No hay Hiperrayo canalizado ni láser que gira |
| Contraataque o reflejo | `shield` absorbe, pero no devuelve | No hay Espejo ni Contraataque |
| Estados suficientes | Hay 6: `poisoned`, `burned`, `seeded`, `frozen`, `asleep`, `paralyzed` | Faltan raíz, provocación, miedo, confusión, silencio y derribo |
| Prioridad de acción | No hay orden de turnos; es acción en tiempo real | “Sorpresa” habría que simularla con startup mínimo |
| Objetos equipados | No existen; los objetos son pickups del mapa | “Desarme” no puede robar un objeto equipado |
| Recursos o puntos de combo | No existen | No hay habilidades que gasten energía ni combos |

### 1.3. Dos niveles de ampliación

Antes de añadir una forma nueva, conviene distinguir:

1. **Forma nueva (`shape`)**: cambia la geometría, el objetivo o el ciclo de vida de la habilidad. Ejemplo: seleccionar un aliado, colocar una trampa, invocar un señuelo. Es caro porque toca contrato, ejecutores, resolución, IA, HUD, VFX y pruebas.
2. **Mecánica nueva dentro de una forma existente**: cambia el payload o una regla, pero reutiliza geometría y ciclo de vida. Ejemplo: un proyectil que persigue, un área rectangular, una marca que detona, un estado nuevo. Es mucho más barato y suele dar más profundidad por hora de trabajo.

**Regla práctica:** si la idea se puede describir como “lo mismo que ya hay, pero con otro efecto”, es una mecánica; si necesita apuntar a algo, persistir en el mundo o crear una entidad, es una forma nueva.

---

## 2. Cómo se implementa una forma nueva

Una forma nueva no se añade solo al contrato. Estos son los puntos que hoy hacen `switch (def.shape)` o equivalentes:

| Archivo | Qué hay que añadir |
| --- | --- |
| `src/game/core/abilities/contract.ts` | Una interfaz `XAbilityProps`, el discriminante en `AbilityProps` y los alias `Extract` |
| `src/game/core/abilities/builder.ts` | Un helper de construcción y los valores por defecto de la forma |
| `src/game/abilityExecutors.ts` | La geometría, el avance por frame y la recogida de objetivos |
| `src/game/abilityResolve.ts` y `src/game/sim/abilityResolve.ts` | La resolución por defecto y el puente con los servicios de combate |
| `src/game/abilityRuntime.ts` | Helpers que leen la forma: potencia, radio, alcance, hitstun, estado, etc. |
| `src/game/ai/decision.ts` | Cómo valora la IA la habilidad y a qué distancia la usa |
| `src/game/ai/hazards.ts` | Cómo se dibuja el peligro para los bots |
| `src/game/bot.ts` | Selección de objetivo, apuntado y ejecución |
| `src/game/app/warmup.ts` | Precarga de efectos y animaciones |
| `src/game/aoeGeometry.ts` | Si la forma comparte geometría de área |
| HUD y efectos | Icono, telegrafía, barras, colores y sonidos |
| `src/game/__tests__/` y `src/game/sim/__tests__/` | Pruebas de geometría, resolución y regresión |
| `scripts/validate-anim-timings.ts` y `scripts/check-ability-sounds.ts` | Validación de animaciones y sonidos |

Por eso una forma nueva puede tocar **más de 20 sitios** entre código, datos y pruebas. El checklist completo está en la sección 8.

---

## 3. Formas nuevas propuestas

| Forma | Idea en una frase | Ejemplos | Coste | Prioridad |
| --- | --- | --- | --- | --- |
| `targeted` | Apuntar a una unidad concreta en vez de a una dirección | Deseo, Refuerzo, Revivir | Medio | Alta |
| `trap` / `hazard` | Zona persistente que se dispara al entrar | Trampa Rocas, Púas | Medio | Alta |
| `tether` / `link` | Vínculo persistente que drena, cura o ralentiza | Atadura, Cadena Drain | Medio-alto | Media |
| `chain` / `bounce` | Salto entre objetivos o rebote en paredes | Rayo Cadena, Bola Sombra | Medio | Media |
| `field` / `aura` | Clima, terreno o pantalla de equipo | Día Soleado, Pantalla Luz | Medio | Alta |
| `summon` / `decoy` | Entidad con vida o temporal | Doble Equipo, Sustituto | Alto | Baja |
| `wall` | Barrera física que bloquea movimiento | Muro Hielo, Roca Afilada | Medio-alto | Media |
| `blink` / `swap` | Teletransporte o intercambio de posición | Teletransporte, Cambiazo | Medio | Media |
| `channel` / `sweep` | Haz sostenido que hace ticks o gira | Hiperrayo, Rayo Solar | Medio | Media |
| `counter` / `reflect` | Ventana de parada que devuelve el golpe | Contraataque, Espejo | Alto | Baja |
| `lobbed` | Proyectil en arco que cae en un punto | Semillas Bomba, Bombardeo | Bajo-medio | Media |

### 3.1. `targeted`: selección de unidad

**Qué es.** La habilidad no se lanza en una dirección: se lanza sobre un aliado o un rival concreto. El jugador mantiene el botón, mueve el apuntado para elegir objetivo y suelta para confirmar. Si no hay objetivo válido, el lanzamiento se cancela o se resuelve sobre uno por defecto.

**Cómo se jugaría.** Un aliado herido aparece marcado; el jugador apunta hacia él y suelta. La habilidad vuela, se aplica instantáneamente o canaliza, según el caso. Para los rivales, el objetivo debe estar dentro de rango y tener línea de visión.

**Ejemplos.** Deseo (cura diferida), Refuerzo (buff a un aliado), Velo Sagrado (limpieza), Revivir, Marca de Cuchara (marca a un rival).

**Qué necesita.**

- Un modo de apuntado nuevo en `input.ts` y `aimAssist.ts`: bloquear el objetivo más cercano al cono de apuntado.
- Un marcador de objetivo en el HUD y en el mundo.
- Una variante de contrato con `range`, `requiresLineOfSight` y los efectos de `AllyEffect`/`HitEffect`.
- IA: puntuar aliados por vida, distancia y valor; rivales por vulnerabilidad.
- Reglas de cancelación: si el objetivo muere o sale de rango durante el startup.

**Coste.** Medio. El payload ya existe (`AllyEffect`, `HitEffect`); lo caro es la selección, el HUD y la IA.

**Riesgo.** En mando, cambiar de objetivo puede ser incómodo. Conviene un sistema de “objetivo asistido” antes que selección libre con cursor.

### 3.2. `trap` / `hazard`: zonas persistentes

**Qué es.** Una zona que se coloca en el suelo y permanece después del casteo. Tiene dueño, duración, cargas y un disparador de entrada. Puede ser visible para ambos equipos o solo para el dueño, y puede limpiarse o destruirse.

**Cómo se jugaría.** El jugador coloca la trampa en un paso obligado. El rival que entra recibe daño, un estado o una ralentización. La trampa se consume o se agota tras varias activaciones.

**Ejemplos.** Trampa Rocas, Púas, Red Viscosa.

**Qué necesita.**

- Una lista de entidades de partida (`HazardZone`) con posición, radio, dueño, cargas y duración.
- Un paso de simulación que comprueba entrada, no cada frame.
- Visibilidad en la niebla: el dueño siempre la ve; el rival solo si tiene visión.
- Herramientas para limpiarla o destruirla.
- IA: mapa de peligros y ruta alternativa.

**Coste.** Medio. Ya hay un diseño escrito en `docs/mt-mo.md §7.4` (`HazardZone`).

**Riesgo.** Sin una forma clara de limpiarla, puede volver el mapa estático y frustrante. Conviene que toda trampa tenga contrajuego (pisarla, limpiarla o rodearla).

### 3.3. `tether` / `link`: vínculos persistentes

**Qué es.** Un vínculo entre el lanzador y un objetivo que dura mientras se mantenga una condición: distancia máxima, línea de visión o canalización. Mientras existe, drena vida, ralentiza, cura o comparte daño.

**Cómo se jugaría.** El jugador engancha a un rival; el rival puede romper el vínculo alejándose, rompiendo la línea de visión o matando al lanzador. Si el lanzador se mueve, el vínculo se estira y cambia de color antes de romperse.

**Ejemplos.** Atadura, Cadena Drain, Vínculo Vital, Presión.

**Qué necesita.**

- Estado por lanzamiento con referencia al objetivo y al lanzador.
- Tick propio y condiciones de ruptura.
- VFX de haz persistente que se actualiza cada frame.
- Reglas de cancelación al morir, cambiar de objetivo o recibir control.
- IA: saber cuándo enganchar y cuándo soltar.

**Coste.** Medio-alto. El VFX y el estado persistente son lo más delicado; la resolución puede reutilizar `applyHit` y `applyHeal`.

**Riesgo.** Es fácil que se convierta en “daño gratis” si no se obliga al lanzador a mantenerse cerca o quieto.

### 3.4. `chain` / `bounce`: saltos y rebotes

**Qué es.** Un efecto que salta de un objetivo a otro o rebota en paredes. Cada salto puede perder potencia, cambiar de tipo o aplicar menos control.

**Cómo se jugaría.** El jugador lanza un rayo; el rayo busca el siguiente rival cercano y salta. En proyectiles, rebota en un separador o en una pared y sigue viajando.

**Ejemplos.** Rayo Cadena, Bola Sombra rebotando, Ricochet.

**Qué necesita.**

- Búsqueda del siguiente objetivo con radio y línea de visión.
- Reglas de repetición: no volver al mismo objetivo, máximo de saltos, caída de potencia.
- VFX de segmentos entre saltos.
- IA: estimar el valor de un grupo apiñado.

**Coste.** Bajo-medio si se implementa como **modificador de `beam`/`projectile`** (`chain: {maxJumps, falloff}`, `bounce: {maxBounces}`). Medio si se crea una forma propia.

**Recomendación.** No crear `shape: 'chain'`. Añadir `chain` al haz y `bounce` al proyectil es más barato y reutiliza toda la infraestructura.

### 3.5. `field` / `aura`: clima, terreno y pantallas

**Qué es.** Una zona o aura que modifica reglas globales o de equipo durante un tiempo: tipo de los ataques, velocidad, visión, daño recibido o curación. Puede seguir al lanzador o quedarse en el suelo.

**Cómo se jugaría.** El jugador lanza Día Soleado y, durante 8 segundos, los ataques de Fuego hacen más daño y los de Agua menos. Pantalla Luz sigue al lanzador y reduce el daño especial de los aliados dentro.

**Ejemplos.** Día Soleado, Lluvia, Arena, Granizo, Terreno Hierba, Pantalla Luz, Reflejo, Velo Aurora.

**Qué necesita.**

- Una capa de `ActiveField` y `ActiveScreen` separada del terreno del mapa.
- Reglas de convivencia: un clima global, dos terrenos como máximo, pantallas que no se acumulan.
- Consultas en `terrainSpeed.ts`, `vision.ts` y el pipeline de daño.
- HUD con iconos y duración.
- IA: entender que el campo cambia el valor de sus habilidades.

**Coste.** Medio. Ya está diseñado en `docs/mt-mo.md §7.3–7.4`.

**Recomendación.** No hace falta una forma nueva: puede lanzarse con `self` o `aoe` y registrar un campo. Lo caro es la simulación, no la geometría.

### 3.6. `summon` / `decoy`: entidades invocadas

**Qué es.** Crear una entidad en el mundo con vida, duración o ambos: un señuelo que absorbe un golpe, un sustituto que recibe daño por el jugador o una torreta que ataca.

**Cómo se jugaría.** El jugador coloca un señuelo y se mueve; los proyectiles enemigos se desvían hacia él. El sustituto tiene la vida que pagó el jugador y redirige el daño mientras esté cerca.

**Ejemplos.** Doble Equipo, Sustituto, tótem de curación.

**Qué necesita.**

- Una lista de entidades no jugador con posición, vida, dueño y duración.
- Interacción con proyectiles, melee, targeting y línea de visión.
- Colisión y navegación de bots.
- Barra de vida propia y reglas de destrucción.
- VFX y modelos o proxies.

**Coste.** Alto. Es la propuesta que más se acerca a añadir un sistema de “criaturas”.

**Riesgo.** Mucho código nuevo para una sola habilidad. Conviene dejarlo para cuando haya varios Pokémon que lo justifiquen.

### 3.7. `wall`: barreras físicas

**Qué es.** Un obstáculo temporal que bloquea el movimiento, no solo las habilidades. Puede tener vida, duración o ambos, y puede destruirse con un golpe.

**Cómo se jugaría.** El jugador coloca un muro para cortar una ruta o proteger una retirada. Los rivales tienen que rodearlo o romperlo.

**Ejemplos.** Muro Hielo, Roca Afilada.

**Qué necesita.**

- Colliders dinámicos en `world.ts`.
- Invalidación de rutas en `botNav.ts` cuando el muro aparece o desaparece.
- Reconstrucción de la máscara de niebla si el muro proyecta sombra.
- Reglas de destrucción y de apilamiento.
- VFX de aparición y ruptura.

**Coste.** Medio-alto.

**Recomendación.** Empezar ampliando `shield` con `blocksMovement` y `hp`; un muro completo puede llegar después. Hoy `shield` ya bloquea habilidades, así que la mitad del sistema existe.

### 3.8. `blink` / `swap`: reposicionamiento instantáneo

**Qué es.** Un desplazamiento que ignora el trayecto: teletransporte a un punto, a un aliado o intercambio de posición con un rival.

**Cómo se jugaría.** El jugador marca un punto dentro de rango y aparece allí. La cámara y la niebla se actualizan; los proyectiles que iban hacia él siguen su trayectoria anterior.

**Ejemplos.** Teletransporte, Cambiazo.

**Qué necesita.**

- Resolución de posición final válida (sin atravesar muros).
- Reglas de invulnerabilidad breve y de cancelación.
- Cámara y niebla actualizadas en el mismo frame.
- IA: valorar la huida, la entrada y el intercambio.

**Coste.** Medio.

**Recomendación.** Implementarlo como variante de `dash` (`teleport: true`) antes que como forma nueva. El intercambio con un rival es un caso aparte y puede esperar.

### 3.9. `channel` / `sweep`: haz sostenido

**Qué es.** Un haz que dura varios segundos, hace ticks, crece o gira siguiendo el apuntado. El lanzador queda comprometido y puede ser interrumpido.

**Cómo se jugaría.** El jugador mantiene el botón; el haz barre la zona y castiga a quien se quede dentro. Si recibe un golpe, pierde el canal.

**Ejemplos.** Hiperrayo, Rayo Solar, Psicoonda.

**Qué necesita.**

- Una fase `active` con tick y objetivo recalculado.
- Apuntado durante la fase activa, con `turnRate`.
- Interrupción por daño y armadura de canalización.
- VFX continuo y sonido en bucle.

**Coste.** Medio.

**Recomendación.** Ampliar `beam` con un bloque `channel` (`duration`, `tickInterval`, `turnRate`) en vez de crear una forma. El contrato ya tiene `active.aim` y `interruption`.

### 3.10. `counter` / `reflect`: parada y devolución

**Qué es.** Una ventana breve en la que el lanzador se protege y devuelve el golpe, o refleja proyectiles hacia el rival. Requiere timing y tiene un castigo claro si se falla.

**Cómo se jugaría.** El jugador pulsa Contraataque justo antes del golpe; si acierta, el rival recibe el daño o queda aturdido. Si falla, queda expuesto.

**Ejemplos.** Contraataque, Espejo, Manto Espejo.

**Qué necesita.**

- Un estado de “parada” con ventana de tiempo.
- Engancharse al pipeline de daño antes de aplicar el golpe.
- Reglas para melee, proyectiles y áreas.
- IA: solo usarlo contra ataques previsibles.

**Coste.** Alto. Es fácil que sea frustrante o que se convierta en una defensa pasiva.

**Recomendación.** Dejarlo para después de que existan `shield` ampliado y una capa de eventos de golpe.

### 3.11. `lobbed`: proyectil en arco

**Qué es.** Un proyectil que vuela en parábola y cae en un punto del suelo, donde explota o aplica un área. No se detiene en el primer enemigo.

**Cómo se jugaría.** El jugador apunta a una zona; el proyectil cae después de un tiempo de vuelo. El rival puede salir del círculo antes del impacto.

**Ejemplos.** Semillas Bomba, Bombardeo, Pedrada.

**Qué necesita.**

- Un proyectil con altura, tiempo de vuelo y punto de destino.
- Una explosión al aterrizar que reutilice la resolución de área.
- Telegrafía del círculo de impacto.
- IA: predecir el movimiento del objetivo.

**Coste.** Bajo-medio.

**Recomendación.** Implementarlo como **modificador de `projectile`** (`lob: {duration, radius}`), no como forma. La explosión puede reutilizar `aoe`.

---

## 4. Mecánicas nuevas sin forma nueva

Estas propuestas no necesitan una `shape` nueva. Amplían contratos que ya existen y suelen dar más profundidad por el mismo esfuerzo.

### 4.1. Más estados alterados

Hoy hay seis estados. Faltan los que convierten el combate en un intercambio de decisiones:

| Estado | Efecto | Se rompe o limpia |
| --- | --- | --- |
| Raíz / atrapado | No puede alejarse de un punto | Con dash, al morir o al caducar |
| Provocación | No puede usar habilidades de estado, curas ni escudos | Al caducar |
| Miedo | Huye sin atacar y corta casteos | Inmunidad de 8 s tras sufrirlo |
| Confusión | Las habilidades salen desviadas o el rival se golpea | Al caducar o al morir |
| Silencio | No puede usar habilidades, pero sí moverse | Al caducar |
| Derribo | Pierde el control y queda en el aire | Al aterrizar |

**Qué toca.** El módulo de estados, la fórmula de daño, el HUD, la IA y los bots. Ya hay un diseño detallado en `docs/mt-mo.md §2.3` y `§7.2`.

**Coste.** Medio. **Impacto.** Muy alto: es el mayor salto de profundidad de combate.

### 4.2. Campos, pantallas y trampas

Ya descritos en `docs/mt-mo.md §7.3–7.4`. Se pueden implementar sin una forma nueva:

- **Campos:** una habilidad `self` o `aoe` registra un `ActiveField`.
- **Pantallas:** una habilidad `self` registra un `ActiveScreen` que sigue al lanzador.
- **Trampas:** una habilidad `aoe` con duración deja un `HazardZone`.

**Coste.** Medio. **Impacto.** Alto, sobre todo para modos de equipo y control de mapa.

### 4.3. Modificadores de proyectil

El proyectil actual ya tiene `speed`, `range`, `pierce` y `volley`. Se pueden añadir:

| Modificador | Qué hace | Ejemplo |
| --- | --- | --- |
| `homing` | Persigue al objetivo bloqueado | Bola Sombra, Esfera Aura |
| `bounce` | Rebota en paredes o separadores | Ricochet |
| `split` | Se divide al impactar | Semillas Bomba |
| `remoteControl` | El jugador lo guía después de lanzarlo | Misil teledirigido |
| `lob` | Vuela en arco y cae en un punto | Bombardeo |
| `accelerate` | Acelera con el tiempo | Proyectil de carga |

**Qué toca.** El sistema de proyectiles (`sim/projectiles.ts`), el apuntado, el VFX y la IA. No toca el contrato de formas.

**Coste.** Bajo por modificador. **Impacto.** Alto: multiplica las variantes sin crear formas nuevas.

### 4.4. Nuevas geometrías de área

Hoy `area.kind` solo admite `circle` y `cone`. Se pueden añadir:

- **`line` / `rectangle`:** franjas, alientos, muros de fuego.
- **`ring` / donut:** áreas con hueco central, ondas expansivas.
- **`wave`:** una línea que avanza con el tiempo.

**Qué toca.** `aoeGeometry.ts`, `sim/aoes.ts`, la telegrafía, el VFX y el mapa de peligros de los bots.

**Coste.** Bajo-medio. **Impacto.** Medio-alto. Ya existe `AoeCircleSpec[]`, que permite varios círculos, pero no un anillo con hueco ni un rectángulo.

### 4.5. Marcas y detonación

**Qué es.** Una habilidad aplica una marca; otra habilidad la consume para hacer daño extra, ralentizar o aturdir. Puede haber acumulaciones.

**Ejemplos.** Marca de Cuchara, Hex, Premonición.

**Qué necesita.** Un estado `marked` o una lista de marcas por jugador, y una comprobación al aplicar el siguiente golpe. La marca debe tener dueño, duración y stacks.

**Coste.** Bajo-medio. **Impacto.** Alto para combos de equipo.

### 4.6. Cargas y recarga

**Qué es.** Una habilidad con 2–3 usos almacenados que se recargan de uno en uno, en vez de un único enfriamiento.

**Qué necesita.** Ampliar el modelo de cooldowns (`cooldowns` y `cooldownPenalties` en `MatchPlayerState`), el HUD con pips y la IA para no gastar todas las cargas.

**Coste.** Bajo-medio. **Impacto.** Medio. Muy útil para básicas y habilidades de presión.

### 4.7. Tipos efectivos temporales

**Qué es.** Cambiar los tipos de un Pokémon durante un tiempo: Respiro pierde Volador, Antiaéreo quita Volador al rival, Poder Oculto cambia el tipo de un ataque.

**Qué necesita.** Un helper `effectiveTypes(player)` que devuelva los tipos base más los modificadores, y usarlo en `combat.ts`, `terrainSpeed.ts` y `vision.ts`. Ya está propuesto en `docs/mt-mo.md §7.2`.

**Coste.** Bajo. **Impacto.** Medio. Evita tocar `pokedex.ts` y el manifiesto.

### 4.8. Daño porcentual, verdadero y umbral de ejecución

**Qué es.** Añadir variantes de daño que no usen la fórmula estándar:

- **Porcentual:** quita un % de la vida máxima, con un tope.
- **Verdadero:** ignora defensas, buffs y reducciones.
- **Ejecución:** bonifica o mata por debajo de un umbral.

**Qué toca.** `computeDamage` y `applyAbilityDamage` en `sim/damage.ts`, además de los guards de balance. Hay que impedir que una habilidad lleve a un rival del 100 % al 0 % sin telegrafía.

**Coste.** Medio. **Impacto.** Medio-alto, sobre todo para definitivas.

### 4.9. Escudos tipados y vínculo de daño

**Qué es.** Escudos que reducen solo daño físico o especial, que reflejan un porcentaje o que redirigen el daño a otro aliado. Hoy `SelfEffect.shield` solo tiene `duration`, `reduction` y `speedMultiplier`.

**Qué necesita.** Ampliar el spec del escudo y el pipeline de daño para elegir categoría, reflejar o redirigir. También HUD para que el jugador sepa qué escudo tiene.

**Coste.** Medio. **Impacto.** Medio. Encaja con pantallas y roles de soporte.

### 4.10. Recursos y puntos de combo

**Qué es.** Una barra de energía o puntos de combo que se generan con básicas y se gastan en habilidades. Añade decisiones de gestión sin crear formas nuevas.

**Qué necesita.** Campos nuevos en `MatchPlayerState`, regeneración, coste en el lanzamiento, HUD y IA que no se quede sin recurso.

**Coste.** Medio. **Impacto.** Alto para el ritmo de combate, pero cambia el balance de todo el roster.

### 4.11. Selección de objetivo como capa de input

Si no se quiere una forma `targeted` completa, se puede añadir primero una **capa de selección** que reutilicen varias habilidades: mantener un botón, elegir aliado o rival, soltar. Las habilidades siguen siendo `beam`, `projectile` o `aoe`, pero el origen o el destino se calculan desde el objetivo.

**Ventaja.** Se implementa una vez y sirve para curas, escudos, buffs y marcas.

**Coste.** Medio. **Impacto.** Alto. Es probablemente el prerequisito más rentable de toda la lista.

---

## 5. Contenido inmediato con lo que ya existe

Sin tocar la arquitectura se puede seguir creciendo el juego:

- **Completar movesets** de especies que aún no tienen ataques asignados (Eevee y las que falten del roster).
- **Más habilidades con las siete formas actuales.** La variedad dentro de `melee`, `aoe`, `projectile`, `beam`, `dash`, `self` y `shield` todavía da mucho margen.
- **Mutadores de lobby:** solo básicas, cooldowns ×0,5, espejo, sin instinto, cristal (1 PV). Casi todos son configuración pura.
- **Ajustes de balance y curvas de enfriamiento:** usar `cooldownRepeat` y los tiempos de casteo para cambiar el ritmo sin añadir sistemas.
- **Objetos fase 1:** bayas y pociones, que ya están diseñados en `docs/items.md`.

---

## 6. Matriz de coste e impacto

| Propuesta | Tipo | Coste | Impacto | Riesgo principal | Fase sugerida |
| --- | --- | --- | --- | --- | --- |
| Modificadores de proyectil | Mecánica | Bajo | Alto | Que la IA no sepa usarlos | 1 |
| Geometría `line` / `ring` | Mecánica | Bajo-medio | Medio-alto | Telegrafía y VFX | 1 |
| Estados nuevos | Mecánica | Medio | Muy alto | Balance y claridad para el jugador | 1 |
| Tipos efectivos temporales | Mecánica | Bajo | Medio | Que se olvide en alguna consulta | 1 |
| Cargas y recarga | Mecánica | Bajo-medio | Medio | HUD y IA | 1 |
| Selección de objetivo | Forma / input | Medio | Alto | UX con mando | 1–2 |
| Trampas y zonas | Forma | Medio | Alto | Mapa estático y frustración | 2 |
| Campos y pantallas | Mecánica | Medio | Alto | Convivencia de campos y HUD | 2 |
| `tether` / vínculo | Forma | Medio-alto | Medio | Daño gratis si no hay condición de ruptura | 2 |
| `chain` / rebote | Modificador | Medio | Medio | Grupos apiñados demasiado castigados | 2 |
| Haz canalizado | Modificador de `beam` | Medio | Medio | Interrupción y VFX continuo | 2 |
| Muro físico | Forma / `shield` ampliado | Medio-alto | Medio | Colisión, niebla y navegación | 2–3 |
| `blink` / intercambio | Modificador de `dash` | Medio | Medio | Cámara y niebla | 2–3 |
| Invocaciones y señuelos | Forma | Alto | Alto | Sistema de entidades nuevo | 3 |
| Contraataque y reflejo | Forma | Alto | Medio | Frustración y timing | 3 |
| Recursos y combo | Mecánica | Medio | Alto | Rebalanceo global | 3 |
| Daño porcentual / ejecución | Mecánica | Medio | Medio-alto | Guardrails de balance | 3 |

---

## 7. Orden recomendado

### Fase 1 — “más variedad sin sistemas nuevos” (1–2 semanas)

1. **Modificadores de proyectil:** `homing`, `bounce`, `split`, `lob`.
2. **Geometrías de área:** `line` y `ring`.
3. **Estados nuevos** en dos tandas: primero raíz, silencio y provocación; después miedo, confusión y derribo.
4. **Tipos efectivos temporales** con `effectiveTypes`.
5. **Cargas y recarga** para básicas y habilidades de presión.

**Por qué.** Todo esto reutiliza formas existentes, no añade `switch` nuevos y cambia mucho cómo se juega el roster actual.

### Fase 2 — “control del espacio y del equipo” (2–4 semanas)

1. **Selección de objetivo** y una forma `targeted` mínima para curas y buffs.
2. **Trampas y zonas** con `HazardZone`.
3. **Campos y pantallas** con `ActiveField` y `ActiveScreen`.
4. **Vínculo (`tether`)** y **cadena (`chain`)** como modificadores.
5. **Haz canalizado** como extensión de `beam`.

**Por qué.** Aquí empieza a haber juego de equipo y control de mapa sin necesidad de invocaciones ni muros físicos.

### Fase 3 — “identidad y systems grandes” (4+ semanas)

1. **Muros físicos** y colliders dinámicos.
2. **Invocaciones y señuelos.**
3. **Contraataque y reflejo.**
4. **Recursos y puntos de combo.**

**Por qué.** Cada uno añade un sistema nuevo que afecta a simulación, IA, HUD y VFX. Conviene que el resto esté asentado antes.

---

## 8. Checklist para implementar una forma nueva

Si después de leer esto se decide crear una forma nueva, este es el orden recomendado:

1. **Contrato**
   - Añadir `XAbilityProps` en `src/game/core/abilities/contract.ts`.
   - Añadir el discriminante a `AbilityProps`.
   - Añadir el alias `XAbilityDef` con `Extract`.

2. **Builder**
   - Añadir el helper en `src/game/core/abilities/builder.ts`.
   - Definir valores por defecto y validaciones.

3. **Ejecutor**
   - Implementar geometría y avance en `src/game/abilityExecutors.ts`.
   - Reutilizar `HitEffect`, `AllyEffect`, `SelfEffect` y `StatusSpec`.

4. **Resolución**
   - Añadir la resolución por defecto en `src/game/abilityResolve.ts`.
   - Conectar con `src/game/sim/abilityResolve.ts`.

5. **Runtime**
   - Añadir los helpers de `src/game/abilityRuntime.ts`: potencia, radio, alcance, hitstun, estado.

6. **IA**
   - `src/game/ai/decision.ts`: cuándo y a qué distancia usarla.
   - `src/game/ai/hazards.ts`: cómo se dibuja el peligro.
   - `src/game/bot.ts`: selección de objetivo y apuntado.

7. **Presentación**
   - `src/game/app/warmup.ts`: precarga.
   - HUD, iconos, colores y telegrafía.
   - Animación y `hitAt` válidos para `pnpm validate:anims`.

8. **Pruebas**
   - Test unitario de geometría.
   - Test de resolución con host simulado.
   - Test de regresión de daño/estado.
   - `pnpm test`, `pnpm check`, `pnpm check:audio`, `pnpm validate:anims`.

9. **Documentación**
   - Añadir la forma al contrato y a este documento.
   - Actualizar las tablas de daño si cambia el catálogo.

---

## 9. Reglas de diseño y riesgos

1. **Forma nueva solo si cambia el ciclo de vida.** Si la idea se resuelve con un modificador, no crear una `shape`. El coste de una forma nueva se paga en mantenimiento y en cada `switch` futuro.
2. **Toda habilidad necesita contrajuego.** Las de 100+ de potencia se telegrafían; las de control tienen una forma de romperse; las de curación tienen un coste o un límite.
3. **Los bots son parte del coste.** Una habilidad que los bots no entienden es una habilidad que solo existe en partidas humanas. Si no se puede enseñar a la IA, conviene posponerla.
4. **No duplicar roles.** Antes de añadir una forma, comprobar que no se puede conseguir con una combinación de las existentes.
5. **Cuidado con el rendimiento.** Las formas persistentes (trampas, vínculos, invocaciones, campos) añaden estado por frame. Hay que medir con `docs/performance/frame-baseline.md`.
6. **Determinismo.** La simulación corre a paso fijo y aspira a replays. Cualquier sistema nuevo debe evitar aleatoriedad no sembrada y estados ocultos.
7. **La niebla manda.** Trampas, muros y campos interactúan con la visibilidad. Hay que decidir qué ve cada equipo y actualizar la máscara de niebla cuando cambie el mundo.
8. **UX antes que potencia.** En mando, seleccionar objetivos y colocar trampas puede ser incómodo. Es mejor un sistema asistido y legible que uno libre y preciso.

---

## 10. Preguntas abiertas

- ¿La primera prioridad es **variedad de combate** (estados, proyectiles, geometrías) o **juego de equipo** (selección de aliado, trampas, campos)?
- ¿La selección de objetivo debe ser libre con cursor o asistida por cono, como el apuntado actual?
- ¿Los estados duros deben acumularse o refrescar duración? La propuesta de `docs/mt-mo.md` dice que refrescan.
- ¿Los muros y trampas deben verse siempre o solo con visión? Afecta a la niebla y a la IA.
- ¿Los campos climáticos deben ser globales o por equipo? El diseño actual propone un clima global y dos terrenos.
- ¿Merece la pena una forma `summon` para una sola habilidad, o se puede resolver con un señuelo simple dentro de `self`?
- ¿Los recursos y combos entran en el mismo rework que los estados o se dejan para una fase posterior?

---

## Resumen

Si hubiera que elegir **cinco apuestas** para las próximas versiones:

1. **Selección de objetivo** (capa de input + `targeted`): habilita curas, buffs, escudos y marcas a distancia.
2. **Trampas y zonas persistentes**: control de mapa sin añadir modos nuevos.
3. **Modificadores de proyectil y geometrías de área**: mucha variedad con coste bajo.
4. **Estados nuevos**: el mayor salto de profundidad de combate.
5. **Campos y pantallas**: identidad de equipo y sinergias.

Las formas más caras (`summon`, `wall`, `counter`) pueden esperar: primero conviene exprimir lo que ya existe y construir las capas que las demás propuestas comparten.
