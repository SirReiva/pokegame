# Nuevas habilidades comunes (instintos) — propuesta futura

> **Estado:** propuesta de diseño. No implementa cambios.
>
> **Alcance:** instintos comunes, es decir, la elección de un active o una passive por Pokémon que hoy ocupa el quinto slot. No es una lista de movimientos de especie; muchas de estas ideas se pueden convertir después en habilidades de kit si encajan mejor ahí.
>
> El set actual —**Protección, Impulso, Regeneración y Frenesí**— sigue cerrado hasta validarlo. Este documento es el backlog para cuando toque ampliarlo, no una invitación a meterlo todo ahora.

---

## 1. Reglas para añadir instintos

Antes de la lista, las restricciones que debería cumplir cualquier candidato:

1. **Una elección por Pokémon.** Un instinto nuevo no se suma al kit: compite con los cuatro actuales por el mismo hueco. Si no es una alternativa real, no vale la pena.
2. **Contrajuego legible.** Todo instinto debe tener una respuesta clara: esperar, romper la condición, forzar el gasto o castigarlo con daño. Si no se puede explicar en una frase, no está listo.
3. **No duplicar el kit.** El instinto cubre una carencia universal (sustain, defensa, movilidad, información), no sustituye la identidad de un Pokémon.
4. **Los bots tienen que entenderlo.** Una opción que la IA no sabe valorar solo existe en partidas humanas.
5. **Determinismo y niebla.** Nada de aleatoriedad no sembrada ni información filtrada por el HUD. Lo que revele u oculte un instinto debe pasar por el sistema de visión.
6. **Pocas opciones, bien diferenciadas.** Pasar de 4 a 10 instintos diluye el pick rate y hace ilegible el lobby. Mejor añadir 2–3 por fase y medir.

### 1.1. Qué significa «activa» y «pasiva» aquí

- **Activa:** ocupa la tecla `I` / botón `X`, tiene cooldown y comparte el bloqueo de casteo de una habilidad no melee.
- **Pasiva:** no ocupa tecla; se dispara por una condición (recibir daño, bajar de vida, matar, estar fuera de combate, etc.) o por un tick continuo.

---

## 2. Habilidades activas propuestas

| Id | Fantasía | Efecto en una frase | CD | Coste | Prioridad |
| --- | --- | --- | ---: | --- | --- |
| `purga` | Limpiar el control | Elimina estados y ralentizaciones y devuelve movilidad | 14 s | Bajo | Alta |
| `ojo_halcon` | Información | Revela rivales cercanos a través de muros durante 2,5 s | 20 s | Medio | Alta |
| `grito_guerra` | Peeling | Empuja y ralentiza a los rivales alrededor | 11 s | Bajo-medio | Alta |
| `sombra` | Desenganche | Oculta al Pokémon durante 2,5 s; se rompe al atacar | 20 s | Medio | Media |
| `ancla` | Anti-control | Durante 2 s no te desplazan ni te ralentizan | 16 s | Medio | Media |
| `convalecencia` | Sustain activo | Canaliza 1,2 s para curar un 22 % de la vida máxima | 28 s | Bajo-medio | Media |
| `contraataque` | Timing | Parada breve que devuelve un golpe cuerpo a cuerpo o un proyectil | 14 s | Alto | Baja |

### 2.1. Purga

**Efecto:** elimina todos los estados negativos activos (`poisoned`, `burned`, `seeded`, `frozen`, `asleep`, `paralyzed`), la ralentización dominante y las penalizaciones de parálisis acumuladas en los enfriamientos. Durante **1 s** después de usarla, los nuevos estados y ralentizaciones duran un 50 % menos.

- **CD:** 14 s.
- **Casteo:** 0,2 s, se puede mover.
- **No cura daño**, solo limpia el control y los DoT.
- **No elimina** empujes ni stun de un golpe ya conectado.

**Por qué encaja.** El juego ya tiene seis estados y el documento de tipos nuevos propone más (raíz, silencio, provocación, miedo, confusión). Sin una respuesta universal, los kits de control se vuelven obligatorios. Purga es esa respuesta, pero con un coste claro: si el rival no aplica estados, el botón no hace nada.

**Contrajuego.** Baitearla con un estado barato y volver a aplicar después de la ventana de 1 s; presionar con daño directo, que no limpia; forzar su uso antes de un combo de control.

**Implementación.** `SelfEffect.cleanse` ya existe. Falta:

