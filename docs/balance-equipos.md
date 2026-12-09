# Balance 4v4 simulado

> Generado el 2026-12-09 a partir de `6f11dce`. Se regenera con `pnpm balance:teams`. Motor real de `scripts/sim-headless.ts`, sin PlayCanvas, GPU ni audio.

## Metodología

- **4v4 real**: 8 bots, mismos spawns, colisiones, cooldowns, respawn, curación, control y límite de tiempo que `Game`.
- Partidas completas de hasta **300 s** en modo **tdm** con 15 KOs por equipo.
- **Muestreo aleatorio**: cada emparejamiento sortea 4 especies distintas por equipo, así cada especie aparece con compañeros variados y se puede aislar su aporte.
- Cada emparejamiento se juega en las **dos orientaciones de spawn** y con **2 semillas** reproducibles.
- Bots **expert** e instinto común **proteccion** para todos. El instinto es un eje aparte: repetir con `--common impulso` y `--common regeneracion`.
- **Rating**: regresión logística con efecto de lado. θ es la contribución marginal de la especie en log-odds; el rating la escala a Elo (1500 + θ · 173.7). 100 puntos ≈ 64 % en un intercambio equilibrado.
- Limitaciones: los bots no juegan como humanos; el arnés no genera los colliders de árboles/rocas ni simula objetos recogibles, así que el valor de áreas, escondites y pociones está subestimado. Las partidas acaban por límite de tiempo o por 15 KOs, no por una partida de lobby completa.

Partidas jugadas: **1280** (1280 decididas, 0 empates) · Duración media: **106.7 s** · KOs por partida: **25.0** · Marcador medio por equipo: **12.5** · Tiempo de pared: **1416.2 s**.

Finalizadas por KO: **1280** · por tiempo: **0**. Si la mayoría acaba por tiempo, el resultado depende del límite elegido y conviene repetir la tanda con 180/300/480 s.

Sesgo de lado: el primer equipo del mapa (`red`) gana **50%** de 1280 partidas (634 victorias). Al jugar las dos orientaciones, el sesgo se cancela en las comparaciones, pero una desviación grande avisa de un problema de mapa o de spawns.

## Contribución por especie en 4v4

Ordenado por rating. `±95%` es el margen del intervalo del 95 % del rating (1,96 × error estándar), no del winrate. `Winrate` es el resultado bruto del equipo cuando la especie está presente; está confundido por los compañeros, así que la columna que decide es `Rating`. `% daño` es la cuota media del daño total de su equipo. `Sin daño` cuenta partidas en las que no hizo ningún daño.

