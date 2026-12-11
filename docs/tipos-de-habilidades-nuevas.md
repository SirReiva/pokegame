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

### 1.3. Tres niveles de ampliación

Antes de añadir una forma nueva, conviene distinguir:

1. **Forma nueva (`shape`)**: cambia la geometría, el objetivo o el ciclo de vida de la habilidad. Ejemplo: seleccionar a un aliado, colocar una trampa, invocar un señuelo, controlar a un rival. Es caro porque toca contrato, ejecutores, resolución, IA, HUD, VFX y pruebas.
2. **Mecánica nueva dentro de una forma existente**: cambia el payload o una regla, pero reutiliza geometría y ciclo de vida. Ejemplo: un proyectil que persigue, un área rectangular, una marca que detona, un estado nuevo. Es mucho más barato y suele dar más profundidad por hora de trabajo.
3. **Arquetipo pasivo**: no ocupa botón ni tiene `shape`; añade un disparador (`onHit`, `onDamageTaken`, `lowHp`, `statusApplied`…) o un tick (`aura`, `accumulator`) al contrato de `PASSIVES`. Es la vía más barata para añadir «tipos» de habilidad, pero necesita estado por jugador, HUD y tests.

**Regla práctica:** si la idea se puede describir como “lo mismo que ya hay, pero con otro efecto”, es una mecánica; si necesita un disparador nuevo, es una pasiva; si necesita apuntar a algo, persistir en el mundo, controlar a otra unidad o crear una entidad, es una forma nueva.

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
| `sequence` / `combo` | Cadena de fases con ventanas de input y ramas | Triple Patada, Combo | Medio | Alta |
| `absorb` / `store` | Acumula daño o proyectiles y los libera | Absorber, Contraembate | Medio-alto | Alta |
| `construct` / `deployable` | Estructura estática con vida que persiste | Torre, Tótem, Barricada | Alto | Media |
| `fog` / `visionField` | Zona que corta la visión de uno o ambos equipos | Niebla, Manto de Humo | Medio | Media |
| `exchange` / `swap` | Intercambia posición, vida o buffs con un objetivo | Cambiazo, Trueque | Medio-alto | Media |
| `gravityWell` | Pozo que atrae jugadores y curva proyectiles | Agujero Negro, Gravedad | Medio-alto | Media |
| `possess` / `control` | Controla brevemente a un rival | Control Mental, Marioneta | Alto | Baja |
| `portal` | Dos puntos enlazados por los que se viaja | Portal, Agujero de Gusano | Muy alto | Baja |
| `rewind` | Vuelve a una posición, vida o estado anterior | Retroceso, Rebobinar | Alto | Baja |
| `terraform` | Cambia el terreno y la cobertura | Terremoto, Muro de Tierra | Muy alto | Baja |
| `global` | Afecta a todo el mapa tras una telegrafía | Eclipse, Tormenta | Alto | Baja |
| `transform` | Copia stats, tipos o moveset de un objetivo | Transformación, Impostor | Alto | Baja |
| `mount` / `attach` | Se adhiere a otra unidad y comparte su movimiento | Montura, Lapa | Alto | Experimental |
| `grapple` / `pull` | Gancho que ancla a una unidad o muro y arrastra al objetivo o al lanzador | Garra Gancho, Látigo Vivo | Medio-alto | Media |

La segunda tanda no son modificadores de las formas anteriores: cada una introduce un ciclo de vida que hoy no existe. Las de mejor relación coste/impacto son **`sequence`**, **`absorb`**, **`construct`**, **`fog`** y **`exchange`**; **`possess`**, **`portal`**, **`terraform`** y **`mount`** son experimentales y no deberían entrar hasta que el resto esté asentado.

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

**Qué es.** Un vínculo entre el lanzador y un objetivo que dura mientras se mantenga una condición: distancia máxima, línea de visión o casteo sostenido. Mientras existe, drena vida, ralentiza, cura o comparte daño.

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
- Interrupción por daño y armadura de casteo.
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

### 3.12. `sequence` / `combo`: fases encadenadas