- limpiar también `slowMultiplier` y `cooldownPenalties`;
- una ventana `purityTimer` para reducir la duración de estados nuevos;
- HUD con el estado «Purga lista / en CD» y un VFX breve.

**Nota de diseño.** La versión antigua de Purga se descartó porque «solo servía contra slows». Con la ampliación de estados prevista, cambia el cálculo: pasa de niche a respuesta necesaria. Si los estados nuevos no llegan, no merece la pena.

### 2.2. Ojo de Halcón

**Efecto:** durante **2,5 s**, revela a todos los rivales vivos en un radio de **14 u**, aunque estén detrás de muros, en hierba alta o fuera de la vista del equipo. Los revelados se ven con un contorno tenue y su dirección actual.

- **CD:** 20 s.
- **Uso:** instantáneo, se puede mover.
- **Solo para el jugador** en la primera versión. Compartirlo con el equipo multiplica la coordinación y complica el HUD.
- **No revela trampas ni proyectiles**, solo Pokémon.
- **Counter a Sombra:** si Sombra está en el radio, la revela.

**Por qué encaja.** La niebla, la línea de visión y la ocultación ya son sistemas centrales. Un instinto de información pura no añade daño y permite jugar alrededor del mapa y de los flancos. También da a los bots una herramienta para iniciar o evitar emboscadas.

**Contrajuego.** No aporta nada en combate directo; el rival puede baitearlo y rotar cuando expire; tiene un CD largo. En mapas abiertos vale menos.

**Implementación.**

- Un `revealTimer` por jugador y una consulta en `refreshCombatVisibility` o en la capa de render que fuerce `visibleByTeam` para el observador.
- El contorno debe respetar la niebla del resto del equipo: si no se comparte, solo lo ve el lanzador.
- La IA debe usarlo antes de entrar a una zona sin visión, no en mitad de un intercambio.

### 2.3. Grito de Guerra

**Efecto:** pulso circular de **4 u** centrado en el lanzador. Los rivales afectados reciben **−30 % de velocidad durante 1,5 s** y son empujados **1,5 u** hacia fuera. No hace daño.

- **CD:** 11 s.
- **Casteo:** 0,2 s, se puede mover.
- **No afecta a estructuras ni a aliados.**
- **No interrumpe casteos** por sí solo: el empuje sí puede sacar a alguien de rango.

**Por qué encaja.** Es la respuesta universal al dive y a los melee que se pegan. Protección aguanta el burst; Grito crea espacio. Compite con Impulso en el mismo espacio de «movilidad/defensa», pero con una fantasía distinta: no entras, expulsas.

**Contrajuego.** Los ataques a distancia ignoran el pulso; un dash fuera del radio evita el empuje; Purga limpia la ralentización; los muros y separadores limitan el empuje. Si se usa para huir, el CD de 11 s deja una ventana clara.

**Implementación.** Se puede resolver como un `aoe` centrado en el lanzador con `power: 0`, `status: frozen` y `knockback`, sin crear una forma nueva. Hay que comprobar que la resolución de `aoe` aplique estados y empuje aunque no haya daño.

### 2.4. Sombra

**Efecto:** durante **2,5 s**, el Pokémon desaparece para los rivales y para la niebla enemiga. Puede moverse. Se rompe inmediatamente si:

- ataca o usa cualquier habilidad;
- recibe daño (incluido un tick de DoT);
- recoge un objeto;
- usa un dash de kit.

- **CD:** 20 s.
- **No otorga invulnerabilidad:** un área o un proyectil predictivo sigue pudiendo golpear.
- **El propio jugador sí debe verse**, aunque sea translúcido. Hoy `hidden` oculta también en la vista propia porque está pensado para Excavar; Sombra necesita una excepción de render o un campo separado.

**Por qué encaja.** El juego ya premia romper la visión con Regeneración. Sombra lleva esa fantasía al botón: no cura, pero permite reposicionar, escapar de una mala pelea o preparar una entrada. Compite directamente con Regeneración por el hueco pasivo/activo de «desaparecer», y esa competencia es sana.

**Contrajuego.** AoE, ataques en abanico, Ojo de Halcón, pasillos estrechos y persecución. Si el jugador ataca para aprovechar la posición, pierde la Sombra y gasta el CD. No sirve para hacer daño gratis desde el anonimato.

**Implementación.**