| # | Pokémon | Tipos | PV | Vel | Rating | ±95% | Winrate (IC95) | Partidas | Gana | Pierde | Empata | KOs | Muertes | K/D | Daño/partida | % daño | Curación/partida | Sin daño |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Raikou | Electric | 165 | 7.7 | 1658 | ±49 | 73% ±5 | 308 | 225 | 83 | 0 | 1170 | 806 | 1.45 | 704 | 29% | 0 | 0 |
| 2 | Rayquaza | Dragon / Flying | 173 | 7.3 | 1643 | ±49 | 69% ±5 | 300 | 208 | 92 | 0 | 1289 | 848 | 1.52 | 750 | 31% | 0 | 0 |
| 3 | Greninja | Water / Dark | 153 | 7.4 | 1629 | ±52 | 58% ±6 | 264 | 154 | 110 | 0 | 1065 | 790 | 1.35 | 702 | 30% | 0 | 0 |
| 4 | Kyogre | Water | 147 | 5.5 | 1629 | ±43 | 58% ±5 | 372 | 217 | 155 | 0 | 1064 | 1174 | 0.91 | 504 | 23% | 263 | 1 |
| 5 | Groudon | Ground | 175 | 5.6 | 1607 | ±51 | 65% ±6 | 280 | 182 | 98 | 0 | 1035 | 718 | 1.44 | 700 | 30% | 0 | 1 |
| 6 | Lugia | Psychic / Flying | 181 | 7.5 | 1589 | ±49 | 62% ±6 | 292 | 182 | 110 | 0 | 812 | 720 | 1.13 | 475 | 20% | 0 | 0 |
| 7 | Entei | Fire | 175 | 7.2 | 1581 | ±45 | 59% ±5 | 332 | 196 | 136 | 0 | 1254 | 972 | 1.29 | 686 | 30% | 0 | 0 |
| 8 | Ho-Oh | Fire / Flying | 169 | 6.7 | 1576 | ±48 | 54% ±6 | 292 | 159 | 133 | 0 | 865 | 843 | 1.03 | 525 | 23% | 345 | 0 |
| 9 | Suicune | Water | 157 | 6.6 | 1573 | ±47 | 64% ±6 | 276 | 176 | 100 | 0 | 1129 | 753 | 1.50 | 728 | 30% | 0 | 0 |
| 10 | Arceus | Normal | 195 | 7.0 | 1570 | ±46 | 58% ±5 | 320 | 185 | 135 | 0 | 1158 | 799 | 1.45 | 662 | 29% | 0 | 0 |
| 11 | Mewtwo | Psychic | 181 | 7.8 | 1553 | ±45 | 50% ±5 | 348 | 175 | 173 | 0 | 1261 | 1049 | 1.20 | 609 | 27% | 0 | 1 |
| 12 | Zapdos | Electric / Flying | 165 | 7.6 | 1547 | ±50 | 51% ±6 | 280 | 144 | 136 | 0 | 1034 | 791 | 1.31 | 616 | 28% | 0 | 0 |
| 13 | Gyarados | Water / Flying | 165 | 6.0 | 1534 | ±45 | 54% ±5 | 324 | 175 | 149 | 0 | 1205 | 947 | 1.27 | 655 | 29% | 0 | 1 |
| 14 | Articuno | Ice / Flying | 165 | 6.8 | 1525 | ±45 | 45% ±5 | 328 | 149 | 179 | 0 | 991 | 924 | 1.07 | 576 | 26% | 0 | 0 |
| 15 | Moltres | Fire / Flying | 165 | 6.9 | 1523 | ±46 | 52% ±6 | 308 | 160 | 148 | 0 | 980 | 930 | 1.05 | 617 | 28% | 0 | 0 |
| 16 | Celebi | Psychic / Grass | 191 | 7.4 | 1522 | ±50 | 54% ±6 | 284 | 154 | 130 | 0 | 845 | 698 | 1.21 | 498 | 23% | 94 | 1 |
| 17 | Tyranitar | Rock / Dark | 175 | 4.5 | 1516 | ±52 | 56% ±6 | 252 | 141 | 111 | 0 | 764 | 709 | 1.08 | 581 | 25% | 0 | 0 |
| 18 | Donphan | Ground | 165 | 4.8 | 1505 | ±46 | 55% ±6 | 308 | 169 | 139 | 0 | 1103 | 929 | 1.19 | 644 | 29% | 0 | 0 |
| 19 | Gengar | Ghost / Poison | 131 | 7.4 | 1492 | ±51 | 50% ±6 | 268 | 134 | 134 | 0 | 795 | 897 | 0.89 | 526 | 24% | 36 | 1 |
| 20 | Mew | Psychic | 169 | 6.9 | 1484 | ±47 | 45% ±6 | 300 | 136 | 164 | 0 | 631 | 970 | 0.65 | 358 | 17% | 330 | 0 |
| 21 | Onix | Rock / Ground | 135 | 5.6 | 1484 | ±43 | 51% ±5 | 356 | 181 | 175 | 0 | 996 | 1176 | 0.85 | 574 | 26% | 0 | 1 |
| 22 | Dragonite | Dragon / Flying | 175 | 5.8 | 1475 | ±49 | 48% ±6 | 272 | 131 | 141 | 0 | 896 | 882 | 1.02 | 616 | 28% | 0 | 0 |
| 23 | Squirtle | Water | 126 | 5.6 | 1464 | ±46 | 42% ±5 | 308 | 130 | 178 | 0 | 1181 | 1076 | 1.10 | 603 | 28% | 0 | 0 |
| 24 | Sneasel | Dark / Ice | 140 | 7.8 | 1430 | ±46 | 47% ±5 | 328 | 153 | 175 | 0 | 1005 | 1152 | 0.87 | 502 | 24% | 0 | 0 |
| 25 | Alakazam | Psychic | 140 | 7.5 | 1429 | ±47 | 41% ±6 | 300 | 122 | 178 | 0 | 757 | 1038 | 0.73 | 391 | 19% | 0 | 2 |
| 26 | Tinkaton | Fairy / Steel | 160 | 6.5 | 1427 | ±47 | 47% ±6 | 308 | 144 | 164 | 0 | 882 | 900 | 0.98 | 500 | 23% | 0 | 1 |
| 27 | Lucario | Fighting / Steel | 152 | 6.8 | 1411 | ±50 | 36% ±5 | 300 | 107 | 193 | 0 | 841 | 985 | 0.85 | 484 | 24% | 0 | 0 |
| 28 | Bulbasaur | Grass / Poison | 133 | 5.3 | 1403 | ±46 | 38% ±6 | 292 | 111 | 181 | 0 | 748 | 1119 | 0.67 | 501 | 23% | 29 | 1 |
| 29 | Scyther | Bug / Flying | 145 | 7.2 | 1396 | ±50 | 40% ±6 | 276 | 110 | 166 | 0 | 787 | 988 | 0.80 | 472 | 23% | 0 | 1 |
| 30 | Voltorb | Electric | 137 | 8.2 | 1374 | ±48 | 38% ±5 | 328 | 124 | 204 | 0 | 732 | 1130 | 0.65 | 424 | 20% | 0 | 3 |
| 31 | Pikachu | Electric | 125 | 7.2 | 1373 | ±51 | 32% ±5 | 296 | 95 | 201 | 0 | 898 | 1151 | 0.78 | 498 | 24% | 0 | 0 |
| 32 | Ampharos | Electric | 165 | 5.0 | 1372 | ±46 | 34% ±5 | 316 | 108 | 208 | 0 | 650 | 1051 | 0.62 | 392 | 18% | 0 | 1 |
| 33 | Charmander | Fire | 121 | 6.2 | 1364 | ±49 | 38% ±6 | 292 | 112 | 180 | 0 | 728 | 1167 | 0.62 | 476 | 23% | 0 | 0 |
| 34 | Cubone | Ground | 137 | 4.9 | 1340 | ±57 | 31% ±6 | 232 | 71 | 161 | 0 | 414 | 883 | 0.47 | 342 | 17% | 0 | 1 |

