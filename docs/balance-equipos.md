# Balance 4v4 simulado

> Generado el 2026-12-10 a partir de `1403049`. Se regenera con `pnpm balance:teams`. Motor real de `scripts/sim-headless.ts`, sin PlayCanvas, GPU ni audio.

## Metodología

- **4v4 real**: 8 bots, mismos spawns, colisiones, cooldowns, respawn, curación, control y límite de tiempo que `Game`.
- Partidas completas de hasta **300 s** en modo **tdm** con 15 KOs por equipo.
- **Muestreo aleatorio**: cada emparejamiento sortea 4 especies distintas por equipo, así cada especie aparece con compañeros variados y se puede aislar su aporte.
- Cada emparejamiento se juega en las **dos orientaciones de spawn** y con **2 semillas** reproducibles.
- Bots **expert** e instinto común **proteccion** para todos. El instinto es un eje aparte: repetir con `--common impulso` y `--common regeneracion`.
- **Rating**: regresión logística con efecto de lado. θ es la contribución marginal de la especie en log-odds; el rating la escala a Elo (1500 + θ · 173.7). 100 puntos ≈ 64 % en un intercambio equilibrado.
- Limitaciones: los bots no juegan como humanos; el arnés no genera los colliders de árboles/rocas ni simula objetos recogibles, así que el valor de áreas, escondites y pociones está subestimado. Las partidas acaban por límite de tiempo o por 15 KOs, no por una partida de lobby completa.

Partidas jugadas: **1280** (1280 decididas, 0 empates) · Duración media: **106.7 s** · KOs por partida: **25.2** · Marcador medio por equipo: **12.6** · Tiempo de pared: **1353.8 s**.

Finalizadas por KO: **1279** · por tiempo: **1**. Si la mayoría acaba por tiempo, el resultado depende del límite elegido y conviene repetir la tanda con 180/300/480 s.

Sesgo de lado: el primer equipo del mapa (`red`) gana **49%** de 1280 partidas (626 victorias). Al jugar las dos orientaciones, el sesgo se cancela en las comparaciones, pero una desviación grande avisa de un problema de mapa o de spawns.

## Contribución por especie en 4v4

Ordenado por rating. `±95%` es el margen del intervalo del 95 % del rating (1,96 × error estándar), no del winrate. `Winrate` es el resultado bruto del equipo cuando la especie está presente; está confundido por los compañeros, así que la columna que decide es `Rating`. `% daño` es la cuota media del daño total de su equipo. `Sin daño` cuenta partidas en las que no hizo ningún daño.