- Reutilizar `hidden` con un `stealthTimer` y un flag `stealthSelfVisible` para el render.
- Cortar la Sombra desde los mismos puntos que ya cortan la Regeneración (`breakRegen` es un buen precedente, pero conviene un helper independiente).
- Los bots deben entender que un rival oculto no es un objetivo válido y que el área es la respuesta.

### 2.5. Ancla

**Efecto:** durante **2 s**, el Pokémon no puede ser empujado ni ralentizado. Los estados duros que entren en ese periodo (sueño, congelación, parálisis) duran un **50 % menos**. No reduce daño.

- **CD:** 16 s.
- **Casteo:** instantáneo, se puede mover.
- **No limpia** estados ya activos; para eso está Purga.
- **No impide** stun de un golpe ni hitstun.

**Por qué encaja.** Protección cubre el daño; Ancla cubre el control. Son defensas distintas y legibles. Con la ampliación de estados prevista, un instinto anti-CC universal evita que los kits de control dominen sin obligar a llevar Purga.

**Contrajuego.** El daño directo sigue funcionando; el burst atraviesa Ancla; usarla antes de tiempo deja el CD gastado. Es una habilidad de reacción, así que castiga el mal timing.

**Implementación.** Flags `knockbackImmuneTimer` y `slowImmuneTimer` (o uno solo) consultados en `sim/knockback.ts` y en la aplicación de estados. La reducción de duración de estados duros debe aplicarse en `sim/status.ts` antes de crear el `ActiveStatus`.

### 2.6. Convalecencia

**Efecto:** canaliza **1,2 s** y cura un **22 % de la vida máxima**. Se interrumpe si recibe daño o control duro; en ese caso no cura y el CD se va a la mitad (14 s). El lanzador se mueve un 35 % más lento mientras canaliza.

- **CD:** 28 s si completa; 14 s si se interrumpe.
- **No se puede usar** por debajo de 0 PV, ni mientras estás en hitstun o dash.
- **La curación se aplica al final**, no al empezar.

**Por qué encaja.** La antigua «Recuperación» se descartó porque era un botón que curaba poco y no se notaba. Convalecencia es distinta: cura más, pero exige compromiso y se puede interrumpir. Compite con Regeneración: una cura sin moverse, la otra exige esconderse. Sigue siendo un botón de sustain, así que hay que vigilar que no se vuelva obligatorio.

**Contrajuego.** Presión sostenida, DoT, control duro, burst durante la canalización. El rival que interrumpe no solo evita la cura, sino que además deja el CD a la mitad.

**Implementación.** `SelfEffect.heal` ya existe; el casteo con `interruption` también. Falta aplicar la curación al final del `active`, no al resolver el impacto, y devolver el CD reducido si se interrumpe.

### 2.7. Contraataque

**Efecto:** durante **0,6 s**, el lanzador adopta una postura de parada. Si le impacta un ataque cuerpo a cuerpo o un proyectil:

- anula ese golpe;
- devuelve un **60 %** de la potencia base al atacante;
- aplica **0,4 s de stun** al atacante;
- el CD pasa a 14 s.

Si no le impacta nada, no hay contraataque y el CD se va completo.

- **No para** áreas, DoT, empujes ni estados aplicados sin golpe.
- **No se puede usar** en hitstun ni durante otra habilidad.
- **VFX muy visible:** el rival debe saber que existe una ventana de parada.

**Por qué encaja.** Añade una habilidad de timing y lectura, no de potencia. Es la opción más «skill expression» de la lista. Pero también la más cara y la más fácil de odiar si no se telegrafía bien.

**Contrajuego.** Baitear la parada con un ataque barato, usar áreas o DoT, esperar a que expire, atacar desde fuera del rango de parada. Los bots solo deberían usarla contra ataques predecibles.

**Implementación.** Es la propuesta más cara: hay que interceptar el pipeline de daño antes de aplicar el golpe, distinguir melee/proyectil de área/DoT y devolver daño con crédito al lanzador. Dejarla para una fase posterior, cuando el resto esté asentado.

---

## 3. Habilidades pasivas propuestas

