# Futuras features para NewPoke

Lista de propuestas para ampliar la demo, ordenada por coste e impacto. Parte del estado actual del proyecto (deathmatch por equipos y Rey de la colina, 34 especies en el roster y 32 movesets, dos objetos, editor de mapas, clima, bots y director IA) y aprovecha las piezas que ya existen.

> Los modos, objetos, MT/MO, mejoras de bots y rendimiento ya tienen documentos propios (`docs/modos-de-juego.md`, `docs/items.md`, `docs/mt-mo.md`, `docs/mejoras-bots.md`, `docs/rendimiento-propuestas.md`). Esta lista prioriza lo que no está cubierto allí o lo que conviene rescatar primero.

## 1. Rápidas y de alto impacto (1–3 días cada una)

| Feature | Por qué encaja |
| --- | --- |
| **Contrarreloj** | El motor ya tiene `timeLimitSeconds` y el registro de modos; es casi solo una tarjeta nueva en el lobby. |
| **Duelo por vidas (stocks)** | Convierte cada muerte en importante y da el formato competitivo 1v1/2v2 que falta. Necesita `stocks` por jugador. |
| **Recompensa / bounty** | Ya existe `killStreak`; solo hay que darle valor en puntos y marcar al líder. |
| **Mutadores de lobby** | Cristal (1 PV), doble vida, cooldowns ×0,5, espejo, sin instinto, solo básicas, clima extremo. Casi todos son configuración pura. |
| **Completar a Eevee y Entei** | Cierran el roster y quitan el filtro del carrusel; el builder de habilidades ya está hecho. |
| **Objetos fase 1** | Baya Aranja, Baya Zidra y Poción Máxima entran solo con `items.ts` y una variante del GLB. |
| **Presets de partida + revancha** | Guardar mapa/modo/ajustes y repetir con los mismos equipos ahorra mucho roce entre partidas. |
| **Entrenamiento con dummies** | Reutiliza el mapa y el estado de jugador; permite probar cada Pokémon con cooldowns rápidos e hitboxes visibles. |
| **Accesibilidad básica** | Remapeo de teclas, escala del HUD, paleta daltónica, reducir sacudidas y flashes. Es barato y amplía público. |

## 2. Profundidad de juego (1–3 semanas)

| Feature | Por qué encaja |
| --- | --- |
| **Draft/ban de equipos** | Fase de picks y bans en el lobby usando el roster actual. Añade estrategia antes de jugar y reutiliza la selección simultánea. |
| **Equipo de 3 con cambio al morir** | En vez de un Pokémon fijo, cada jugador lleva tres y elige cuál saca al reaparecer. Reutiliza el cambio de actor y da otra capa táctica. |
| **Sistema MT/MO** | Ya está diseñado ficha a ficha en `docs/mt-mo.md`; empezaría por la fase 1 (MT con daño, buffs, curas y dashes). |
| **Estados alterados** | Quemadura, veneno, parálisis, sueño y congelación. Es el mayor salto de profundidad de combate y ya está especificado en el doc de MT. |
| **Objetos fase 2 y 3** | Buffs temporales, limpiar ralentizaciones, Banda Focus. Requiere ampliar `ItemResolveContext`, pero el diseño está hecho. |
| **Roles y sinergias de equipo** | Avisar de composición (tanque/DPS/soporte) y dar bonus suaves por combinaciones de tipos. Ayuda a equipos nuevos sin tocar el combate base. |
| **Eventos dinámicos en partida** | Drop de suministros, meteorito, orbe neutral que da un buff. Reutiliza objetos, telegrafía y bots. |
| **Pokémon salvajes neutrales** | Criaturas que patrullan y dan XP/buff al equipo que las mate. Da un objetivo PvE sin convertirlo en un MOBA. |

## 3. Modos de juego nuevos

Además de los ya propuestos en `docs/modos-de-juego.md`, priorizaría:

