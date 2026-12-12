# Balance 4v4 — paquete v12

> Aplicado el 2026-12-11 sobre `5db009b`. La medición canónica se hizo con el
> runner paralelo
> `node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4`
> (**1.280 partidas**: 320 emparejamientos × 2 orientaciones × 2 semillas), bots
> `expert`, mapa `arena`, modo `tdm` e instinto `proteccion`. El informe completo
> está en [`balance-equipos.md`](balance-equipos.md).

## Resultado

| Métrica | Base 1.280 | v12 1.280 |
| --- | ---: | ---: |
| Spread del rating | 244 | **215** |
| sd del rating | 70,7 | **57,2** |
| En 1450-1550 | 16/38 | **23/38** |
| En 1450-1575 | 22/38 | **28/38** |
| En 1400-1600 | 30/38 | **36/38** |
| Duración media | 106,3 s | 107,2 s |
| KOs por partida | 25,3 | 25,4 |

La distribución se comprime en las tres señales que importan: la sd baja un
19 %, el spread un 12 % y la banda estricta pasa de 16 a 23 especies. Solo dos
especies quedan fuera de 1400-1600 (Articuno 1612 y Lucario 1396), frente a
ocho en la base. La duración y los KOs no cambian, así que la mejora no viene
de partidas más cortas ni de menos acción.

La base de esta tanda **no es la v11**: entre `1403049` y `5db009b` entraron el
gancho de Tinkaton, las cargas de Hoja Afilada, el cambio de parálisis de
Ampharos y los ajustes de interrupción. Eso movió el roster antes de empezar
(por ejemplo, Zapdos 1521 → 1593 y Lugia 1509 → 1582), así que todas las
comparaciones de este documento son contra la base nueva.

## Cambios de la v12

Sin tocar inmunidades, fórmulas globales ni cooldowns base del roster. El
paquete ataca los dos extremos con cambios moderados y suma ≈ 0, para no
desplazar el centro de la tabla.

### Bloque alto

| Pokémon | Base → v12 | Cambios |
| --- | ---: | --- |
| Groudon | 1623 → 1573 | `Cuchillada` 45 → 42; `Terremoto` 18 → 16 por segundo; `Avalancha` 55 → 51; `Filo del Abismo` 92 → 85 |
| Moltres | 1623 → 1585 | `Ataque Aéreo` 55 → 51; `Tajo Aéreo` 65 → 60; `Onda Ígnea` 55 → 51; `Ataque Celeste` 105 → 97 |
| Ho-Oh | 1598 → 1540 | `Golpe Ala` 55 → 51; `Pájaro Osado` 100 → 92; `Fuego Sagrado` 50 → 46 por segundo; `Recuperación` 13 → 14 s |
| Zapdos | 1593 → 1528 | `Pico Taladro` 60 → 56; `Onda Trueno` 20 → 18 por proyectil; `Descarga` 75 → 69; `Trueno` 145 → 134 |
| Lugia | 1582 → 1522 | `Onda Mental` 50 → 47; `Marea` 9 → 11 s; `Ciclón` 4 → 4,6 s; `Aerochorro` 16 → 18 s |
| Kyogre | 1575 → 1575 | `Ráfaga Marina` 38 → 36; `Remolino Marino` 24 → 22 por segundo; `Pulso Primigenio` 96 → 90; `Aguas Curativas` 12 → 13 s |
| Mewtwo | 1569 → 1514 | `Telequinesis` 40 → 38; `Psíquico` 80 → 75; `Psicoataque` 100 → 94; `Barrera Psíquica` 9 → 10 s |
| Arceus | 1560 → 1558 | `Golpe Divino` 50 → 47; `Tierra Viva` 70 → 66; `Sentencia` 120 → 112; `Barrera Divina` 11 → 12 s |

### Bloque bajo