| Id | Fantasía | Condición | Efecto | Coste | Prioridad |
| --- | --- | --- | --- | --- | --- |
| `ultimo_aliento` | Aguantar | Bajar del 30 % de vida | 25 % de reducción de daño durante 2,5 s | Bajo | Alta |
| `represalia` | Devolver el intercambio | Recibir un 20 % de vida en 1,5 s | +15 % de daño y +10 % de velocidad durante 3 s | Medio | Alta |
| `aceleracion` | Reposicionar | 2,5 s sin atacar ni recibir daño | +12 % de velocidad hasta la siguiente acción | Bajo | Alta |
| `furia` | Pelear al límite | Vida baja | Hasta +12 % de daño según la vida que falte | Bajo | Media |
| `remate` | Cerrar bajas | Rival por debajo del 40 % | +12 % de daño contra objetivos heridos | Bajo | Media |
| `coraza` | Castigar melee | Recibir un golpe cuerpo a cuerpo | Devuelve 8 PV de daño fijo y ralentiza un 15 % | Medio | Media |
| `segundo_aire` | Una última oportunidad | Golpe letal | Sobrevive con 1 PV y 0,8 s de invulnerabilidad | Medio | Media |
| `mudar` | Adaptarse | Recibir un estado | Duración −40 % y +10 % de velocidad durante 2 s | Medio | Baja |
| `alerta` | Instinto | Rival no visto a menos de 8 u | Ping de aviso y +10 % de velocidad durante 1 s | Medio | Baja |
| `recolector` | Aprovechar el mapa | Objetos cercanos | Atrae objetos en 5 u y mejora un 15 % su efecto | Bajo | Baja |

### 3.1. Último Aliento

**Condición:** la primera vez que la vida baja del **30 %** en cada vida (o con un CD interno de 25 s, a decidir).

**Efecto:** **25 % de reducción de daño durante 2,5 s**. No cura, no limpia estados y no impide el control.

**Por qué encaja.** Es la pasiva de supervivencia más legible: el jugador ve que está a punto de morir y recibe una ventana para salir o girar el intercambio. No regala vida, así que no alarga las peleas indefinidamente.

**Contrajuego.** El burst que atraviesa el 30 % sigue matando; los DoT y las áreas mantienen la presión; si el jugador se retira, deja de generar presión. El CD interno evita que se active dos veces en el mismo intercambio.

**Implementación.** Nuevo trigger `lowHp` y un efecto `damageReductionWindow`. Hay que respetar el tope global del 65 % cuando coincida con Protección. La reducción debe aplicar a todo el daño recibido salvo autodaño, igual que Protección.

### 3.2. Represalia

**Condición:** recibir **20 % de la vida máxima en 1,5 s** (acumulado, no un solo golpe). CD interno de 12 s.

**Efecto:** durante **3 s**, +15 % de daño y +10 % de velocidad. Un VFX breve indica que está activa.

**Por qué encaja.** Premia a quien no se retira al primer golpe, pero sin dar sustain gratis. El jugador que recibe burst puede contestar, y el rival puede desengancharse para que el buff expire.

**Contrajuego.** Esperar los 3 s, usar escudos, baitear el buff y kite. Como no cura, el jugador sigue en riesgo real.

**Implementación.** Nuevo trigger `damageTaken` con acumulador de daño recibido y ventana temporal, más un efecto `applyBuff` que use los `buffs` existentes (`attack`/`spAttack` y `speed`). El buff debe mostrarse en el HUD para que el rival también lo lea.

### 3.3. Aceleración

**Condición:** **2,5 s** sin atacar ni recibir daño.

**Efecto:** **+12 % de velocidad** hasta que el jugador ataque, reciba daño o use una habilidad ofensiva.

**Por qué encaja.** Es una pasiva de reposicionamiento y rotación, no de combate. Compite con Regeneración por el mismo espacio de «desengancharse», pero una cura y la otra mueve. En mapas grandes se nota; en peleas constantes no hace nada.

**Contrajuego.** Mantener la presión y el poke a distancia; cualquier daño corta el buff. No ayuda a escapar si el rival sigue pegando.

**Implementación.** Un `outOfCombatTimer` por jugador, alimentado por los mismos eventos que ya cortan la Regeneración (daño, ataque, habilidad). Aplicar el multiplicador en el cálculo de velocidad normal, no en los dashes.

### 3.4. Furia

**Condición:** pasiva permanente, escala con la vida que falta.

**Efecto:** +1 % de daño por cada **8 %** de vida perdida, con un tope de **+12 %**. A vida completa no hace nada; al 30 % de vida ronda +8–9 %.

**Por qué encaja.** Es la pasiva de «pelear al límite»: cuanto peor está el jugador, más peligroso es, pero también más fácil de matar. Se lee bien y no requiere botones.