| Modo | Coste | Nota |
| --- | --- | --- |
| **Todos contra todos (4)** | Medio | Un jugador por cada uno de los cuatro equipos; el motor ya trata «equipo distinto» como enemigo. |
| **Dominio** | Medio-alto | Varias zonas; evolución natural de Rey de la colina y el HUD de objetivo ya existe. |
| **Captura de bandera** | Alto | Persecuciones muy vistosas en splitscreen; reutiliza `pickups` y las bases. |
| **Pilla-pilla** | Medio | El modo que mejor explota la niebla, la hierba alta y la pasiva de Regeneración. |
| **Rally de checkpoints** | Medio | Aprovecha velocidad, terreno, dash y editor de mapas. Ideal para 8 jugadores y gente nueva. |
| **Horda / Asalto al jefe** | Alto | La IA y los efectos ya dan para oleadas y patrones telegrafiados; sería el gran modo cooperativo. |
| **Asedio al nexo** | Alto | Destruir la base rival con el nexo 3D existente. Es el paso intermedio razonable hacia un MOBA sin súbditos. |
| **Torneo local** | Medio | Cuadro de eliminatorias con 4–8 jugadores en hot-seat, reutilizando lobby y resultados. |

## 4. IA y herramientas

| Feature | Por qué encaja |
| --- | --- |
| **Personalidades de bot** | Agresivo, support, cobarde, cazador de heridos… con nombre y frase propia. Aprovecha `BotDecision` y el director IA. |
| **Coordinación por roles** | Que el bot sepa si su equipo necesita un tanque, un soporte o presión a distancia. Ya hay base de coordinación de equipo. |
| **Bots para todos los objetivos** | Requisito real de Dominio, CTF, Rally y Horda: extender el `getBotObjective` genérico. |
| **Comentarista / resumen IA** | Con Gemini Nano se puede generar un resumen de la partida, un MVP explicado o frases de crónica. Ya existe el director experimental. |
| **Inspector de partida / debug visual** | Ver decisiones de bot, cooldowns, línea de visión y daño esperado en vivo. Muy útil para balancear. |

## 5. Plataforma y largo plazo

| Feature | Por qué encaja |
| --- | --- |
| **Replays deterministas** | La simulación ya corre a paso fijo de 60 Hz. Grabar inputs + seed permite repetir, analizar y compartir partidas; además es la base técnica para online. |
| **Perfil local persistente** | Estadísticas históricas, Pokémon favorito, ELO local, logros y medallas. Hoy solo se guardan nombre y skin en `sessionStorage`. |
| **Desafíos diarios/semanales** | Retos locales («gana con 3 Pokémon de un mismo tipo», «sin morir») con recompensas cosméticas. |
| **Multijugador online** | La apuesta grande. Requiere desacoplar la simulación del render, algo que `docs/arquitectura.md` ya identifica como preparación necesaria. |
| **Móvil / táctil y Steam Deck** | Controles táctiles, HUD adaptable y modo rendimiento. Amplía mucho el alcance de la demo. |
| **Editor 2.0** | Objetivos, checkpoints, spawn de cámara, capas, simetría, playtest instantáneo y compartir mapas por archivo o código. |
| **Modo foto / cine** | Cámara libre, pausa y ocultar HUD; con los efectos actuales daría material de promoción muy fácil. |

## Orden recomendado

**Fase 1 — «más juego con lo que ya hay»:** Contrarreloj, Duelo por vidas, mutadores, objetos fase 1, completar movesets, presets/revancha.

**Fase 2 — «identidad y estrategia»:** Draft/ban, equipo de 3 con cambios, entrenamiento, FFA de 4, Dominio y personalidades de bots.

**Fase 3 — «salto de plataforma»:** Replays, perfil/logros, MT/MO y estados, torneo local y, solo después, online.

Si hubiera que elegir **cinco apuestas** para la próxima versión: **Contrarreloj, Duelo por vidas, Draft/ban, Equipo de 3 con cambio y Replays**.

## Dependencias y riesgos

- Los modos nuevos dependen de un objetivo de bot genérico y de un HUD de objetivo reutilizable.
- Los objetos y las MT exigen ampliar contratos que hoy solo cubren curación (`ItemResolveContext`, `PickupHandlers`).
- Los replays y el online dependen de terminar de separar `matchState` del render, tal como plantea `docs/arquitectura.md`.
- Los estados alterados tocan la fórmula de daño, la IA, el HUD y los bots: conviene implementarlos con tests y simulación de balance.
