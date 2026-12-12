# Balance 4v4 simulado

> Generado el 2026-12-12 a partir de `5db009b`. Se regenera con `pnpm balance:teams`. Motor real de `scripts/sim-headless.ts`, sin PlayCanvas, GPU ni audio.

## Metodología

- **4v4 real**: 8 bots, mismos spawns, colisiones, cooldowns, respawn, curación, control y límite de tiempo que `Game`.
- Partidas completas de hasta **300 s** en modo **tdm** con 15 KOs por equipo.
- **Muestreo aleatorio**: cada emparejamiento sortea 4 especies distintas por equipo, así cada especie aparece con compañeros variados y se puede aislar su aporte.
- Cada emparejamiento se juega en las **dos orientaciones de spawn** y con **2 semillas** reproducibles.
- Bots **expert** e instinto común **proteccion** para todos. El instinto es un eje aparte: repetir con `--common impulso` y `--common regeneracion`.
- **Rating**: regresión logística con efecto de lado. θ es la contribución marginal de la especie en log-odds; el rating la escala a Elo (1500 + θ · 173.7). 100 puntos ≈ 64 % en un intercambio equilibrado.
- Limitaciones: los bots no juegan como humanos; el arnés no genera los colliders de árboles/rocas ni simula objetos recogibles, así que el valor de áreas, escondites y pociones está subestimado. Las partidas acaban por límite de tiempo o por 15 KOs, no por una partida de lobby completa.

Partidas jugadas: **1280** (1280 decididas, 0 empates) · Duración media: **108.1 s** · KOs por partida: **25.5** · Marcador medio por equipo: **12.7** · Tiempo de pared: **1403.5 s**.

Finalizadas por KO: **1279** · por tiempo: **1**. Si la mayoría acaba por tiempo, el resultado depende del límite elegido y conviene repetir la tanda con 180/300/480 s.

Sesgo de lado: el primer equipo del mapa (`red`) gana **50%** de 1280 partidas (634 victorias). Al jugar las dos orientaciones, el sesgo se cancela en las comparaciones, pero una desviación grande avisa de un problema de mapa o de spawns.

## Contribución por especie en 4v4

Ordenado por rating. `±95%` es el margen del intervalo del 95 % del rating (1,96 × error estándar), no del winrate. `Winrate` es el resultado bruto del equipo cuando la especie está presente; está confundido por los compañeros, así que la columna que decide es `Rating`. `% daño` es la cuota media del daño total de su equipo. `Sin daño` cuenta partidas en las que no hizo ningún daño.