**Contrajuego.** Burst y control: si el jugador está bajo, se le remata antes de que aproveche el buff. Los escudos y las curaciones bajan el valor de la pasiva.

**Implementación.** Multiplicador en `computeDamage` basado en `hp / maxHp`. Cuidado con el orden de multiplicadores y con el daño de habilidades de estado.

### 3.5. Remate

**Condición:** el objetivo está por debajo del **40 %** de vida.

**Efecto:** +12 % de daño contra ese objetivo (+20 % si está por debajo del 20 %).

**Por qué encaja.** Da una pasiva de cierre a los Pokémon de burst. Es distinta de Furia: una mira la vida propia, la otra la del rival.

**Contrajuego.** Curarse o escudarse antes de bajar del umbral; kite; forzar al rival a gastar la pasiva en un objetivo que no muere.

**Riesgo.** Es la propuesta más cercana a la «Marca» que se descartó por volverse obligatoria para los DPS. Si se implementa, debe ser modesta y solo contra objetivos ya heridos. Medir pick rate antes de subir números.

**Implementación.** Modificador en `computeDamage` leyendo la vida del objetivo. No toca el contrato de formas.

### 3.6. Coraza

**Condición:** recibir un golpe **cuerpo a cuerpo**. CD interno de 0,8 s.

**Efecto:** el atacante recibe **8 PV de daño fijo** (no escala con defensas) y queda ralentizado un **15 % durante 1 s**.

**Por qué encaja.** Es una pasiva anti-melee que no afecta a los ataques a distancia. Da a los Pokémon de rango una forma de castigar el dive sin añadir un botón.

**Contrajuego.** Los ataques a distancia y las áreas no la activan; los escudos absorben el daño fijo; el atacante puede golpear y salir. No debe reflejar el daño de habilidades de área ni de DoT.

**Implementación.** Trigger `damageTaken` con contexto del atacante y de la forma (`melee`). Aplicar daño fijo y `frozen` con 1 s de duración. Hay que evitar bucles de reflejo entre dos Corazas.

### 3.7. Segundo Aire

**Condición:** recibir un golpe que dejaría al jugador a 0 PV. Una vez por vida.

**Efecto:** el jugador se queda a **1 PV**, recibe **0,8 s de invulnerabilidad** y **+20 % de velocidad durante 1 s**. Un VFX muy visible avisa de que se ha gastado.

**Por qué encaja.** Es la pasiva más emocionante de la lista: convierte una muerte segura en una última oportunidad. También es la más peligrosa para el balance, porque puede alargar peleas y premiar malos intercambios.

**Contrajuego.** Saber que existe y rematar con DoT/área después; el invulnerable no cura, así que un segundo golpe basta. El CD es la propia vida: al morir se resetea.

**Implementación.** Hook en el pipeline de daño letal (`sim/damage.ts` o `sim/knockout.ts`) con un flag `cheatDeathUsed` por vida. Debe ignorar autodaño y ejecuciones de guion. No debe activarse si el golpe es de un DoT que ya está en curso y el jugador está fuera de combate.

### 3.8. Mudar

**Condición:** recibir un estado negativo. CD interno de 8 s.

**Efecto:** la duración del estado se reduce un **40 %** y el jugador gana **+10 % de velocidad durante 2 s**.

**Por qué encaja.** Es una pasiva de adaptación que gana valor a medida que se añaden estados. Hoy, con seis estados, es situacional; con raíz, silencio y provocación, se vuelve una elección real.

**Contrajuego.** El daño directo no la activa; el control repetido sigue funcionando, solo que dura menos. El CD interno evita que ignore todos los estados.

**Implementación.** Trigger `statusApplied` con el `kind` del estado. Aplicar la reducción antes de crear el `ActiveStatus` y el buff de velocidad después.

### 3.9. Alerta

**Condición:** un rival que el jugador no ve entra a menos de **8 u**. CD interno de 10 s.

**Efecto:** un ping direccional en el HUD y **+10 % de velocidad durante 1 s**.

**Por qué encaja.** Refuerza la niebla y la lectura del mapa sin dar información perfecta. Es útil contra emboscadas y para los jugadores que van solos.

**Contrajuego.** Los ataques a distancia no necesitan acercarse; el rival puede baitear el ping y rotar. No revela la posición exacta, solo la dirección.

