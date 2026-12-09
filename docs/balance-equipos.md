# Balance 4v4 simulado

> Generado el 2026-12-09 a partir de `c40ce68`. Se regenera con `pnpm balance:teams`. Motor real de `scripts/sim-headless.ts`, sin PlayCanvas, GPU ni audio.

## Metodología

- **4v4 real**: 8 bots, mismos spawns, colisiones, cooldowns, respawn, curación, control y límite de tiempo que `Game`.
- Partidas completas de hasta **300 s** en modo **tdm** con 15 KOs por equipo.
- **Muestreo aleatorio**: cada emparejamiento sortea 4 especies distintas por equipo, así cada especie aparece con compañeros variados y se puede aislar su aporte.
- Cada emparejamiento se juega en las **dos orientaciones de spawn** y con **2 semillas** reproducibles.
- Bots **expert** e instinto común **proteccion** para todos. El instinto es un eje aparte: repetir con `--common impulso` y `--common regeneracion`.
- **Rating**: regresión logística con efecto de lado. θ es la contribución marginal de la especie en log-odds; el rating la escala a Elo (1500 + θ · 173.7). 100 puntos ≈ 64 % en un intercambio equilibrado.
- Limitaciones: los bots no juegan como humanos; el arnés no genera los colliders de árboles/rocas ni simula objetos recogibles, así que el valor de áreas, escondites y pociones está subestimado. Las partidas acaban por límite de tiempo o por 15 KOs, no por una partida de lobby completa.

Partidas jugadas: **1280** (1280 decididas, 0 empates) · Duración media: **107.0 s** · KOs por partida: **24.9** · Marcador medio por equipo: **12.5** · Tiempo de pared: **1523.3 s**.

Finalizadas por KO: **1280** · por tiempo: **0**. Si la mayoría acaba por tiempo, el resultado depende del límite elegido y conviene repetir la tanda con 180/300/480 s.

Sesgo de lado: el primer equipo del mapa (`red`) gana **51%** de 1280 partidas (658 victorias). Al jugar las dos orientaciones, el sesgo se cancela en las comparaciones, pero una desviación grande avisa de un problema de mapa o de spawns.

## Contribución por especie en 4v4

Ordenado por rating. `±95%` es el margen del intervalo del 95 % del rating (1,96 × error estándar), no del winrate. `Winrate` es el resultado bruto del equipo cuando la especie está presente; está confundido por los compañeros, así que la columna que decide es `Rating`. `% daño` es la cuota media del daño total de su equipo. `Sin daño` cuenta partidas en las que no hizo ningún daño.