**Qué es.** Una habilidad compuesta por 2–4 fases, cada una con su propio `startUp`, `active`, hitbox y animación. Entre fase y fase hay una **ventana de input**: si el jugador vuelve a pulsar, continúa; si no, la cadena termina. Algunas ramas pueden abrirse según el input o el objetivo.

**Cómo se jugaría.** El jugador lanza el primer golpe y decide si encadena el segundo antes de que cierre la ventana. La última fase suele tener más daño o control, pero deja al lanzador comprometido.

**Ejemplos.** Triple Patada, Combo de golpes, Puño Trueno encadenado.

**Qué necesita.** Un grafo de fases en el contrato, un buffer de input corto, animaciones y `hitAt` por fase, y una IA que sepa si merece la pena encadenar o retirarse. Reutiliza `HitEffect` y la resolución actual.

**Coste.** Medio. **Riesgo.** El coste real está en datos y animaciones; los bots tienden a spamear la cadena completa o a no usarla nunca.

### 3.13. `absorb` / `store`: acumular y liberar

**Qué es.** Una postura de **2 s** que absorbe daño o proyectiles entrantes y lo almacena hasta un tope. Al soltar, o al expirar, el daño acumulado se convierte en un contraataque, una curación o un escudo. No es `counter`: no devuelve el golpe inmediatamente, sino que escala con todo lo absorbido.

**Cómo se jugaría.** El jugador se expone para acumular, decide cuándo liberar y el rival puede esperar, interrumpir o forzar la liberación con control.

**Ejemplos.** Absorber, Contraembate, Muro de energía.

**Qué necesita.** Interceptar el pipeline de daño, un acumulador con tope, un payload de liberación (`HitEffect`/`SelfEffect.heal`) y un HUD que muestre lo almacenado. La IA debe saber que absorber no es gratis.

**Coste.** Medio-alto. **Riesgo.** Si absorbe demasiado se vuelve obligatorio; el tope y la duración son las palancas.

### 3.14. `construct` / `deployable`: estructuras persistentes

**Qué es.** Una entidad **estática** con vida, duración o ambas: torreta, tótem de curación, barricada, baliza. Persiste en el mundo y puede ser atacada, destruida o mejorada. No es `summon` si el diseño reserva `summon` para entidades móviles; si se prefiere, es un subtipo de invocación.

**Cómo se jugaría.** El jugador elige un punto dentro de rango y coloca la estructura. El rival tiene que rodearla, destruirla o jugar alrededor de su zona de efecto.

**Ejemplos.** Torre, Tótem, Barricada, Baliza.

**Qué necesita.** Lista de entidades no jugador, colisión, targeting, navegación de bots, barra de vida y reglas de destrucción. El VFX y el modelo pueden empezar siendo un proxy.

**Coste.** Alto. **Riesgo.** Mapa estático y frustración si no hay contrajuego claro; toda estructura debe poder romperse o rodearse.

### 3.15. `fog` / `visionField`: zonas que cortan la visión

**Qué es.** Un área persistente que **modifica la niebla**: oculta a quien está dentro, bloquea la línea de visión o crea una cortina que solo un equipo puede atravesar. No hace daño ni cambia velocidad; su efecto es informativo.

**Cómo se jugaría.** El jugador lanza la niebla sobre una zona para romper la visión enemiga, cubrir una retirada o preparar una emboscada. El rival puede entrar, rodearla o usar una habilidad de revelación.

**Ejemplos.** Niebla, Manto de Humo, Cortina de Ceniza.

**Qué necesita.** Una capa de visión independiente del terreno, actualización de la máscara de niebla, reglas de visibilidad por equipo y un HUD que explique por qué no ves. La IA necesita tratar la zona como peligro informativo.

**Coste.** Medio. **Riesgo.** Puede ser muy frustrante si dura demasiado o cubre objetivos; conviene que sea pequeña, temporal y con contrajuego de revelación.

### 3.16. `exchange` / `swap`: intercambio bidireccional