**Implementación.** Reutiliza `enemiesSeeing` y la distancia; necesita un HUD de aviso y un timer. Cuidado con no filtrar información que el equipo no debería tener.

### 3.10. Recolector

**Condición:** objetos recogibles a menos de **5 u**.

**Efecto:** los atrae lentamente hacia el jugador y aumenta un **15 %** su efecto de curación o buff.

**Por qué encaja.** Aprovecha el sistema de objetos existente y da una pasiva económica sin tocar el combate. Es de prioridad baja porque depende de que haya objetos en el mapa.

**Contrajuego.** Negar los objetos, empujar al jugador lejos de ellos, presionar cuando va a recoger.

**Implementación.** `updatePickupKnowledge` y el sistema de pickups ya existen; falta el imán y el multiplicador de efecto. No debe atraer objetos del equipo rival si el diseño decide que son neutrales.

---

## 4. Sinergias, counters y conflictos

| Instinto | Le va bien con | Le cuesta contra |
| --- | --- | --- |
| Purga | Kits con mucho DoT; equipos de control | Daño directo y burst |
| Ojo de Halcón | Iniciadores y emboscadas | Mapas abiertos; no aporta en pelea |
| Grito de Guerra | Compañeros de rango; anti-dive | Rivales a distancia; Purga |
| Sombra | Regeneración (misma fantasía, no mismo slot); iniciadores | AoE, Ojo de Halcón, pasillos |
| Ancla | Tanques y Pokémon de primera línea | Burst puro; Purga no ayuda si ya estás controlado |
| Convalecencia | Pokémon con mucho HP y poca movilidad | DoT, burst, control |
| Contraataque | Jugadores de timing; anti-burst | Áreas, DoT, bait |
| Último Aliento | Tanques y bruisers | Burst que atraviesa el umbral |
| Represalia | Bruisers que intercambian | Kite y escudos |
| Aceleración | Rotaciones y mapas grandes | Presión constante |
| Furia | Bruisers y ejecutores | Burst y control |
| Remate | Asesinos y burst | Curaciones y escudos |
| Coraza | Rangos y anti-melee | Melee con escudos; ataques a distancia |
| Segundo Aire | Cualquier Pokémon, sobre todo frágiles | DoT y segundo golpe |
| Mudar | Contra equipos de control | Daño directo |
| Alerta | Jugadores solitarios y flancos | Poke a distancia |
| Recolector | Mapas con objetos | Mapas sin pickups |

**Conflictos a vigilar:**

- **Protección + Último Aliento** pueden acercarse al tope del 65 %. Hay que aplicar el tope global, no sumar sin límite.
- **Sombra + Regeneración** no pueden coexistir (mismo slot), pero su combo sería demasiado seguro; si se añaden ambas, medir el «tiempo oculto por partida».
- **Purga + Ancla** cubren demasiado control si se pudieran llevar juntas; como solo se elige una, el problema se reduce, pero hay que probar el matchup contra kits de control.
- **Furia + Remate** en el mismo Pokémon no se pueden llevar juntas por el slot, pero ambas empujan el daño hacia arriba; si el roster se llena de pasivas ofensivas, el TTK baja.

---

## 5. Matriz de coste, impacto y fase

| Propuesta | Tipo | Coste | Impacto | Riesgo principal | Fase sugerida |
| --- | --- | --- | --- | --- | --- |
| Purga | Activa | Bajo | Alto si llegan estados nuevos | Inútil sin estados; counter duro | 1 |
| Último Aliento | Pasiva | Bajo | Alto | Burst que lo ignora | 1 |
| Aceleración | Pasiva | Bajo | Medio | Poco visible en peleas constantes | 1 |
| Ojo de Halcón | Activa | Medio | Alto | HUD y bots | 1–2 |
| Grito de Guerra | Activa | Bajo-medio | Medio-alto | Frustración si el empuje es muy fuerte | 2 |
| Represalia | Pasiva | Medio | Medio-alto | Buff que se desaprovecha | 2 |
| Sombra | Activa | Medio | Alto | Frustración y render propio | 2 |
| Furia | Pasiva | Bajo | Medio | TTK bajo | 2 |
| Remate | Pasiva | Bajo | Medio | Se vuelve obligatoria para DPS | 2 |
| Coraza | Pasiva | Medio | Medio | Bucles de reflejo | 2 |
| Ancla | Activa | Medio | Medio | Niche hasta que haya más control | 3 |
| Convalecencia | Activa | Bajo-medio | Medio | Sustain activo obligatorio | 3 |
| Segundo Aire | Pasiva | Medio | Alto | Alarga peleas y snowball | 3 |
| Mudar | Pasiva | Medio | Bajo-medio | Niche con solo seis estados | 3 |
| Alerta | Pasiva | Medio | Bajo | Ruido en el HUD | 3 |
| Recolector | Pasiva | Bajo | Bajo | Depende de objetos | 3 |
| Contraataque | Activa | Alto | Medio | Timing, frustración y bots | 3+ |