| # | Pokémon | Tipos | PV | Vel | Rating | ±95% | Winrate (IC95) | Partidas | Gana | Pierde | Empata | KOs | Muertes | K/D | Daño/partida | % daño | Curación/partida | Sin daño |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Groudon | Ground | 175 | 5.6 | 1641 | ±52 | 68% ±5 | 280 | 191 | 89 | 0 | 1055 | 695 | 1.52 | 722 | 31% | 0 | 0 |
| 2 | Ho-Oh | Fire / Flying | 169 | 6.7 | 1634 | ±48 | 61% ±6 | 292 | 178 | 114 | 0 | 853 | 844 | 1.01 | 535 | 24% | 343 | 0 |
| 3 | Raikou | Electric | 165 | 7.7 | 1628 | ±47 | 69% ±5 | 308 | 213 | 95 | 0 | 1127 | 795 | 1.42 | 705 | 29% | 0 | 0 |
| 4 | Rayquaza | Dragon / Flying | 173 | 7.3 | 1627 | ±48 | 67% ±5 | 300 | 200 | 100 | 0 | 1320 | 834 | 1.58 | 757 | 31% | 0 | 0 |
| 5 | Suicune | Water | 157 | 6.6 | 1596 | ±47 | 64% ±6 | 276 | 178 | 98 | 0 | 1176 | 728 | 1.62 | 717 | 30% | 0 | 0 |
| 6 | Mewtwo | Psychic | 181 | 7.8 | 1591 | ±45 | 56% ±5 | 348 | 194 | 154 | 0 | 1298 | 1011 | 1.28 | 621 | 27% | 0 | 0 |
| 7 | Kyogre | Water | 147 | 5.5 | 1579 | ±42 | 52% ±5 | 372 | 195 | 177 | 0 | 1134 | 1215 | 0.93 | 511 | 23% | 266 | 0 |
| 8 | Arceus | Normal | 195 | 7.0 | 1567 | ±47 | 58% ±5 | 320 | 185 | 135 | 0 | 1190 | 821 | 1.45 | 676 | 29% | 0 | 0 |
| 9 | Lugia | Psychic / Flying | 181 | 7.5 | 1563 | ±48 | 59% ±6 | 292 | 173 | 119 | 0 | 794 | 721 | 1.10 | 457 | 20% | 0 | 0 |
| 10 | Articuno | Ice / Flying | 165 | 6.8 | 1552 | ±45 | 48% ±5 | 328 | 157 | 171 | 0 | 1035 | 927 | 1.12 | 592 | 27% | 0 | 0 |
| 11 | Gyarados | Water / Flying | 165 | 6.0 | 1550 | ±45 | 56% ±5 | 324 | 180 | 144 | 0 | 1181 | 976 | 1.21 | 665 | 29% | 0 | 0 |
| 12 | Zapdos | Electric / Flying | 165 | 7.6 | 1548 | ±50 | 53% ±6 | 280 | 147 | 133 | 0 | 1040 | 795 | 1.31 | 634 | 28% | 0 | 0 |
| 13 | Entei | Fire | 175 | 7.2 | 1547 | ±44 | 56% ±5 | 332 | 187 | 145 | 0 | 1224 | 994 | 1.23 | 681 | 30% | 0 | 0 |
| 14 | Greninja | Water / Dark | 153 | 7.4 | 1546 | ±50 | 52% ±6 | 264 | 136 | 128 | 0 | 1056 | 813 | 1.30 | 689 | 31% | 0 | 0 |
| 15 | Gengar | Ghost / Poison | 131 | 7.4 | 1545 | ±50 | 56% ±6 | 268 | 150 | 118 | 0 | 847 | 870 | 0.97 | 540 | 24% | 38 | 0 |
| 16 | Moltres | Fire / Flying | 165 | 6.9 | 1528 | ±47 | 52% ±6 | 308 | 161 | 147 | 0 | 997 | 899 | 1.11 | 621 | 28% | 0 | 0 |
| 17 | Tyranitar | Rock / Dark | 175 | 4.5 | 1521 | ±52 | 58% ±6 | 252 | 145 | 107 | 0 | 718 | 713 | 1.01 | 590 | 26% | 0 | 0 |
| 18 | Dragonite | Dragon / Flying | 175 | 5.8 | 1518 | ±49 | 51% ±6 | 272 | 138 | 134 | 0 | 927 | 831 | 1.12 | 623 | 27% | 0 | 0 |
| 19 | Mew | Psychic | 169 | 6.9 | 1500 | ±45 | 48% ±6 | 300 | 143 | 157 | 0 | 584 | 953 | 0.61 | 344 | 16% | 339 | 2 |
| 20 | Celebi | Psychic / Grass | 191 | 7.4 | 1495 | ±50 | 50% ±6 | 284 | 142 | 142 | 0 | 871 | 727 | 1.20 | 514 | 23% | 88 | 0 |
| 21 | Onix | Rock / Ground | 135 | 5.6 | 1494 | ±43 | 53% ±5 | 356 | 190 | 166 | 0 | 1015 | 1175 | 0.86 | 606 | 27% | 0 | 0 |
| 22 | Donphan | Ground | 165 | 4.8 | 1484 | ±45 | 51% ±6 | 308 | 158 | 150 | 0 | 1144 | 924 | 1.24 | 676 | 30% | 0 | 0 |
| 23 | Squirtle | Water | 126 | 5.6 | 1462 | ±46 | 42% ±5 | 308 | 128 | 180 | 0 | 1181 | 1060 | 1.11 | 622 | 29% | 0 | 0 |
| 24 | Tinkaton | Fairy / Steel | 160 | 6.5 | 1439 | ±46 | 47% ±6 | 308 | 146 | 162 | 0 | 863 | 909 | 0.95 | 516 | 23% | 0 | 0 |
| 25 | Lucario | Fighting / Steel | 152 | 6.8 | 1436 | ±49 | 37% ±5 | 300 | 112 | 188 | 0 | 900 | 1000 | 0.90 | 508 | 24% | 0 | 0 |
| 26 | Ampharos | Electric | 165 | 5.0 | 1431 | ±46 | 41% ±5 | 316 | 129 | 187 | 0 | 693 | 1000 | 0.69 | 389 | 18% | 0 | 1 |
| 27 | Sneasel | Dark / Ice | 140 | 7.8 | 1400 | ±47 | 44% ±5 | 328 | 144 | 184 | 0 | 988 | 1166 | 0.85 | 498 | 24% | 0 | 0 |
| 28 | Charmander | Fire | 121 | 6.2 | 1394 | ±48 | 42% ±6 | 292 | 124 | 168 | 0 | 663 | 1157 | 0.57 | 471 | 23% | 0 | 1 |
| 29 | Bulbasaur | Grass / Poison | 133 | 5.3 | 1393 | ±47 | 38% ±6 | 292 | 110 | 182 | 0 | 743 | 1135 | 0.65 | 494 | 23% | 28 | 1 |
| 30 | Voltorb | Electric | 137 | 8.2 | 1383 | ±48 | 37% ±5 | 328 | 121 | 207 | 0 | 654 | 1102 | 0.59 | 364 | 17% | 0 | 0 |
| 31 | Pikachu | Electric | 125 | 7.2 | 1377 | ±50 | 32% ±5 | 296 | 96 | 200 | 0 | 884 | 1144 | 0.77 | 490 | 24% | 0 | 0 |
| 32 | Scyther | Bug / Flying | 145 | 7.2 | 1358 | ±50 | 36% ±6 | 276 | 99 | 177 | 0 | 634 | 992 | 0.64 | 384 | 18% | 0 | 2 |
| 33 | Alakazam | Psychic | 140 | 7.5 | 1353 | ±48 | 33% ±5 | 300 | 100 | 200 | 0 | 696 | 1091 | 0.64 | 353 | 17% | 0 | 1 |
| 34 | Cubone | Ground | 137 | 4.9 | 1320 | ±57 | 30% ±6 | 232 | 70 | 162 | 0 | 389 | 857 | 0.45 | 319 | 16% | 0 | 0 |