**Qué es.** Intercambia algo con un objetivo concreto: posición, porcentaje de vida, buffs, estados o escudos. No es `blink` porque el lanzador no se limita a moverse: el objetivo también cambia de estado. La versión más segura empieza por **posición y buffs**; la vida se deja para una fase posterior.

**Cómo se jugaría.** El jugador apunta a un rival, activa el intercambio y ambos aparecen en la posición del otro. Con vida, el intercambio se telegrafía mucho y tiene un coste o un límite.

**Ejemplos.** Cambiazo, Trueque, Permuta.

**Qué necesita.** La capa de selección de objetivo (`targeted`) o un apuntado asistido, validación de posición final, reglas de intercambio y una telegrafía muy clara. La IA debe valorar el intercambio por vida restante y por peligro del destino.

**Coste.** Medio-alto. **Riesgo.** El intercambio de vida es extremadamente swingy; el de posición puede romper la niebla y la cámara.

### 3.17. `gravityWell`: pozo de atracción

**Qué es.** Un punto persistente que **atrae** a los jugadores cercanos y **curva** los proyectiles que lo cruzan. Puede ralentizar o aplicar un tick de daño, pero su identidad es el control del movimiento. No es un `aoe` normal: el efecto se aplica por frame y afecta a proyectiles en vuelo.

**Cómo se jugaría.** El jugador lo coloca para cortar una ruta, agrupar rivales o desviar un proyectil. El rival puede salir con dash, romper la línea de visión o esperar a que expire.

**Ejemplos.** Agujero Negro, Gravedad, Pozo.

**Qué necesita.** Un campo de fuerza por frame, integración con `sim/projectiles.ts` para curvar trayectorias, un radio y una duración, y un mapa de peligros para los bots.

**Coste.** Medio-alto. **Riesgo.** La negación de movimiento puede ser muy frustrante; hay que limitar la fuerza y la duración.

### 3.18. `possess` / `control`: controlar a un rival

**Qué es.** Tomar el control de un rival durante un periodo breve. La versión barata es **control blando**: el rival se mueve o ataca en una dirección forzada. La versión completa le da al lanzador el control de sus habilidades. No es miedo ni provocación: cambia quién toma las decisiones.

**Cómo se jugaría.** El jugador apunta a un rival, lo controla durante 1–1,5 s y lo usa para atacar a su propio equipo o para salir de una posición. El control se rompe con daño, con una condición o con un cleanse.

**Ejemplos.** Control Mental, Marioneta, Dominio.

**Qué necesita.** Override de input, reglas de interrupción, selección de objetivo, IA para el cuerpo controlado y consideraciones de red si el juego deja de ser local. La versión blanda reutiliza movimiento forzado y no requiere cambiar el input.

**Coste.** Alto. **Riesgo.** Es la forma más fácil de generar frustración, griefing y problemas de netcode. Empezar por control blando y medir.

### 3.19. `portal`: dos puntos enlazados

**Qué es.** Crea un par de puertas enlazadas. Los jugadores y proyectiles que entran por una salen por la otra. No es `blink`: las puertas persisten en el mundo y pueden usarse varias veces, con límites.

**Cómo se jugaría.** El jugador coloca la primera puerta y luego la segunda; durante unos segundos, el equipo puede atravesarlas. El rival puede destruirlas, esperar a que expiren o usarlas en su contra.

**Ejemplos.** Portal, Agujero de Gusano, Puerta dimensional.

**Qué necesita.** Entidades emparejadas, validación de posición de salida, cooldown o usos por puerta, actualización de cámara y niebla, y una IA que entienda el atajo. Es medio sistema de navegación.

**Coste.** Muy alto. **Riesgo.** Puede romper el mapa, la niebla y la lectura de la cámara; limitar usos y duración.

### 3.20. `rewind`: volver atrás

**Qué es.** Guarda un **snapshot** de posición, vida, estados o buffs durante unos segundos y luego lo restaura. No es una curación ni un dash: deshace un estado temporal. Puede usarse para escapar, para recuperar vida o para castigar una sobreextensión.