### 5.1. Orden recomendado

**Fase 0 — validar lo que hay.** No añadir nada hasta medir los cuatro instintos actuales: pick rate, win rate, PV curados, tiempo oculto y bajas por partida.

**Fase 1 — respuestas universales (baratas).**

1. **Purga**, si y solo si se amplían los estados.
2. **Último Aliento**, para dar una ventana de supervivencia legible.
3. **Aceleración**, para premiar la rotación sin añadir daño.

**Fase 2 — identidad y control del espacio.**

1. **Ojo de Halcón** y **Grito de Guerra**.
2. **Sombra**, con mucha telemetría de tiempo oculto.
3. **Represalia**, **Furia**, **Remate** y **Coraza** como alternativas ofensivas/defensivas.

**Fase 3 — sistemas caros.**

1. **Ancla**, **Convalecencia**, **Segundo Aire** y **Mudar**.
2. **Contraataque**, solo cuando exista una capa de eventos de golpe estable.
3. **Alerta** y **Recolector**, si sus sistemas base (visión/HUD y objetos) están pulidos.

---

## 6. Cambios de motor necesarios

### 6.1. Triggers nuevos

Hoy `PassiveTriggerKind` solo tiene `'kill'`. Para esta lista hacen falta:

| Trigger | Cuándo se dispara | Lo usan |
| --- | --- | --- |
| `damageTaken` | Al recibir daño de un rival | Represalia, Coraza |
| `lowHp` | Al cruzar un umbral de vida | Último Aliento |
| `statusApplied` | Al aplicarse un estado negativo | Mudar |
| `lethal` | Antes de confirmar una muerte | Segundo Aire |
| `outOfCombat` | Tras N segundos sin acción | Aceleración (o un tick propio) |

El payload debe incluir, como mínimo: atacante, víctima, cantidad, forma de la habilidad (`melee`, `aoe`, `projectile`…), tipo de daño y `StatusKind` si aplica. Sin ese contexto, Coraza y Mudar no se pueden implementar bien.

### 6.2. Efectos nuevos

| Efecto | Qué hace | Reutiliza |
| --- | --- | --- |
| `applyBuff` | Aplica un `BuffSpec` temporal | `buffs` |
| `damageReductionWindow` | Reduce daño durante X s | `damageReductionTimer` / Protección |
| `cleanse` | Limpia estados y slows | `SelfEffect.cleanse` |
| `cheatDeath` | Deja a 1 PV y da i-frames | Pipeline de daño letal |
| `reflectDamage` | Devuelve daño fijo al atacante | Pipeline de daño |
| `speedWindow` | Aplica velocidad extra temporal | `buffs` / `maxSpeed` |
| `reveal` | Fuerza visibilidad temporal | Visión y niebla |
| `stealth` | Oculta al jugador temporalmente | `hidden` + render |

### 6.3. Estado nuevo por jugador

Campos previsibles en `MatchPlayerState`:

- `lastStandTimer` y `lastStandCooldown`;
- `damageTakenWindow` (acumulador y timestamp);
- `cheatDeathUsed`;
- `outOfCombatTimer`;
- `stealthTimer` y `stealthSelfVisible`;
- `purityTimer`;
- `anchorTimer`;
- `parryTimer`;
- `revealTimer`.

No todos a la vez: cada fase añade los suyos y sus tests.

### 6.4. HUD, bots y pruebas

- **HUD:** icono pasivo con timer o cuenta atrás; VFX legible para el rival en Sombra, Último Aliento, Segundo Aire y Contraataque. Nada de información privada que el rival no pueda deducir.
- **Bots:** valorar Purga contra estados, Ojo de Halcón antes de entrar, Grito cuando un melee se acerca, Sombra para huir o flanquear, Ancla contra control. Si no se puede enseñar en una o dos reglas, la propuesta no está lista.
- **Pruebas:** al menos un test de trigger, uno de resolución y uno de regresión por instinto. Añadir tests de determinismo para los timers.
- **Balance:** simulación con `docs/balance-simulacion.md` y telemetría de pick rate/win rate. Los instintos pasivos necesitan métricas propias: daño evitado, daño reflejado, tiempo con buff, veces que salvan una muerte.