### Lectura rápida

- Mejor contribución: **Raikou** (1658). Peor: **Cubone** (1340).
- Cobertura: cada especie apareció entre **232** y **372** partidas. Por debajo de ~50 apariciones el rating es provisional; sube `--pairs` o `--seeds` antes de nerfear o buffar.
- **Por encima de la media con significación**: Raikou, Rayquaza, Greninja, Kyogre, Groudon, Lugia, Entei, Ho-Oh, Suicune, Arceus, Mewtwo.
- **Por debajo de la media con significación**: Sneasel, Alakazam, Tinkaton, Lucario, Bulbasaur, Scyther, Voltorb, Pikachu, Ampharos, Charmander, Cubone.
- **Soporte**: Ho-Oh (345 PV/partida, 1576 rating), Mew (330 PV/partida, 1484 rating), Kyogre (263 PV/partida, 1629 rating), Celebi (94 PV/partida, 1522 rating), Gengar (36 PV/partida, 1492 rating).
- **Más muertes por partida**: Charmander (4.0), Pikachu (3.9), Bulbasaur (3.8), Cubone (3.8), Scyther (3.6).

## Sinergias por pareja

Parejas que aparecieron al menos **8** veces. `Lift` es la diferencia entre el winrate de la pareja y la media de los winrates brutos de sus dos miembros; positivo sugiere sinergia, negativo solapamiento o anti-sinergia. Es una señal exploratoria, no una prueba causal.

| Pareja | Winrate | Partidas | Lift |
| --- | ---: | ---: | ---: |
| Dragonite + Tyranitar | 100% | 8 | +48 pts |
| Raikou + Lugia | 95% | 20 | +27 pts |
| Suicune + Ho-Oh | 95% | 20 | +36 pts |
| Suicune + Kyogre | 90% | 40 | +29 pts |
| Raikou + Kyogre | 90% | 20 | +24 pts |
| Ho-Oh + Arceus | 90% | 20 | +34 pts |
| Groudon + Arceus | 89% | 28 | +28 pts |
| Raikou + Rayquaza | 89% | 36 | +18 pts |
| Raikou + Entei | 89% | 44 | +23 pts |
| Raikou + Tyranitar | 88% | 16 | +23 pts |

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