**Cómo se jugaría.** El jugador activa el registro, juega agresivo y, al cabo de 2–3 s, vuelve al punto y estado guardados. El rival puede forzar la vuelta, matar antes del retorno o preparar el punto de llegada.

**Ejemplos.** Retroceso, Rebobinar, Eco temporal.

**Qué necesita.** Un buffer de historial por jugador, restauración determinista, interpolación visual, reglas para muerte y respawn, y compatibilidad con replays. La IA debe saber que el punto de retorno es predecible.

**Coste.** Alto. **Riesgo.** Determinismo y red; además, puede alargar peleas si la vida se restaura sin coste. Limitar a posición y estados primero.

### 3.21. `terraform`: cambiar el terreno

**Qué es.** Modifica el mapa: eleva o hunde terreno, crea o destruye cobertura, convierte una zona en pantano o hielo. No es `wall`: no coloca una barrera, cambia la navegación, la línea de visión y la velocidad del suelo.

**Cómo se jugaría.** El jugador crea una trinchera, bloquea una ruta con un montículo o convierte una zona en hielo para patinar. El rival tiene que rodear, destruir o esperar a que el terreno vuelva.

**Ejemplos.** Terremoto, Muro de Tierra, Pantano, Marea.

**Qué necesita.** Colliders dinámicos, reconstrucción de navegación, reconstrucción de la máscara de niebla, consultas de `terrainSpeed` y una IA que replantee rutas. Es el cambio más invasivo para el mapa.

**Coste.** Muy alto. **Riesgo.** Rendimiento, integridad del mapa y exploits; probablemente solo para mapas diseñados con esta mecánica en mente.

### 3.22. `global`: efecto de mapa completo

**Qué es.** Afecta a **todo el mapa** tras una telegrafía: eclipse, tormenta, terremoto global, lluvia de meteoros. No es un `aoe` porque no tiene centro ni radio limitado; el ciclo de vida es un aviso global seguido de un efecto temporal.

**Cómo se jugaría.** El jugador activa la habilidad, todo el mundo ve el aviso y durante unos segundos cambian las reglas (daño, visión, velocidad) o caen impactos en zonas marcadas. El rival puede refugiarse, interrumpir o jugar alrededor.

**Ejemplos.** Eclipse, Tormenta, Terremoto global.

**Qué necesita.** Un temporizador global, telegrafía en el HUD y en el mundo, aplicación de un `ActiveField` o de estados, y una IA que entienda cuándo cubrirse.

**Coste.** Alto. **Riesgo.** El daño inevitable es frustrante; todo efecto global debe tener una forma de evitarse o mitigarse.

### 3.23. `transform`: copiar forma

**Qué es.** Sustituye temporalmente stats, tipos, moveset o apariencia por los de un objetivo. No es un buff: cambia el estado del Pokémon y luego lo restaura. Puede copiar solo stats/tipos en la primera versión y dejar el moveset para después.

**Cómo se jugaría.** El jugador apunta a un rival, copia su forma y usa su kit durante unos segundos. El rival puede esperar a que expire, forzar la transformación antes de tiempo o castigar la ventana de recuperación.

**Ejemplos.** Transformación, Impostor, Mimetismo.

**Qué necesita.** Override temporal de stats, `abilityIds`, animaciones y HUD; restauración exacta al terminar; reglas para habilidades en cooldown. La IA debe valorar si el kit copiado le sirve.

**Coste.** Alto. **Riesgo.** Desajustes de assets, animaciones y HUD; empezar por stats y tipos reduce mucho el riesgo.

### 3.24. `mount` / `attach`: adherirse a otra unidad

**Qué es.** El lanzador se **adhiere** a un aliado o rival y comparte su movimiento, o se queda pegado a él aplicando un efecto. No es `tether`: en `tether` hay un vínculo a distancia; aquí el lanzador viaja con el objetivo.

**Cómo se jugaría.** El jugador se monta en un aliado para entrar o escapar, o se pega a un rival para castigarlo mientras se mueve. El objetivo puede sacudírselo con un dash, una pared o una habilidad de limpieza.

**Ejemplos.** Montura, Lapa, Jinete.