---

## 7. Qué no proponer todavía

| Idea | Por qué no ahora |
| --- | --- |
| Curación activa sin interrupción | Es la antigua Recuperación; se notaba poco y convertía el sustain en un botón. Convalecencia solo funciona porque es interrumpible. |
| Marca / detonación | Se descartó por volverse obligatoria para los DPS. Remate es una versión mucho más suave y condicionada. |
| Trampas | Dependen del mapa y de un sistema de `HazardZone`; mejor como habilidad de kit o fase posterior. |
| Humo / pantalla de visión | Muy situacional y difícil de coordinar sin voz. Sombra personal cubre la fantasía de forma más limpia. |
| Provocación / taunt | Necesita IA específica y puede ser frustrante en un juego sin tanque fijo. |
| Invocaciones / señuelos | Sistema de entidades nuevo; caro para un solo instinto. |
| Muros físicos | Toca colisión, navegación y niebla. Mejor ampliar `shield` en el kit antes que meterlo como instinto universal. |
| Recursos / puntos de combo | Rebalancea todo el roster; no es una habilidad, es un sistema. |
| Robo de vida alto | Sustain automático que compite con Regeneración y castiga poco el mal intercambio. |
| Inmunidad total a control | Ancla ya cubre el caso con una versión limitada; la inmunidad total no tiene contrajuego. |
| Selección de aliado a distancia | Requiere la capa de `targeted`; no tiene sentido para un instinto universal antes de que exista esa infraestructura. |

---

## 8. Plan de iteración

1. **Medir los cuatro actuales.** Sin datos, cualquier instinto nuevo es una corazonada.
2. **Elegir una fantasía por fase.** No meter dos pasivas ofensivas seguidas ni dos defensivas seguidas.
3. **Prototipar con números conservadores.** Es más fácil subir un valor que quitar una mecánica que frustra.
4. **Probar con bots antes que con humanos.** Si la IA no lo usa o lo usa mal, el instinto necesita rediseño.
5. **Medir el efecto en el TTK.** Furia, Remate y Represalia empujan el daño hacia arriba; si el TTK baja demasiado, recortar antes de añadir otra.
6. **Vigilar el tiempo oculto.** Sombra y Regeneración compiten por la misma fantasía; si el juego se llena de gente desapareciendo, el mapa o los valores están mal.
7. **No añadir más de 6–8 instintos en total** sin revisar la legibilidad del roster y del lobby.

---

## 9. Preguntas abiertas

- ¿La prioridad es **variedad de combate** (Purga, Furia, Remate) o **juego de equipo** (Ojo de Halcón, Grito de Guerra)?
- ¿Los instintos nuevos deben ser **universales** o aceptamos pasivas por especie usando `passiveIds`?
- ¿Sombra debe ocultar también a los aliados o solo a los rivales? Hoy `hidden` oculta en todas las vistas.
- ¿Ojo de Halcón comparte la revelación con el equipo o es información privada?
- ¿Segundo Aire se resetea al morir o tiene un CD de partida? La primera opción es más legible; la segunda controla mejor el snowball.
- ¿Purga debe limpiar también los empujes o solo estados y slows?
- ¿Cuántos instintos puede mostrar el roster antes de que el lobby se vuelva una lista larga?

---

## 10. Resumen

Si hubiera que elegir **cuatro apuestas** para las próximas versiones, serían:

1. **Purga** — la respuesta universal a los estados, barata y fácil de leer, pero solo tiene sentido si llegan más estados.
2. **Último Aliento** — una pasiva de supervivencia que no regala vida y cambia la lectura del intercambio.
3. **Ojo de Halcón** — información pura que aprovecha la niebla y da profundidad sin añadir daño.
4. **Grito de Guerra** — peeling universal para que los melee no dominen por defecto.

Las más caras —**Contraataque**, **Segundo Aire**, **Sombra**— pueden esperar. Y las que se descartaron antes (**Marca**, **Trampa**, **Humo**, **Recuperación activa**) no deberían volver sin un rediseño que resuelva exactamente el motivo por el que se cayeron.