| # | Pokémon | Tipos | PV | Vel | Rating | ±95% | Winrate (IC95) | Partidas | Gana | Pierde | Empata | KOs | Muertes | K/D | Daño/partida | % daño | Curación/partida | Sin daño |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Suicune | Water | 157 | 6.6 | 1584 | ±44 | 62% ±5 | 296 | 184 | 112 | 0 | 1201 | 853 | 1.41 | 701 | 30% | 0 | 0 |
| 2 | Groudon | Ground | 175 | 5.6 | 1580 | ±48 | 57% ±6 | 248 | 142 | 106 | 0 | 867 | 661 | 1.31 | 692 | 28% | 0 | 0 |
| 3 | Greninja | Water / Dark | 153 | 7.4 | 1575 | ±45 | 59% ±6 | 280 | 164 | 116 | 0 | 1059 | 878 | 1.21 | 682 | 29% | 0 | 0 |
| 4 | Moltres | Fire / Flying | 165 | 6.9 | 1575 | ±46 | 61% ±6 | 284 | 174 | 110 | 0 | 972 | 835 | 1.16 | 625 | 26% | 0 | 0 |
| 5 | Arceus | Normal | 195 | 7.0 | 1565 | ±49 | 58% ±6 | 248 | 143 | 105 | 0 | 844 | 621 | 1.36 | 634 | 27% | 0 | 1 |
| 6 | Raikou | Electric | 165 | 7.7 | 1561 | ±48 | 58% ±6 | 248 | 145 | 103 | 0 | 781 | 691 | 1.13 | 613 | 26% | 0 | 0 |
| 7 | Kyogre | Water | 147 | 5.5 | 1557 | ±46 | 60% ±6 | 264 | 158 | 106 | 0 | 671 | 873 | 0.77 | 465 | 20% | 255 | 0 |
| 8 | Rayquaza | Dragon / Flying | 173 | 7.3 | 1557 | ±43 | 56% ±5 | 312 | 174 | 138 | 0 | 1269 | 922 | 1.38 | 712 | 30% | 0 | 0 |
| 9 | Gyarados | Water / Flying | 165 | 6.0 | 1548 | ±46 | 56% ±6 | 284 | 159 | 125 | 0 | 1060 | 836 | 1.27 | 705 | 30% | 0 | 0 |
| 10 | Articuno | Ice / Flying | 165 | 6.8 | 1548 | ±43 | 53% ±6 | 300 | 159 | 141 | 0 | 829 | 861 | 0.96 | 530 | 23% | 0 | 0 |
| 11 | Ho-Oh | Fire / Flying | 169 | 6.7 | 1544 | ±43 | 55% ±5 | 336 | 184 | 152 | 0 | 876 | 1078 | 0.81 | 477 | 21% | 335 | 0 |
| 12 | Darkrai | Dark | 155 | 7.6 | 1544 | ±44 | 56% ±6 | 288 | 160 | 128 | 0 | 1004 | 879 | 1.14 | 596 | 26% | 60 | 0 |
| 13 | Onix | Rock / Ground | 135 | 5.6 | 1531 | ±43 | 55% ±6 | 296 | 164 | 132 | 0 | 922 | 958 | 0.96 | 650 | 27% | 0 | 1 |
| 14 | Mewtwo | Psychic | 181 | 7.8 | 1522 | ±45 | 55% ±6 | 280 | 154 | 126 | 0 | 937 | 870 | 1.08 | 605 | 26% | 0 | 0 |
| 15 | Mew | Psychic | 169 | 6.9 | 1513 | ±49 | 53% ±6 | 236 | 124 | 112 | 0 | 392 | 742 | 0.53 | 272 | 13% | 388 | 0 |
| 16 | Lugia | Psychic / Flying | 181 | 7.5 | 1508 | ±51 | 50% ±7 | 220 | 110 | 110 | 0 | 543 | 555 | 0.98 | 419 | 18% | 0 | 0 |
| 17 | Ampharos | Electric | 165 | 5.0 | 1505 | ±44 | 47% ±6 | 296 | 138 | 158 | 0 | 695 | 919 | 0.76 | 422 | 18% | 0 | 2 |
| 18 | Tyranitar | Rock / Dark | 175 | 4.5 | 1499 | ±48 | 48% ±6 | 256 | 124 | 132 | 0 | 714 | 806 | 0.89 | 550 | 24% | 0 | 0 |
| 19 | Zapdos | Electric / Flying | 165 | 7.6 | 1499 | ±50 | 50% ±6 | 232 | 116 | 116 | 0 | 809 | 654 | 1.24 | 616 | 26% | 0 | 0 |
| 20 | Alakazam | Psychic | 153 | 7.7 | 1498 | ±45 | 50% ±6 | 256 | 127 | 129 | 0 | 845 | 815 | 1.04 | 522 | 23% | 0 | 0 |
| 21 | Dragonite | Dragon / Flying | 175 | 5.8 | 1498 | ±44 | 53% ±6 | 288 | 152 | 136 | 0 | 930 | 865 | 1.08 | 605 | 26% | 0 | 0 |
| 22 | Squirtle | Water | 126 | 5.6 | 1497 | ±44 | 50% ±6 | 276 | 137 | 139 | 0 | 1068 | 974 | 1.10 | 628 | 27% | 0 | 0 |
| 23 | Gengar | Ghost / Poison | 131 | 7.4 | 1487 | ±45 | 50% ±6 | 268 | 134 | 134 | 0 | 880 | 929 | 0.95 | 554 | 24% | 36 | 0 |
| 24 | Celebi | Psychic / Grass | 191 | 7.4 | 1481 | ±46 | 50% ±6 | 260 | 131 | 129 | 0 | 808 | 715 | 1.13 | 521 | 23% | 87 | 0 |
| 25 | Scizor | Bug / Steel | 145 | 5.8 | 1480 | ±46 | 47% ±6 | 284 | 134 | 150 | 0 | 1049 | 1053 | 1.00 | 657 | 28% | 175 | 0 |
| 26 | Weavile | Dark / Ice | 150 | 8.0 | 1478 | ±52 | 45% ±6 | 224 | 100 | 124 | 0 | 845 | 740 | 1.14 | 630 | 28% | 0 | 1 |
| 27 | Entei | Fire | 175 | 7.2 | 1474 | ±51 | 49% ±7 | 216 | 105 | 111 | 0 | 719 | 672 | 1.07 | 679 | 29% | 0 | 0 |
| 28 | Donphan | Ground | 165 | 4.8 | 1470 | ±50 | 47% ±6 | 236 | 110 | 126 | 0 | 847 | 740 | 1.14 | 672 | 30% | 0 | 0 |
| 29 | Blaziken | Fire / Fighting | 165 | 6.9 | 1464 | ±42 | 40% ±5 | 328 | 132 | 196 | 0 | 1041 | 1122 | 0.93 | 584 | 26% | 0 | 0 |
| 30 | Cubone | Ground | 149 | 5.6 | 1459 | ±46 | 44% ±6 | 264 | 117 | 147 | 0 | 715 | 933 | 0.77 | 538 | 24% | 0 | 0 |
| 31 | Sneasel | Dark / Ice | 145 | 7.8 | 1454 | ±47 | 50% ±6 | 252 | 126 | 126 | 0 | 843 | 894 | 0.94 | 579 | 25% | 0 | 0 |
| 32 | Tinkaton | Fairy / Steel | 160 | 6.5 | 1450 | ±45 | 43% ±6 | 288 | 123 | 165 | 0 | 856 | 892 | 0.96 | 561 | 25% | 0 | 0 |
| 33 | Pikachu | Electric | 137 | 7.5 | 1443 | ±45 | 44% ±6 | 268 | 117 | 151 | 0 | 932 | 1013 | 0.92 | 568 | 26% | 0 | 0 |
| 34 | Voltorb | Electric | 151 | 8.2 | 1424 | ±46 | 38% ±6 | 276 | 106 | 170 | 0 | 697 | 901 | 0.77 | 496 | 22% | 0 | 1 |
| 35 | Scyther | Bug / Flying | 150 | 7.2 | 1417 | ±44 | 37% ±5 | 308 | 113 | 195 | 0 | 938 | 1073 | 0.87 | 503 | 22% | 0 | 2 |
| 36 | Charmander | Fire | 127 | 6.2 | 1409 | ±45 | 37% ±5 | 292 | 107 | 185 | 0 | 765 | 1169 | 0.65 | 530 | 24% | 0 | 1 |
| 37 | Lucario | Fighting / Steel | 157 | 6.8 | 1404 | ±51 | 38% ±6 | 220 | 84 | 136 | 0 | 745 | 741 | 1.01 | 556 | 25% | 0 | 1 |
| 38 | Bulbasaur | Grass / Poison | 141 | 5.6 | 1396 | ±50 | 38% ±6 | 232 | 89 | 143 | 0 | 621 | 856 | 0.73 | 512 | 23% | 28 | 0 |