### Lectura rápida

- Mejor contribución: **Groudon** (1641). Peor: **Cubone** (1320).
- Cobertura: cada especie apareció entre **232** y **372** partidas. Por debajo de ~50 apariciones el rating es provisional; sube `--pairs` o `--seeds` antes de nerfear o buffar.
- **Por encima de la media con significación**: Groudon, Ho-Oh, Raikou, Rayquaza, Suicune, Mewtwo, Kyogre, Arceus, Lugia, Articuno, Gyarados, Entei.
- **Por debajo de la media con significación**: Tinkaton, Lucario, Ampharos, Sneasel, Charmander, Bulbasaur, Voltorb, Pikachu, Scyther, Alakazam, Cubone.
- **Daño sin impacto**: Donphan (30% del daño, 1484 rating). Revisar si su daño es disperso, tarde o no convierte en KOs.
- **Soporte**: Ho-Oh (343 PV/partida, 1634 rating), Mew (339 PV/partida, 1500 rating), Kyogre (266 PV/partida, 1579 rating), Celebi (88 PV/partida, 1495 rating), Gengar (38 PV/partida, 1545 rating).
- **Más muertes por partida**: Charmander (4.0), Bulbasaur (3.9), Pikachu (3.9), Cubone (3.7), Alakazam (3.6).

## Sinergias por pareja

Parejas que aparecieron al menos **8** veces. `Lift` es la diferencia entre el winrate de la pareja y la media de los winrates brutos de sus dos miembros; positivo sugiere sinergia, negativo solapamiento o anti-sinergia. Es una señal exploratoria, no una prueba causal.

| Pareja | Winrate | Partidas | Lift |
| --- | ---: | ---: | ---: |
| Dragonite + Tyranitar | 100% | 8 | +46 pts |
| Suicune + Rayquaza | 96% | 28 | +31 pts |
| Raikou + Lugia | 95% | 20 | +31 pts |
| Ho-Oh + Arceus | 95% | 20 | +36 pts |
| Raikou + Rayquaza | 92% | 36 | +24 pts |
| Ho-Oh + Groudon | 92% | 12 | +27 pts |
| Raikou + Tyranitar | 88% | 16 | +24 pts |
| Groudon + Tinkaton | 88% | 16 | +30 pts |
| Tyranitar + Ho-Oh | 88% | 24 | +28 pts |
| Charmander + Ampharos | 88% | 16 | +46 pts |

## Cómo tomar decisiones con esto

1. **Nerf/buff de especie**: ordena por rating y mira el ±95 %. Si el intervalo no cruza 1500, la señal es consistente; si lo cruza, sube `--pairs`/`--seeds` antes de tocar números.
2. **Composición**: en `--design robin` compara las composiciones con más partidas. En `--design random` usa las parejas con lift positivo como hipótesis para una segunda tanda cerrada.
3. **Rol**: `% daño` alto con rating bajo sugiere daño disperso o tardío; curación alta con rating alto confirma soporte; muertes altas apuntan a problemas de supervivencia o de posicionamiento del bot.
4. **Validación**: cualquier cambio de números debe repetir la misma semilla y comparar ratings, no solo winrates. El `pnpm balance` 1v1 sigue siendo útil para medir fuerza de duelo; esta prueba mide el valor en el modo principal.

## Cómo regenerar

```bash
pnpm balance:teams
pnpm balance:teams --pairs 250 --seeds 3 --seconds 300
pnpm balance:teams --pairs 20 --seeds 1 --seconds 120
pnpm balance:teams --design robin --teams "0025,0094,0658,0007;0130,0245,0382,0384"
```

Datos crudos en `.cache/balance-teams.json` (partidas, agregados, ratings y configuración).