**Qué necesita.** Estado de adhesión, posición relativa, colisión, cámara, reglas de ruptura y una IA que entienda que está transportando o siendo transportada.

**Coste.** Alto. **Riesgo.** Interacciones raras con dash, empuje, niebla y red; es experimental y probablemente no compense para una sola habilidad.

### 3.25. `grapple` / `pull`: gancho con anclaje y recogida

**Qué es.** Un gancho que viaja, se ancla a una unidad o a un muro y arrastra al objetivo hacia el lanzador o al lanzador hacia el ancla. No es `dash` (no es un desplazamiento instantáneo del lanzador) ni `tether` (no es un vínculo persistente que drena): tiene vuelo, anclaje y recogida.

**Modos.** `mode` une `anchor` y `pull` en un discriminante cerrado:

- `{ pull: 'target', anchor: 'enemy' | 'ally' }` — arrastra a la unidad.
- `{ pull: 'self', anchor: 'enemy' | 'ally' | 'wall' | 'enemyOrWall' | 'allyOrWall' | 'any' }` — arrastra al lanzador.

Así `wall + target` no se puede escribir.

**Fases.**

1. `travel`: el gancho vuela a `speed` hasta `range`.
2. `anchor`: se fija al primer impacto válido y aplica `target`.
3. `reel`: mueve al objetivo o al lanzador a `reelSpeed` durante `maxReelTime` como máximo.
4. `release`: aplica `arrival` y suelta.
5. `retract`: rama de fallo; el gancho vuelve y usa `missCooldown` si existe.

**Reglas.**

- `interruption` es siempre `entire` con armadura; los ticks se ignoran por defecto.
- El casteo permanece vivo durante vuelo y reel para que la armadura cubra todo el ciclo.
- `pull: 'target'` persigue la posición **actual** del lanzador; si se aleja, el objetivo puede no llegar antes de `maxReelTime`.
- `pull: 'self'` ignora `active.move` durante el reel: lo mueve el sistema de grapple.
- El objetivo enganchado queda bloqueado (`grapplePinned`) hasta soltarse.
- Una barrera enemiga (`shield`) detiene el gancho durante el vuelo, consume la fracción `absorb` de su potencia y lo retrae; no se ancla a ella como si fuera un muro.
- Un muro, una muerte, un dash del objetivo o la desaparición del casteo rompen el vínculo.

**Implementado.** `shape: 'grapple'` en el contrato, `GrappleAbilityBuilder`, `ActiveGrapple`, `sim/grapple.ts`, `syncGrappleCast`, `grapplePinned` en el estado, integración en `stepPlayer` y tests en `sim/__tests__/grapple.test.ts`. La ayuda de apuntado de jugadores humanos también cubre los grapples: respeta `mode.anchor` (`enemy`, `ally`, `enemyOrWall`, `allyOrWall`, `any` o `wall`) y, cuando el ancla admite ambos equipos, prefiere a un rival. La cuerda persistente se dibuja con `spawnGrappleLink` y cambia de forma según `grappleStyle` (cordones, grosor y mezcla). Primera habilidad jugable: `latigoArrastre` de Bulbasaur, que sustituye a Hoja Afilada y arrastra al primer rival enganchado.

**Coste.** Medio-alto. **Riesgo.** El control del objetivo y la lectura del ancla; requiere telemetría del tiempo arrastrado.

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

**Implementado.** `charges` en el contrato, `charges` por slot en `MatchPlayerState`, recarga secuencial en `sim/charges.ts`, contador y progreso en el HUD, y la IA ya consulta las cargas disponibles.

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

### 4.12. Arquetipos pasivos nuevos

Las pasivas no necesitan una `shape`; su «tipo» es el contrato de disparador y efecto. Hoy `PassiveTriggerKind` solo tiene `'kill'` y `PassiveTickEffect` solo `regeneration`. Estos arquetipos no existen:

| Arquetipo | Qué hace | Ejemplos | Coste |
| --- | --- | --- | --- |
| `echo` | Repite la última habilidad usada, a potencia reducida y con retardo | Eco, Onda Residual | Medio |
| `mirror` | Copia la última habilidad que te lanzó un rival | Espejo, Reflejo | Alto |
| `accumulator` | Acumula daño recibido o curado y lo libera al llegar a un umbral | Acumulador, Represalia | Medio |
| `aura` | Efecto continuo en radio, no solo sobre uno mismo | Intimidación, Presión | Medio |
| `stacking` | Acumula stacks con golpes o bajas y los consume en otra habilidad | Danza Dragón, Combo | Medio |
| `teamLink` | Redirige daño o curación entre aliados | Vínculo Vital | Alto |
| `stance` | Modo persistente que cambia stats o la básica al conmutarlo | Forma Ataque/Defensa | Medio-alto |

**Triggers baratos.** `onHit`, `onDamageTaken`, `lowHp`, `statusApplied`, `outOfCombat`, `onAssist`, `onDeath`, `onRespawn`, `onPickup`. Con esos nueve se cubre casi todo el catálogo sin añadir formas nuevas.

**Efectos nuevos.** `applyBuff`, `damageReductionWindow`, `cleanse`, `cheatDeath`, `reflectDamage`, `speedWindow`, `reveal`, `stealth`, `auraTick`. La mayoría reutilizan estado que ya existe (`buffs`, `damageReductionTimer`, `hidden`, visión).

**Qué necesita.**

- Ampliar `PassiveTriggerKind` y el payload de `PassiveTrigger` en `src/game/core/abilities/passives.ts` con atacante, víctima, cantidad, forma de la habilidad y `StatusKind`.
- Añadir los efectos nuevos al intérprete `src/game/sim/passives.ts`.
- Campos de estado en `MatchPlayerState` para los timers y acumuladores de cada arquetipo.
- HUD con icono, duración y stacks; avisos legibles para el rival.
- Tests de trigger, resolución y determinismo.

**Coste.** Bajo-medio para los triggers; medio para `aura`, `stacking` y `accumulator`; alto para `teamLink` y `mirror`.

### 4.13. Otros ejes nuevos sin forma nueva

Además de los arquetipos pasivos, hay efectos que hoy no existen y que se pueden combinar con cualquier forma:

| Eje | Qué añade | Ejemplos | Coste |
| --- | --- | --- | --- |
| `steal` | Roba buffs, escudos o estados al objetivo | Ladrón, Robo | Medio |
| `sacrifice` | Paga vida propia como coste de la habilidad | Sacrificio, Pacto | Bajo-medio |
| `link` | Comparte daño o curación entre dos unidades | Vínculo Vital | Alto |
| `shieldBreak` | Daña o rompe escudos y barreras | Rompeescudos | Medio |