| Pokémon | Base → v12 | Cambios |
| --- | ---: | --- |
| Voltorb | 1379 → 1405 | PV 72 → 76, Def 68 → 72; `Chispa` 112 → 120; `Rollout` 124 → 132; `Explosión` 230 → 244 |
| Cubone | 1384 → 1454 | PV 70 → 74, Atk 76 → 80; `Hueso Palo` 92 → 98; `Huesomerang` 58 → 62; `Golpe Cabeza` 95 → 101; `Terremoto` 128 → 136 |
| Scyther | 1391 → 1407 | PV 70 → 75, Def 80 → 84; `Golpe Furia` 52 → 56; `Corte Aéreo` 60 → 65; `Tijera X` 140 → 150 |
| Sneasel | 1400 → 1434 | PV 65 → 70; `Garra Umbría` 48 → 52; `Canto Helado` 55 → 60; `Golpe Bajo` 75 → 81; `Tajo Gélido` 130 → 140 |
| Pikachu | 1400 → 1453 | PV 58 → 62; `Chispazo` 55 → 59; `Ataque Rápido` 60 → 65; `Impactrueno` 94 → 101; `Rayo` 160 → 172 |
| Lucario | 1400 → 1396 | PV 77 → 82; `Garra Metal` 52 → 56; `Velocidad Extrema` 55 → 60; `Esfera Aura` 68 → 73; `Combate Cercano` 138 → 148 |
| Charmander | 1406 → 1408 | PV 46 → 52, Def 48 → 52; `Ascuas` 65 → 70; `Giro Fuego` 40 → 43 por segundo; `Lanzallamas` 112 → 120; `Anillo Ígneo` 145 → 155 |
| Alakazam | 1409 → 1464 | PV 74 → 78, Def 62 → 66; `Psicorrayo` 56 → 60; `Onda Vasta` 105 → 112; `Premonición` 130 → 140 |

Los cambios de PV/Atk/Def son stats base de `pokedex.ts`; la tabla de
`balance-equipos.md` muestra los PV de combate resultantes. También se
corrigieron dos descripciones de Kyogre que arrastraban números viejos:
`Ráfaga Marina` decía 46 con 38 reales y `Pulso Primigenio` decía 106 en total
con 96 reales. El test de Arceus se actualizó a `Sentencia = 112`.

## Lectura

- **Responden bien**: Cubone +70, Alakazam +55, Pikachu +54, Sneasel +34,
  Voltorb +26, Scyther +16. Los tres primeros confirman que el problema era
  supervivencia + potencia, no solo daño.
- **Responden poco**: Lucario −4, Charmander +2 y Scyther +16 pese a buffs
  similares. Lucario y Charmander siguen con K/D bajo (0,99 y 0,67) y muchas
  muertes; su límite parece de kit/posicionamiento del bot más que de números.
- **Nerfeos efectivos**: Zapdos −65, Lugia −60, Ho-Oh −58, Mewtwo −55, Groudon
  −50, Moltres −38. Kyogre y Arceus se quedaron planos: sus kits aportan sobre
  todo control/absorción, así que recortar potencia no mueve tanto el rating.
- **Efecto colateral**: al comprimir los extremos subieron especies que no se
  tocaron. Entei +96 (1503 → 1599) y Articuno +53 (1559 → 1612) son los nuevos
  outliers; Donphan +36 y Squirtle +39 también ascienden. Es el mismo fenómeno
  de renormalización que ya se vio en la v11, pero aquí compensado por la mejora
  global de sd.

## Pendiente

- **Arriba**: Articuno 1612, Entei 1599, Moltres 1585, Kyogre 1575, Greninja
  1575 y Groudon 1573. Los cuatro últimos están a +2,7σ o menos: el siguiente
  paso debería ser una tanda independiente que mida **solo Articuno y Entei**
  antes de volver a tocar el resto.
- **Abajo**: Lucario 1396, Voltorb 1405, Scyther 1407, Charmander 1408,
  Bulbasaur 1412 y Sneasel 1434. Voltorb, Scyther y Sneasel ya recibieron buffs
  en esta tanda; insistir con más números tiene rendimientos decrecientes.
  Lucario, Charmander y Bulbasaur siguen sin responder.
- **No repetir el error de la v11b**: una segunda pasada que persiga el ranking
  recién medido mueve el problema de sitio. Esta v12 es una primera pasada
  sobre una base con cambios mecánicos; lo correcto es medir otra vez desde
  cero antes de decidir.
- Ejes sin medir: instintos `impulso` y `regeneracion`, modo KOTH, otros mapas y
  recogibles/colliders de vegetación en el arnés.

## Cómo repetir

```bash
# Validación completa (misma metodología de este paquete)
node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4

# Informe canónico a partir del JSON
node .cache/make-balance-doc.mjs .cache/balance-v12-final.json

# Ensayo rápido de un parche sin editar el código
node --import tsx scripts/balance-teams-parallel.ts \
  --pairs 160 --seeds 2 --workers 4 \
  --patch .cache/v12-trial-patch.json \
  --out .cache/balance-trial.md --json .cache/balance-trial.json
```

Los datos crudos de la base y de la validación quedan en
`.cache/balance-v12-baseline.json` y `.cache/balance-v12-final.json`; el ensayo
de 640 partidas, en `.cache/balance-v12-trial-640.json`.