| # | Pokémon | Tipos | PV | Vel | Rating | ±95% | Winrate (IC95) | Partidas | Gana | Pierde | Empata | KOs | Muertes | K/D | Daño/partida | % daño | Curación/partida | Sin daño |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Groudon | Ground | 175 | 5.6 | 1604 | ±51 | 58% ±6 | 248 | 145 | 103 | 0 | 913 | 635 | 1.44 | 714 | 29% | 0 | 0 |
| 2 | Ho-Oh | Fire / Flying | 169 | 6.7 | 1604 | ±46 | 60% ±5 | 336 | 201 | 135 | 0 | 996 | 986 | 1.01 | 525 | 23% | 340 | 0 |
| 3 | Arceus | Normal | 195 | 7.0 | 1599 | ±52 | 62% ±6 | 248 | 153 | 95 | 0 | 890 | 639 | 1.39 | 676 | 28% | 0 | 0 |
| 4 | Suicune | Water | 157 | 6.6 | 1599 | ±45 | 64% ±5 | 296 | 189 | 107 | 0 | 1226 | 785 | 1.56 | 707 | 30% | 0 | 0 |
| 5 | Moltres | Fire / Flying | 165 | 6.9 | 1596 | ±48 | 63% ±6 | 284 | 179 | 105 | 0 | 1029 | 831 | 1.24 | 669 | 28% | 0 | 0 |
| 6 | Rayquaza | Dragon / Flying | 173 | 7.3 | 1582 | ±45 | 59% ±5 | 312 | 185 | 127 | 0 | 1194 | 886 | 1.35 | 696 | 30% | 0 | 1 |
| 7 | Articuno | Ice / Flying | 165 | 6.8 | 1581 | ±45 | 55% ±6 | 300 | 164 | 136 | 0 | 910 | 858 | 1.06 | 560 | 25% | 0 | 0 |
| 8 | Darkrai | Dark | 155 | 7.6 | 1579 | ±46 | 59% ±6 | 288 | 171 | 117 | 0 | 1005 | 851 | 1.18 | 600 | 26% | 65 | 0 |
| 9 | Mewtwo | Psychic | 181 | 7.8 | 1557 | ±47 | 58% ±6 | 280 | 162 | 118 | 0 | 983 | 855 | 1.15 | 604 | 26% | 0 | 1 |
| 10 | Onix | Rock / Ground | 135 | 5.6 | 1544 | ±46 | 56% ±6 | 296 | 166 | 130 | 0 | 900 | 943 | 0.95 | 638 | 27% | 0 | 0 |
| 11 | Kyogre | Water | 147 | 5.5 | 1543 | ±47 | 59% ±6 | 264 | 156 | 108 | 0 | 750 | 850 | 0.88 | 496 | 21% | 258 | 0 |
| 12 | Gengar | Ghost / Poison | 131 | 7.4 | 1542 | ±46 | 56% ±6 | 268 | 151 | 117 | 0 | 844 | 882 | 0.96 | 539 | 23% | 37 | 0 |
| 13 | Greninja | Water / Dark | 153 | 7.4 | 1539 | ±48 | 55% ±6 | 280 | 155 | 125 | 0 | 1068 | 864 | 1.24 | 682 | 29% | 0 | 0 |
| 14 | Entei | Fire | 175 | 7.2 | 1537 | ±54 | 59% ±6 | 216 | 128 | 88 | 0 | 810 | 612 | 1.32 | 711 | 30% | 0 | 1 |
| 15 | Squirtle | Water | 126 | 5.6 | 1534 | ±47 | 55% ±6 | 276 | 151 | 125 | 0 | 1092 | 937 | 1.17 | 641 | 28% | 0 | 0 |
| 16 | Dragonite | Dragon / Flying | 175 | 5.8 | 1531 | ±46 | 56% ±6 | 288 | 162 | 126 | 0 | 895 | 847 | 1.06 | 601 | 26% | 0 | 0 |
| 17 | Zapdos | Electric / Flying | 165 | 7.6 | 1521 | ±52 | 50% ±6 | 232 | 115 | 117 | 0 | 822 | 665 | 1.24 | 642 | 28% | 0 | 0 |
| 18 | Gyarados | Water / Flying | 165 | 6.0 | 1519 | ±47 | 53% ±6 | 284 | 150 | 134 | 0 | 1033 | 860 | 1.20 | 683 | 30% | 0 | 0 |
| 19 | Raikou | Electric | 165 | 7.7 | 1515 | ±49 | 52% ±6 | 248 | 128 | 120 | 0 | 766 | 720 | 1.06 | 614 | 27% | 0 | 0 |
| 20 | Lugia | Psychic / Flying | 181 | 7.5 | 1509 | ±54 | 50% ±7 | 220 | 110 | 110 | 0 | 547 | 567 | 0.96 | 438 | 19% | 0 | 1 |
| 21 | Tyranitar | Rock / Dark | 175 | 4.5 | 1501 | ±49 | 50% ±6 | 256 | 127 | 129 | 0 | 719 | 777 | 0.93 | 556 | 24% | 0 | 1 |
| 22 | Scizor | Bug / Steel | 145 | 5.8 | 1492 | ±48 | 46% ±6 | 284 | 132 | 152 | 0 | 1012 | 1032 | 0.98 | 618 | 28% | 180 | 0 |
| 23 | Mew | Psychic | 169 | 6.9 | 1485 | ±52 | 50% ±6 | 236 | 117 | 119 | 0 | 378 | 716 | 0.53 | 274 | 13% | 376 | 1 |
| 24 | Donphan | Ground | 165 | 4.8 | 1475 | ±53 | 45% ±6 | 236 | 107 | 129 | 0 | 871 | 723 | 1.20 | 695 | 31% | 0 | 0 |
| 25 | Celebi | Psychic / Grass | 191 | 7.4 | 1472 | ±48 | 50% ±6 | 260 | 129 | 131 | 0 | 751 | 685 | 1.10 | 482 | 21% | 85 | 2 |
| 26 | Blaziken | Fire / Fighting | 165 | 6.9 | 1462 | ±45 | 41% ±5 | 328 | 134 | 194 | 0 | 1049 | 1124 | 0.93 | 589 | 26% | 0 | 0 |
| 27 | Scyther | Bug / Flying | 145 | 7.2 | 1448 | ±45 | 41% ±5 | 308 | 127 | 181 | 0 | 962 | 1085 | 0.89 | 483 | 22% | 0 | 1 |
| 28 | Tinkaton | Fairy / Steel | 160 | 6.5 | 1439 | ±47 | 40% ±6 | 288 | 116 | 172 | 0 | 824 | 874 | 0.94 | 533 | 24% | 0 | 0 |
| 29 | Ampharos | Electric | 165 | 5.0 | 1433 | ±46 | 36% ±5 | 296 | 107 | 189 | 0 | 633 | 936 | 0.68 | 397 | 19% | 0 | 3 |
| 30 | Weavile | Dark / Ice | 150 | 8.0 | 1432 | ±53 | 42% ±6 | 224 | 94 | 130 | 0 | 755 | 754 | 1.00 | 563 | 26% | 0 | 0 |
| 31 | Charmander | Fire | 121 | 6.2 | 1423 | ±46 | 38% ±6 | 292 | 112 | 180 | 0 | 768 | 1184 | 0.65 | 531 | 25% | 0 | 0 |
| 32 | Alakazam | Psychic | 149 | 7.7 | 1417 | ±48 | 40% ±6 | 256 | 102 | 154 | 0 | 752 | 872 | 0.86 | 449 | 21% | 0 | 0 |
| 33 | Cubone | Ground | 145 | 5.6 | 1417 | ±49 | 40% ±6 | 264 | 105 | 159 | 0 | 596 | 904 | 0.66 | 446 | 21% | 0 | 0 |
| 34 | Sneasel | Dark / Ice | 140 | 7.8 | 1406 | ±49 | 47% ±6 | 252 | 119 | 133 | 0 | 725 | 872 | 0.83 | 516 | 23% | 0 | 3 |
| 35 | Lucario | Fighting / Steel | 152 | 6.8 | 1402 | ±53 | 37% ±6 | 220 | 82 | 138 | 0 | 653 | 777 | 0.84 | 490 | 23% | 0 | 1 |
| 36 | Pikachu | Electric | 133 | 7.5 | 1395 | ±48 | 39% ±6 | 268 | 104 | 164 | 0 | 907 | 1053 | 0.86 | 529 | 25% | 0 | 0 |
| 37 | Voltorb | Electric | 147 | 8.2 | 1391 | ±48 | 34% ±6 | 276 | 95 | 181 | 0 | 647 | 941 | 0.69 | 435 | 21% | 0 | 3 |
| 38 | Bulbasaur | Grass / Poison | 141 | 5.6 | 1376 | ±53 | 39% ±6 | 232 | 90 | 142 | 0 | 591 | 884 | 0.67 | 499 | 23% | 31 | 0 |