`mark` y `resource` ya están descritos en §4.5 y §4.10; `link` es la versión de efecto del `tether` de §3.3, pero aquí se aplica como modificador de una habilidad existente.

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
| `grapple` / gancho | Forma | Medio-alto | Alto | Control del objetivo y lectura del ancla | 2 |
| `chain` / rebote | Modificador | Medio | Medio | Grupos apiñados demasiado castigados | 2 |
| Haz canalizado | Modificador de `beam` | Medio | Medio | Interrupción y VFX continuo | 2 |
| Muro físico | Forma / `shield` ampliado | Medio-alto | Medio | Colisión, niebla y navegación | 2–3 |
| `blink` / intercambio | Modificador de `dash` | Medio | Medio | Cámara y niebla | 2–3 |
| Invocaciones y señuelos | Forma | Alto | Alto | Sistema de entidades nuevo | 3 |
| Contraataque y reflejo | Forma | Alto | Medio | Frustración y timing | 3 |
| Recursos y combo | Mecánica | Medio | Alto | Rebalanceo global | 3 |
| Daño porcentual / ejecución | Mecánica | Medio | Medio-alto | Guardrails de balance | 3 |
| `sequence` / combo | Forma | Medio | Alto | Input buffer, animaciones y bots | 1 |
| `absorb` / store | Forma | Medio-alto | Alto | Se vuelve obligatorio si absorbe demasiado | 1–2 |
| Pasivas por trigger | Mecánica | Bajo-medio | Muy alto | Claridad, HUD y estado por jugador | 1 |
| `construct` / deployable | Forma | Alto | Alto | Mapa estático y navegación | 2 |
| `fog` / visionField | Capa de visión | Medio | Medio-alto | Frustración y actualización de niebla | 2 |
| `exchange` / swap | Forma | Medio-alto | Alto | Intercambio de vida swingy | 2 |
| `gravityWell` | Forma | Medio-alto | Medio | Negación de movimiento | 2 |
| `echo` | Pasiva | Medio | Alto | Bucles y exploits | 2 |
| `stacking` | Pasiva | Medio | Alto | Snowball | 2 |
| `aura` | Pasiva | Medio | Alto | Rendimiento y claridad | 2 |
| `teamLink` | Pasiva | Alto | Medio | Redirección de daño | 3 |
| `possess` / control | Forma | Alto | Alto | Control, red y frustración | 3 |
| `portal` | Forma | Muy alto | Alto | Navegación, cámara y niebla | 3 |
| `rewind` | Forma | Alto | Medio | Determinismo y red | 3 |
| `terraform` | Forma | Muy alto | Alto | Rendimiento, navegación y exploits | 3 |
| `global` | Forma | Alto | Medio | Daño inevitable | 3 |
| `transform` | Forma | Alto | Medio | Assets, animaciones y HUD | 3 |
| `mount` / attach | Forma | Alto | Medio | Interacciones raras con dash, empuje y red | Experimental |

---

## 7. Orden recomendado

### Fase 1 — “más variedad sin sistemas nuevos” (1–2 semanas)

1. **Modificadores de proyectil:** `homing`, `bounce`, `split`, `lob`.
2. **Geometrías de área:** `line` y `ring`.
3. **Estados nuevos** en dos tandas: primero raíz, silencio y provocación; después miedo, confusión y derribo.
4. **Tipos efectivos temporales** con `effectiveTypes`.
5. **Cargas y recarga** para básicas y habilidades de presión.
6. **Pasivas por trigger:** `onHit`, `onDamageTaken`, `lowHp` y `statusApplied`.
7. **`sequence`** y **`absorb`** como primeras formas nuevas de la segunda tanda.

**Por qué.** Todo esto reutiliza formas existentes o añade contratos pequeños, no `switch` nuevos, y cambia mucho cómo se juega el roster actual.

### Fase 2 — “control del espacio y del equipo” (2–4 semanas)

1. **Selección de objetivo** y una forma `targeted` mínima para curas y buffs.
2. **Trampas y zonas** con `HazardZone`.
3. **Campos y pantallas** con `ActiveField` y `ActiveScreen`.
4. **Vínculo (`tether`)** y **cadena (`chain`)** como modificadores.
5. **Haz canalizado** como extensión de `beam`.
6. **`fog`** como capa de visión y **`construct`** como estructura persistente.
7. **`exchange`** limitado a posición y buffs, y **`gravityWell`**.
8. Pasivas **`echo`**, **`stacking`** y **`aura`**.

**Por qué.** Aquí empieza a haber juego de equipo, control de mapa e información sin necesidad de invocaciones móviles, portales ni terreno dinámico.

### Fase 3 — “identidad y systems grandes” (4+ semanas)

1. **Muros físicos** y colliders dinámicos.
2. **Invocaciones y señuelos.**
3. **Contraataque y reflejo.**
4. **Recursos y puntos de combo.**
5. **`possess`**, **`portal`**, **`rewind`**, **`terraform`**, **`global`**, **`transform`** y **`mount`**: cada una añade un sistema nuevo (control de otra unidad, pares de entidades, snapshots, terreno dinámico, eventos globales, override de forma o adhesión).
6. **`teamLink`** y **`mirror`** como pasivas de redirección/copia.

**Por qué.** Cada uno añade un sistema nuevo que afecta a simulación, IA, HUD, VFX y, en varios casos, red y determinismo. Conviene que el resto esté asentado antes.

---

## 8. Checklist para implementar una forma nueva