### Lectura rápida

- Mejor contribución: **Suicune** (1584). Peor: **Bulbasaur** (1396).
- Cobertura: cada especie apareció entre **216** y **336** partidas. Por debajo de ~50 apariciones el rating es provisional; sube `--pairs` o `--seeds` antes de nerfear o buffar.
- **Por encima de la media con significación**: Suicune, Groudon, Greninja, Moltres, Arceus, Raikou, Kyogre, Rayquaza, Gyarados, Articuno, Ho-Oh.
- **Por debajo de la media con significación**: Tinkaton, Pikachu, Voltorb, Scyther, Charmander, Lucario, Bulbasaur.
- **Soporte**: Mew (388 PV/partida, 1513 rating), Ho-Oh (335 PV/partida, 1544 rating), Kyogre (255 PV/partida, 1557 rating), Scizor (175 PV/partida, 1480 rating), Celebi (87 PV/partida, 1481 rating).
- **Más muertes por partida**: Charmander (4.0), Pikachu (3.8), Scizor (3.7), Bulbasaur (3.7), Sneasel (3.5).

## Sinergias por pareja

Parejas que aparecieron al menos **8** veces. `Lift` es la diferencia entre el winrate de la pareja y la media de los winrates brutos de sus dos miembros; positivo sugiere sinergia, negativo solapamiento o anti-sinergia. Es una señal exploratoria, no una prueba causal.

| Pareja | Winrate | Partidas | Lift |
| --- | ---: | ---: | ---: |
| Gyarados + Moltres | 88% | 24 | +29 pts |
| Scizor + Kyogre | 88% | 8 | +34 pts |
| Darkrai + Greninja | 88% | 16 | +30 pts |
| Zapdos + Groudon | 88% | 8 | +34 pts |
| Bulbasaur + Gyarados | 88% | 8 | +40 pts |
| Suicune + Ho-Oh | 88% | 16 | +29 pts |
| Raikou + Darkrai | 86% | 28 | +29 pts |
| Moltres + Suicune | 84% | 32 | +23 pts |
| Raikou + Lugia | 83% | 12 | +29 pts |
| Sneasel + Celebi | 83% | 12 | +33 pts |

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