### Lectura rápida

- Mejor contribución: **Groudon** (1604). Peor: **Bulbasaur** (1376).
- Cobertura: cada especie apareció entre **216** y **336** partidas. Por debajo de ~50 apariciones el rating es provisional; sube `--pairs` o `--seeds` antes de nerfear o buffar.
- **Por encima de la media con significación**: Groudon, Ho-Oh, Arceus, Suicune, Moltres, Rayquaza, Articuno, Darkrai, Mewtwo.
- **Por debajo de la media con significación**: Scyther, Tinkaton, Ampharos, Weavile, Charmander, Alakazam, Cubone, Sneasel, Lucario, Pikachu, Voltorb, Bulbasaur.
- **Daño sin impacto**: Donphan (31% del daño, 1475 rating). Revisar si su daño es disperso, tarde o no convierte en KOs.
- **Soporte**: Mew (376 PV/partida, 1485 rating), Ho-Oh (340 PV/partida, 1604 rating), Kyogre (258 PV/partida, 1543 rating), Scizor (180 PV/partida, 1492 rating), Celebi (85 PV/partida, 1472 rating).
- **Más muertes por partida**: Charmander (4.1), Pikachu (3.9), Bulbasaur (3.8), Scizor (3.6), Lucario (3.5).

## Sinergias por pareja

Parejas que aparecieron al menos **8** veces. `Lift` es la diferencia entre el winrate de la pareja y la media de los winrates brutos de sus dos miembros; positivo sugiere sinergia, negativo solapamiento o anti-sinergia. Es una señal exploratoria, no una prueba causal.

| Pareja | Winrate | Partidas | Lift |
| --- | ---: | ---: | ---: |
| Zapdos + Groudon | 100% | 8 | +46 pts |
| Bulbasaur + Gyarados | 100% | 8 | +54 pts |
| Articuno + Arceus | 100% | 8 | +42 pts |
| Moltres + Ho-Oh | 95% | 20 | +34 pts |
| Tyranitar + Greninja | 94% | 16 | +41 pts |
| Mewtwo + Arceus | 92% | 24 | +32 pts |
| Kyogre + Groudon | 92% | 24 | +33 pts |
| Mewtwo + Groudon | 92% | 12 | +34 pts |
| Ho-Oh + Groudon | 88% | 16 | +28 pts |
| Suicune + Greninja | 88% | 32 | +28 pts |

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