Si después de leer esto se decide crear una forma nueva, este es el orden recomendado:

> Si lo que se añade es una **pasiva**, no uses este checklist de forma: el circuito es `core/abilities/passives.ts` (trigger y efecto), `sim/passives.ts` (intérprete), `core/match/playerState.ts` (estado), HUD y tests. No hace falta tocar ejecutores ni resolución.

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
9. **Una forma nueva es un ciclo de vida, no un efecto nuevo.** `sequence`, `absorb`, `construct`, `fog` o `exchange` no se pueden reducir a un modificador sin perder su identidad. Si la idea cabe en una forma existente, no la llames forma nueva.
10. **Las pasivas se diseñan por trigger, no por excepción.** Si una pasiva necesita un `if` especial en el bucle de combate, probablemente falta un trigger o un efecto en el contrato.
11. **Controlar a otro jugador es la línea roja.** `possess` y `mount` afectan a la agencia, a la IA y a la red; solo entran con control blando, límites claros y mucha telemetría.

---

## 10. Preguntas abiertas

- ¿La primera prioridad es **variedad de combate** (estados, proyectiles, geometrías) o **juego de equipo** (selección de aliado, trampas, campos)?
- ¿La selección de objetivo debe ser libre con cursor o asistida por cono, como el apuntado actual?
- ¿Los estados duros deben acumularse o refrescar duración? La propuesta de `docs/mt-mo.md` dice que refrescan.
- ¿Los muros y trampas deben verse siempre o solo con visión? Afecta a la niebla y a la IA.
- ¿Los campos climáticos deben ser globales o por equipo? El diseño actual propone un clima global y dos terrenos.
- ¿Merece la pena una forma `summon` para una sola habilidad, o se puede resolver con un señuelo simple dentro de `self`?
- ¿Los recursos y combos entran en el mismo rework que los estados o se dejan para una fase posterior?
- ¿`possess` debe ser control total o solo movimiento/ataque forzado? La segunda opción es mucho más barata y menos frustrante.
- ¿`exchange` puede intercambiar vida o se limita a posición, buffs y estados?
- ¿`fog` debe afectar a ambos equipos o solo a los rivales? Cambia por completo su contrajuego.
- ¿`terraform` compensa el coste en navegación, niebla y rendimiento, o basta con muros y campos?
- ¿`portal` y `mount` encajan en la cámara, el mapa y la red actuales?
- ¿`rewind` es compatible con replays deterministas y con un futuro online?
- ¿`construct` es una forma propia o un subtipo de `summon`? Si es subtipo, no debería contar como forma nueva.

---

## Resumen

Si hubiera que elegir **cinco apuestas** para las próximas versiones:

1. **Selección de objetivo** (capa de input + `targeted`): habilita curas, buffs, escudos y marcas a distancia.
2. **Trampas y zonas persistentes**: control de mapa sin añadir modos nuevos.
3. **Modificadores de proyectil y geometrías de área**: mucha variedad con coste bajo.
4. **Estados nuevos**: el mayor salto de profundidad de combate.
5. **Campos y pantallas**: identidad de equipo y sinergias.

### Segunda tanda: formas con ciclo de vida propio

Si se quiere ir más allá de los modificadores, las apuestas con mejor relación coste/impacto son:

1. **`sequence`**: profundidad de ejecución sin sistemas nuevos.
2. **`absorb`**: una fantasía defensiva distinta de `counter`.
3. **`construct`**: entidad estática reutilizable para torretas, tótems y barricadas.
4. **`fog`**: explota la niebla y cambia la información, no solo el daño.
5. **`exchange`**: decisiones fuertes con posición y buffs; la vida puede esperar.

Como capa transversal, las **pasivas por trigger** (`onHit`, `onDamageTaken`, `lowHp`, `statusApplied`) son la forma más barata de añadir tipos de habilidad sin tocar las formas.

Las más caras (`possess`, `portal`, `rewind`, `terraform`, `global`, `transform`, `mount`) pueden esperar: primero conviene exprimir lo que ya existe y construir las capas que las demás propuestas comparten.
