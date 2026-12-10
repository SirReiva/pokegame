# Tabla de daño por Pokémon y ataque

> Generado automáticamente por `node scripts/generate-damage-matrix.mjs` a partir de `abilities.ts`, `pokedex.ts`, `combat.ts`, `typeChart.ts` y el manifiesto de sprites. No editar a mano.

## Cómo leer las tablas

- **Agrupación**: una sección por Pokémon atacante y una fila por rival. Cada columna es uno de sus cuatro ataques.
- **Celda**: daño esperado de un lanzamiento completo y, al lado, la efectividad de ese tipo contra el rival.
- **Daño esperado**: nivel 50, IV 31, EV 0, naturaleza neutra, sin buffs, random medio 0,925, crítico 1/24 (×1,05). STAB ×1,05 incluido.
- **Áreas**: se valoran con el rival en el centro (100 %). En el borde el daño radial baja hasta `radialMinDamage`.
- **Áreas `overTime`**: el total suma todos los ticks (`ceil(duración / intervalo)`) con potencia por tick = `power × intervalo`. El `+2` de la fórmula se cobra una sola vez por objetivo y lanzamiento.
- **Estado**: la habilidad no hace daño. El estado se aplica aunque el tipo sea poco eficaz.
- **—**: el rival es el propio atacante (no se calcula el mirror).
- **Mediana**: valor central del daño esperado contra los 24 rivales (con un número par, media de los dos centrales). La fila de efectividad mediana resume el matchup típico del ataque.
- Son una **cota superior**: suponen que la habilidad conecta y que el rival no esquiva ni sale del área.

**Efectividades**: ×0,85 inmune · ×0,95 resiste · ×1 neutro · ×1,05 débil. Contra dos tipos se multiplican: ×0,90 doble resistencia · ×1,10 doble debilidad.

## Índice

- [Pikachu](#pikachu)
- [Alakazam](#alakazam)
- [Voltorb](#voltorb)
- [Cubone](#cubone)
- [Gengar](#gengar)
- [Bulbasaur](#bulbasaur)
- [Charmander](#charmander)
- [Squirtle](#squirtle)
- [Lucario](#lucario)
- [Greninja](#greninja)
- [Articuno](#articuno)
- [Zapdos](#zapdos)
- [Moltres](#moltres)
- [Dragonite](#dragonite)
- [Ampharos](#ampharos)
- [Scizor](#scizor)
- [Sneasel](#sneasel)
- [Weavile](#weavile)
- [Mewtwo](#mewtwo)
- [Mew](#mew)
- [Scyther](#scyther)
- [Donphan](#donphan)
- [Tyranitar](#tyranitar)
- [Onix](#onix)
- [Groudon](#groudon)
- [Celebi](#celebi)
- [Blaziken](#blaziken)
- [Lugia](#lugia)
- [Ho-Oh](#ho-oh)
- [Gyarados](#gyarados)
- [Raikou](#raikou)
- [Entei](#entei)
- [Suicune](#suicune)
- [Kyogre](#kyogre)
- [Rayquaza](#rayquaza)
- [Arceus](#arceus)
- [Darkrai](#darkrai)
- [Tinkaton](#tinkaton)

## Pikachu

Tipos: **Electric** · HP 133 · Atk 81 · Def 72 · SpA 78 · SpD 76 · Vel 110

| Rival | Básica: Chispazo<br>Electric · Esp · Pot 55 | Habilidad 1: Ataque Rápido<br>Normal · Fís · Pot 60 | Habilidad 2: Impactrueno<br>Electric · Esp · Pot 94 | Definitiva: Rayo<br>Electric · Esp · Pot 160 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 19 ×0,95 | 25 ×1 | 33 ×0,95 | 57 ×0,95 |
| Charmander | 25 ×1 | 30 ×1 | 43 ×1 | 73 ×1 |
| Squirtle | 24 ×1,05 | 23 ×1 | 39 ×1,05 | 67 ×1,05 |
| Gengar | 19 ×1 | 21 ×0,85 | 33 ×1 | 56 ×1 |
| Voltorb | 20 ×0,95 | 24 ×1 | 34 ×0,95 | 57 ×0,95 |
| Eevee | 23 ×1 | 29 ×1 | 37 ×1 | 64 ×1 |
| Donphan | 20 ×0,85 | 15 ×1 | 33 ×0,85 | 56 ×0,85 |
| Lucario | 21 ×1 | 20 ×0,95 | 35 ×1 | 60 ×1 |
| Greninja | 19 ×1,05 | 23 ×1 | 34 ×1,05 | 58 ×1,05 |
| Mewtwo | 17 ×1 | 19 ×1 | 29 ×1 | 49 ×1 |
| Mew | 16 ×1 | 18 ×1 | 28 ×1 | 47 ×1 |
| Onix | 20 ×0,85 | 10 ×0,95 | 33 ×0,85 | 56 ×0,85 |
| Scyther | 18 ×1,05 | 21 ×1 | 33 ×1,05 | 55 ×1,05 |
| Gyarados | 16 ×1,10 | 22 ×1 | 28 ×1,10 | 49 ×1,10 |
| Tyranitar | 15 ×1 | 15 ×0,95 | 26 ×1 | 45 ×1 |
| Articuno | 13 ×1,05 | 17 ×1 | 24 ×1,05 | 38 ×1,05 |
| Zapdos | 16 ×1,00 | 20 ×1 | 28 ×1,00 | 48 ×1,00 |
| Moltres | 17 ×1,05 | 20 ×1 | 31 ×1,05 | 53 ×1,05 |
| Raikou | 15 ×0,95 | 22 ×1 | 26 ×0,95 | 44 ×0,95 |
| Entei | 18 ×1 | 19 ×1 | 32 ×1 | 53 ×1 |
| Suicune | 16 ×1,05 | 16 ×1 | 29 ×1,05 | 49 ×1,05 |
| Lugia | 11 ×1,05 | 14 ×1 | 18 ×1,05 | 32 ×1,05 |
| Ho-Oh | 12 ×1,05 | 20 ×1 | 19 ×1,05 | 34 ×1,05 |
| Celebi | 13 ×0,95 | 16 ×1 | 23 ×0,95 | 38 ×0,95 |
| Kyogre | 15 ×1,05 | 22 ×1 | 27 ×1,05 | 47 ×1,05 |
| Groudon | 14 ×0,85 | 13 ×1 | 24 ×0,85 | 41 ×0,85 |
| Rayquaza | 16 ×1,00 | 20 ×1 | 29 ×1,00 | 50 ×1,00 |
| Zangoose | 24 ×1 | 25 ×1 | 39 ×1 | 67 ×1 |
| Cubone | 21 ×0,85 | 17 ×1 | 34 ×0,85 | 58 ×0,85 |
| Dragonite | 14 ×1,00 | 17 ×1 | 25 ×1,00 | 44 ×1,00 |
| Sneasel | 18 ×1 | 25 ×1 | 32 ×1 | 53 ×1 |
| Garchomp | 19 ×0,81 | 25 ×1 | 31 ×0,81 | 54 ×0,81 |
| Absol | 24 ×1 | 25 ×1 | 39 ×1 | 67 ×1 |
| Alakazam | 16 ×1 | 25 ×1 | 28 ×1 | 47 ×1 |
| Milotic | 25 ×1,05 | 25 ×1 | 40 ×1,05 | 70 ×1,05 |
| Gardevoir | 24 ×1 | 25 ×1 | 39 ×1 | 67 ×1 |
| Flygon | 19 ×0,81 | 25 ×1 | 31 ×0,81 | 54 ×0,81 |
| Arceus | 14 ×1 | 16 ×1 | 25 ×1 | 42 ×1 |
| Mimikyu | 24 ×1 | 21 ×0,85 | 39 ×1 | 67 ×1 |
| Tinkaton | 15 ×1 | 20 ×0,95 | 25 ×1 | 43 ×1 |
| Scizor | 18 ×1 | 16 ×0,95 | 32 ×1 | 53 ×1 |
| Darkrai | 16 ×1 | 18 ×1 | 28 ×1 | 47 ×1 |
| Aggron | 24 ×1 | 22 ×0,90 | 39 ×1 | 67 ×1 |
| Ampharos | 14 ×0,95 | 19 ×1 | 24 ×0,95 | 42 ×0,95 |
| Haxorus | 22 ×0,95 | 25 ×1 | 37 ×0,95 | 63 ×0,95 |
| Skarmory | 25 ×1,05 | 23 ×0,95 | 40 ×1,05 | 70 ×1,05 |
| Steelix | 20 ×0,85 | 23 ×0,95 | 33 ×0,85 | 56 ×0,85 |
| Zygarde | 19 ×0,81 | 25 ×1 | 31 ×0,81 | 54 ×0,81 |
| Giratina | 22 ×0,95 | 21 ×0,85 | 37 ×0,95 | 63 ×0,95 |
| Weavile | 17 ×1 | 24 ×1 | 30 ×1 | 51 ×1 |
| Blaziken | 18 ×1 | 21 ×1 | 32 ×1 | 53 ×1 |
| Braixen | 24 ×1 | 25 ×1 | 39 ×1 | 67 ×1 |
| **Mediana de daño** | 18 | 21 | 32 | 54 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Alakazam

Tipos: **Psychic** · HP 149 · Atk 70 · Def 82 · SpA 145 · SpD 115 · Vel 130

| Rival | Básica: Psicorrayo<br>Psychic · Esp · Pot 56 | Habilidad 1: Hipnosis<br>Psychic · Esp · Pot 0 | Habilidad 2: Onda Vasta<br>Fighting · Esp · Pot 105 | Definitiva: Premonición<br>Psychic · Esp · Pot 130 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 39 ×1,05 | Estado | 66 ×0,95 | 94 ×1,05 |
| Charmander | 48 ×1 | Estado | 85 ×1 | 110 ×1 |
| Squirtle | 42 ×1 | Estado | 74 ×1 | 96 ×1 |
| Pikachu | 47 ×1 | Estado | 83 ×1 | 107 ×1 |
| Gengar | 38 ×1,05 | Estado | 53 ×0,81 | 90 ×1,05 |
| Voltorb | 39 ×1 | Estado | 72 ×1 | 92 ×1 |
| Eevee | 42 ×1 | Estado | 77 ×1,05 | 95 ×1 |
| Donphan | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Lucario | 37 ×1,00 | Estado | 73 ×1,05 | 89 ×1,00 |
| Greninja | 31 ×0,85 | Estado | 68 ×1,05 | 72 ×0,85 |
| Mewtwo | 30 ×0,95 | Estado | 54 ×0,95 | 70 ×0,95 |
| Mew | 29 ×0,95 | Estado | 52 ×0,95 | 67 ×0,95 |
| Onix | 44 ×1 | Estado | 81 ×1,05 | 101 ×1 |
| Scyther | 35 ×1 | Estado | 55 ×0,90 | 80 ×1 |
| Gyarados | 29 ×1 | Estado | 49 ×0,95 | 68 ×1 |
| Tyranitar | 24 ×0,85 | Estado | 57 ×1,10 | 57 ×0,85 |
| Articuno | 25 ×1 | Estado | 43 ×1,00 | 56 ×1 |
| Zapdos | 32 ×1 | Estado | 54 ×0,95 | 74 ×1 |
| Moltres | 34 ×1 | Estado | 57 ×0,95 | 77 ×1 |
| Raikou | 31 ×1 | Estado | 55 ×1 | 71 ×1 |
| Entei | 35 ×1 | Estado | 62 ×1 | 80 ×1 |
| Suicune | 31 ×1 | Estado | 55 ×1 | 71 ×1 |
| Lugia | 19 ×0,95 | Estado | 33 ×0,90 | 44 ×0,95 |
| Ho-Oh | 22 ×1 | Estado | 36 ×0,95 | 50 ×1 |
| Celebi | 25 ×0,95 | Estado | 45 ×0,95 | 57 ×0,95 |
| Kyogre | 29 ×1 | Estado | 52 ×1 | 67 ×1 |
| Groudon | 32 ×1 | Estado | 57 ×1 | 74 ×1 |
| Rayquaza | 34 ×1 | Estado | 57 ×0,95 | 77 ×1 |
| Zangoose | 44 ×1 | Estado | 81 ×1,05 | 101 ×1 |
| Cubone | 45 ×1 | Estado | 80 ×1 | 103 ×1 |
| Dragonite | 29 ×1 | Estado | 49 ×0,95 | 68 ×1 |
| Sneasel | 29 ×0,85 | Estado | 68 ×1,10 | 68 ×0,85 |
| Garchomp | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Absol | 37 ×0,85 | Estado | 81 ×1,05 | 85 ×0,85 |
| Milotic | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Gardevoir | 41 ×0,95 | Estado | 70 ×0,90 | 95 ×0,95 |
| Flygon | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Arceus | 27 ×1 | Estado | 51 ×1,05 | 63 ×1 |
| Mimikyu | 44 ×1 | Estado | 62 ×0,81 | 101 ×1 |
| Tinkaton | 26 ×0,95 | Estado | 49 ×1,00 | 61 ×0,95 |
| Scizor | 33 ×0,95 | Estado | 61 ×1,00 | 76 ×0,95 |
| Darkrai | 26 ×0,85 | Estado | 57 ×1,05 | 60 ×0,85 |
| Aggron | 41 ×0,95 | Estado | 85 ×1,10 | 95 ×0,95 |
| Ampharos | 29 ×1 | Estado | 52 ×1 | 68 ×1 |
| Haxorus | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Skarmory | 41 ×0,95 | Estado | 77 ×1,00 | 95 ×0,95 |
| Steelix | 41 ×0,95 | Estado | 81 ×1,05 | 95 ×0,95 |
| Zygarde | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| Giratina | 44 ×1 | Estado | 66 ×0,85 | 101 ×1 |
| Weavile | 28 ×0,85 | Estado | 66 ×1,10 | 65 ×0,85 |
| Blaziken | 36 ×1,05 | Estado | 62 ×1 | 84 ×1,05 |
| Braixen | 44 ×1 | Estado | 78 ×1 | 101 ×1 |
| **Mediana de daño** | 36 | — | 64 | 82 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Voltorb

Tipos: **Electric** · HP 147 · Atk 56 · Def 88 · SpA 85 · SpD 88 · Vel 120

| Rival | Básica: Chispa<br>Electric · Fís · Pot 112 | Habilidad 1: Rollout<br>Normal · Fís · Pot 124 | Habilidad 2: Onda Trueno<br>Electric · Esp · Pot 0 | Definitiva: Explosión<br>Electric · Esp · Pot 230 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 32 ×0,95 | 37 ×1 | Estado | 88 ×0,95 |
| Charmander | 39 ×1 | 42 ×1 | Estado | 114 ×1 |
| Squirtle | 30 ×1,05 | 32 ×1 | Estado | 105 ×1,05 |
| Pikachu | 36 ×0,95 | 40 ×1 | Estado | 105 ×0,95 |
| Gengar | 34 ×1 | 31 ×0,85 | Estado | 89 ×1 |
| Eevee | 38 ×1 | 41 ×1 | Estado | 99 ×1 |
| Donphan | 16 ×0,85 | 21 ×1 | Estado | 89 ×0,85 |
| Lucario | 28 ×1 | 28 ×0,95 | Estado | 93 ×1 |
| Greninja | 30 ×1,05 | 32 ×1 | Estado | 92 ×1,05 |
| Mewtwo | 25 ×1 | 26 ×1 | Estado | 77 ×1 |
| Mew | 24 ×1 | 25 ×1 | Estado | 73 ×1 |
| Onix | 11 ×0,85 | 14 ×0,95 | Estado | 89 ×0,85 |
| Scyther | 28 ×1,05 | 29 ×1 | Estado | 89 ×1,05 |
| Gyarados | 30 ×1,10 | 30 ×1 | Estado | 77 ×1,10 |
| Tyranitar | 22 ×1 | 21 ×0,95 | Estado | 70 ×1 |
| Articuno | 24 ×1,05 | 24 ×1 | Estado | 60 ×1,05 |
| Zapdos | 25 ×1,00 | 28 ×1 | Estado | 76 ×1,00 |
| Moltres | 27 ×1,05 | 27 ×1 | Estado | 82 ×1,05 |
| Raikou | 27 ×0,95 | 31 ×1 | Estado | 69 ×0,95 |
| Entei | 25 ×1 | 26 ×1 | Estado | 85 ×1 |
| Suicune | 23 ×1,05 | 24 ×1 | Estado | 76 ×1,05 |
| Lugia | 18 ×1,05 | 20 ×1 | Estado | 51 ×1,05 |
| Ho-Oh | 27 ×1,05 | 28 ×1 | Estado | 53 ×1,05 |
| Celebi | 20 ×0,95 | 23 ×1 | Estado | 60 ×0,95 |
| Kyogre | 29 ×1,05 | 30 ×1 | Estado | 73 ×1,05 |
| Groudon | 14 ×0,85 | 19 ×1 | Estado | 65 ×0,85 |
| Rayquaza | 25 ×1,00 | 28 ×1 | Estado | 78 ×1,00 |
| Zangoose | 34 ×1 | 37 ×1 | Estado | 105 ×1 |
| Cubone | 19 ×0,85 | 24 ×1 | Estado | 91 ×0,85 |
| Dragonite | 22 ×1,00 | 24 ×1 | Estado | 69 ×1,00 |
| Sneasel | 34 ×1 | 37 ×1 | Estado | 85 ×1 |
| Garchomp | 27 ×0,81 | 37 ×1 | Estado | 84 ×0,81 |
| Absol | 34 ×1 | 37 ×1 | Estado | 105 ×1 |
| Alakazam | 33 ×1 | 36 ×1 | Estado | 73 ×1 |
| Milotic | 35 ×1,05 | 37 ×1 | Estado | 110 ×1,05 |
| Gardevoir | 34 ×1 | 37 ×1 | Estado | 105 ×1 |
| Flygon | 27 ×0,81 | 37 ×1 | Estado | 84 ×0,81 |
| Arceus | 22 ×1 | 23 ×1 | Estado | 65 ×1 |
| Mimikyu | 34 ×1 | 31 ×0,85 | Estado | 105 ×1 |
| Tinkaton | 28 ×1 | 28 ×0,95 | Estado | 67 ×1 |
| Scizor | 23 ×1 | 22 ×0,95 | Estado | 85 ×1 |
| Darkrai | 24 ×1 | 25 ×1 | Estado | 73 ×1 |
| Aggron | 34 ×1 | 33 ×0,90 | Estado | 105 ×1 |
| Ampharos | 23 ×0,95 | 26 ×1 | Estado | 66 ×0,95 |
| Haxorus | 32 ×0,95 | 37 ×1 | Estado | 99 ×0,95 |
| Skarmory | 35 ×1,05 | 35 ×0,95 | Estado | 110 ×1,05 |
| Steelix | 28 ×0,85 | 35 ×0,95 | Estado | 89 ×0,85 |
| Zygarde | 27 ×0,81 | 37 ×1 | Estado | 84 ×0,81 |
| Giratina | 32 ×0,95 | 31 ×0,85 | Estado | 99 ×0,95 |
| Weavile | 32 ×1 | 34 ×1 | Estado | 79 ×1 |
| Blaziken | 27 ×1 | 29 ×1 | Estado | 85 ×1 |
| Braixen | 34 ×1 | 37 ×1 | Estado | 105 ×1 |
| **Mediana de daño** | 28 | 30 | — | 85 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Cubone

Tipos: **Ground** · HP 145 · Atk 96 · Def 125 · SpA 55 · SpD 78 · Vel 55

| Rival | Básica: Hueso Palo<br>Ground · Fís · Pot 92 | Habilidad 1: Huesomerang<br>Ground · Fís · Pot 58 | Habilidad 2: Golpe Cabeza<br>Normal · Fís · Pot 95 | Definitiva: Terremoto<br>Ground · Fís · Pot 128 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 47 ×1,00 | 29 ×1,00 | 48 ×1 | 65 ×1,00 |
| Charmander | 58 ×1,05 | 37 ×1,05 | 56 ×1 | 80 ×1,05 |
| Squirtle | 42 ×1 | 26 ×1 | 41 ×1 | 57 ×1 |
| Pikachu | 54 ×1,05 | 35 ×1,05 | 52 ×1 | 77 ×1,05 |
| Gengar | 50 ×1,05 | 31 ×1,05 | 40 ×0,85 | 69 ×1,05 |
| Voltorb | 46 ×1,05 | 28 ×1,05 | 43 ×1 | 63 ×1,05 |
| Eevee | 54 ×1 | 34 ×1 | 54 ×1 | 76 ×1 |
| Donphan | 27 ×1 | 17 ×1 | 27 ×1 | 38 ×1 |
| Lucario | 40 ×1,05 | 26 ×1,05 | 37 ×0,95 | 57 ×1,05 |
| Greninja | 42 ×1 | 26 ×1 | 41 ×1 | 57 ×1 |
| Mewtwo | 35 ×1 | 23 ×1 | 35 ×1 | 49 ×1 |
| Mew | 33 ×1 | 22 ×1 | 33 ×1 | 47 ×1 |
| Onix | 19 ×1,05 | 12 ×1,05 | 19 ×0,95 | 28 ×1,05 |
| Scyther | 30 ×0,81 | 20 ×0,81 | 38 ×1 | 42 ×0,81 |
| Gyarados | 33 ×0,85 | 21 ×0,85 | 39 ×1 | 46 ×0,85 |
| Tyranitar | 30 ×1,05 | 18 ×1,05 | 27 ×0,95 | 42 ×1,05 |
| Articuno | 27 ×0,85 | 17 ×0,85 | 32 ×1 | 38 ×0,85 |
| Zapdos | 33 ×0,89 | 21 ×0,89 | 37 ×1 | 45 ×0,89 |
| Moltres | 32 ×0,89 | 21 ×0,89 | 36 ×1 | 45 ×0,89 |
| Raikou | 40 ×1,05 | 26 ×1,05 | 40 ×1 | 57 ×1,05 |
| Entei | 36 ×1,05 | 24 ×1,05 | 35 ×1 | 51 ×1,05 |
| Suicune | 30 ×1 | 19 ×1 | 30 ×1 | 42 ×1 |
| Lugia | 21 ×0,85 | 13 ×0,85 | 25 ×1 | 30 ×0,85 |
| Ho-Oh | 33 ×0,89 | 21 ×0,89 | 37 ×1 | 45 ×0,89 |
| Celebi | 27 ×0,95 | 17 ×0,95 | 29 ×1 | 38 ×0,95 |
| Kyogre | 39 ×1 | 25 ×1 | 39 ×1 | 55 ×1 |
| Groudon | 25 ×1 | 15 ×1 | 24 ×1 | 33 ×1 |
| Rayquaza | 31 ×0,85 | 20 ×0,85 | 37 ×1 | 43 ×0,85 |
| Zangoose | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Dragonite | 26 ×0,85 | 16 ×0,85 | 31 ×1 | 36 ×0,85 |
| Sneasel | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Garchomp | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Absol | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Alakazam | 47 ×1 | 29 ×1 | 46 ×1 | 64 ×1 |
| Milotic | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Gardevoir | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Flygon | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Arceus | 29 ×1 | 18 ×1 | 29 ×1 | 40 ×1 |
| Mimikyu | 48 ×1 | 30 ×1 | 40 ×0,85 | 66 ×1 |
| Tinkaton | 40 ×1,05 | 26 ×1,05 | 37 ×0,95 | 56 ×1,05 |
| Scizor | 31 ×1,00 | 20 ×1,00 | 30 ×0,95 | 44 ×1,00 |
| Darkrai | 33 ×1 | 22 ×1 | 33 ×1 | 47 ×1 |
| Aggron | 52 ×1,10 | 33 ×1,10 | 43 ×0,90 | 72 ×1,10 |
| Ampharos | 36 ×1,05 | 24 ×1,05 | 35 ×1 | 51 ×1,05 |
| Haxorus | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Skarmory | 42 ×0,89 | 26 ×0,89 | 45 ×0,95 | 58 ×0,89 |
| Steelix | 50 ×1,05 | 31 ×1,05 | 45 ×0,95 | 69 ×1,05 |
| Zygarde | 48 ×1 | 30 ×1 | 48 ×1 | 66 ×1 |
| Giratina | 48 ×1 | 30 ×1 | 40 ×0,85 | 66 ×1 |
| Weavile | 45 ×1 | 28 ×1 | 45 ×1 | 63 ×1 |
| Blaziken | 39 ×1,05 | 26 ×1,05 | 38 ×1 | 55 ×1,05 |
| Braixen | 50 ×1,05 | 31 ×1,05 | 48 ×1 | 69 ×1,05 |
| **Mediana de daño** | 40 | 26 | 40 | 57 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Gengar

Tipos: **Ghost / Poison** · HP 131 · Atk 85 · Def 80 · SpA 142 · SpD 95 · Vel 130

| Rival | Básica: Lengüetazo<br>Ghost · Fís · Pot 42 | Habilidad 1: Bola Sombra<br>Ghost · Esp · Pot 56 | Habilidad 2: Bomba Lodo<br>Poison · Esp · Pot 20/s | Definitiva: Come Sueños<br>Ghost · Esp · Pot 74 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 19 ×1 | 38 ×1 | 22 ×1,00 | 51 ×1 |
| Charmander | 24 ×1 | 47 ×1 | 37 ×1 | 61 ×1 |
| Squirtle | 17 ×1 | 40 ×1 | 32 ×1 | 54 ×1 |
| Pikachu | 22 ×1 | 46 ×1 | 37 ×1 | 59 ×1 |
| Voltorb | 17 ×1 | 38 ×1 | 32 ×1 | 51 ×1 |
| Eevee | 19 ×0,85 | 34 ×0,85 | 32 ×1 | 45 ×0,85 |
| Donphan | 12 ×1 | 43 ×1 | 27 ×0,95 | 56 ×1 |
| Lucario | 16 ×1 | 38 ×1 | 21 ×0,85 | 51 ×1 |
| Greninja | 16 ×0,95 | 34 ×0,95 | 27 ×1 | 45 ×0,95 |
| Mewtwo | 14 ×1,05 | 32 ×1,05 | 22 ×1 | 44 ×1,05 |
| Mew | 13 ×1,05 | 31 ×1,05 | 22 ×1 | 40 ×1,05 |
| Onix | 9 ×1 | 43 ×1 | 27 ×0,90 | 56 ×1 |
| Scyther | 15 ×1 | 34 ×1 | 27 ×1 | 46 ×1 |
| Gyarados | 16 ×1 | 29 ×1 | 22 ×1 | 38 ×1 |
| Tyranitar | 11 ×0,95 | 27 ×0,95 | 17 ×0,95 | 36 ×0,95 |
| Articuno | 13 ×1 | 25 ×1 | 17 ×1 | 31 ×1 |
| Zapdos | 14 ×1 | 31 ×1 | 22 ×1 | 42 ×1 |
| Moltres | 14 ×1 | 33 ×1 | 22 ×1 | 44 ×1 |
| Raikou | 16 ×1 | 30 ×1 | 22 ×1 | 39 ×1 |
| Entei | 14 ×1 | 34 ×1 | 27 ×1 | 46 ×1 |
| Suicune | 12 ×1 | 30 ×1 | 22 ×1 | 39 ×1 |
| Lugia | 11 ×1,05 | 22 ×1,05 | 12 ×1 | 27 ×1,05 |
| Ho-Oh | 14 ×1 | 22 ×1 | 12 ×1 | 28 ×1 |
| Celebi | 12 ×1,05 | 27 ×1,05 | 17 ×1,05 | 36 ×1,05 |
| Kyogre | 16 ×1 | 28 ×1 | 22 ×1 | 38 ×1 |
| Groudon | 10 ×1 | 31 ×1 | 17 ×0,95 | 42 ×1 |
| Rayquaza | 14 ×1 | 33 ×1 | 22 ×1 | 44 ×1 |
| Zangoose | 16 ×0,85 | 36 ×0,85 | 32 ×1 | 47 ×0,85 |
| Cubone | 12 ×1 | 44 ×1 | 32 ×0,95 | 58 ×1 |
| Dragonite | 12 ×1 | 29 ×1 | 22 ×1 | 38 ×1 |
| Sneasel | 18 ×0,95 | 32 ×0,95 | 27 ×1 | 43 ×0,95 |
| Garchomp | 19 ×1 | 43 ×1 | 27 ×0,95 | 56 ×1 |
| Absol | 18 ×0,95 | 40 ×0,95 | 32 ×1 | 53 ×0,95 |
| Alakazam | 19 ×1,05 | 31 ×1,05 | 22 ×1 | 40 ×1,05 |
| Milotic | 19 ×1 | 43 ×1 | 32 ×1 | 56 ×1 |
| Gardevoir | 19 ×1,05 | 45 ×1,05 | 32 ×1,05 | 58 ×1,05 |
| Flygon | 19 ×1 | 43 ×1 | 27 ×0,95 | 56 ×1 |
| Arceus | 10 ×0,85 | 22 ×0,85 | 17 ×1 | 29 ×0,85 |
| Mimikyu | 19 ×1,05 | 45 ×1,05 | 27 ×1,00 | 58 ×1,05 |
| Tinkaton | 16 ×1 | 27 ×1 | 12 ×0,89 | 36 ×1 |
| Scizor | 13 ×1 | 34 ×1 | 21 ×0,85 | 46 ×1 |
| Darkrai | 12 ×0,95 | 28 ×0,95 | 22 ×1 | 37 ×0,95 |
| Aggron | 19 ×1 | 43 ×1 | 22 ×0,81 | 56 ×1 |
| Ampharos | 14 ×1 | 29 ×1 | 22 ×1 | 38 ×1 |
| Haxorus | 19 ×1 | 43 ×1 | 32 ×1 | 56 ×1 |
| Skarmory | 19 ×1 | 43 ×1 | 26 ×0,85 | 56 ×1 |
| Steelix | 19 ×1 | 43 ×1 | 22 ×0,81 | 56 ×1 |
| Zygarde | 19 ×1 | 43 ×1 | 27 ×0,95 | 56 ×1 |
| Giratina | 19 ×1,05 | 45 ×1,05 | 27 ×0,95 | 58 ×1,05 |
| Weavile | 17 ×0,95 | 31 ×0,95 | 22 ×1 | 41 ×0,95 |
| Blaziken | 15 ×1 | 34 ×1 | 27 ×1 | 46 ×1 |
| Braixen | 19 ×1 | 43 ×1 | 32 ×1 | 56 ×1 |
| **Mediana de daño** | 16 | 34 | 22 | 46 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Bulbasaur

Tipos: **Grass / Poison** · HP 141 · Atk 73 · Def 80 · SpA 98 · SpD 90 · Vel 65

| Rival | Básica: Látigo Cepa<br>Grass · Esp · Pot 55 | Habilidad 1: Drenadoras<br>Grass · Fís · Pot 0 | Habilidad 2: Hoja Afilada<br>Grass · Esp · Pot 135 | Definitiva: Lluevehojas<br>Grass · Esp · Pot 202 |
| --- | ---: | ---: | ---: | ---: |
| Charmander | 30 ×0,95 | Estado | 73 ×0,95 | 109 ×0,95 |
| Squirtle | 29 ×1,05 | Estado | 71 ×1,05 | 106 ×1,05 |
| Pikachu | 31 ×1 | Estado | 75 ×1 | 112 ×1 |
| Gengar | 23 ×0,95 | Estado | 57 ×0,95 | 85 ×0,95 |
| Voltorb | 26 ×1 | Estado | 65 ×1 | 96 ×1 |
| Eevee | 27 ×1 | Estado | 67 ×1 | 100 ×1 |
| Donphan | 30 ×1,05 | Estado | 74 ×1,05 | 111 ×1,05 |
| Lucario | 24 ×0,95 | Estado | 60 ×0,95 | 89 ×0,95 |
| Greninja | 26 ×1,05 | Estado | 61 ×1,05 | 93 ×1,05 |
| Mewtwo | 22 ×1 | Estado | 51 ×1 | 77 ×1 |
| Mew | 21 ×1 | Estado | 50 ×1 | 74 ×1 |
| Onix | 31 ×1,10 | Estado | 78 ×1,10 | 116 ×1,10 |
| Scyther | 21 ×0,90 | Estado | 51 ×0,90 | 77 ×0,90 |
| Gyarados | 18 ×1,00 | Estado | 47 ×1,00 | 70 ×1,00 |
| Tyranitar | 19 ×1,05 | Estado | 50 ×1,05 | 74 ×1,05 |
| Articuno | 15 ×0,95 | Estado | 37 ×0,95 | 56 ×0,95 |
| Zapdos | 20 ×0,95 | Estado | 48 ×0,95 | 73 ×0,95 |
| Moltres | 20 ×0,90 | Estado | 48 ×0,90 | 72 ×0,90 |
| Raikou | 21 ×1 | Estado | 50 ×1 | 74 ×1 |
| Entei | 22 ×0,95 | Estado | 54 ×0,95 | 81 ×0,95 |
| Suicune | 22 ×1,05 | Estado | 52 ×1,05 | 77 ×1,05 |
| Lugia | 12 ×0,95 | Estado | 31 ×0,95 | 47 ×0,95 |
| Ho-Oh | 12 ×0,90 | Estado | 31 ×0,90 | 46 ×0,90 |
| Celebi | 16 ×0,95 | Estado | 41 ×0,95 | 60 ×0,95 |
| Kyogre | 19 ×1,05 | Estado | 50 ×1,05 | 73 ×1,05 |
| Groudon | 23 ×1,05 | Estado | 53 ×1,05 | 80 ×1,05 |
| Rayquaza | 20 ×0,90 | Estado | 48 ×0,90 | 72 ×0,90 |
| Zangoose | 29 ×1 | Estado | 71 ×1 | 106 ×1 |
| Cubone | 31 ×1,05 | Estado | 76 ×1,05 | 114 ×1,05 |
| Dragonite | 17 ×0,90 | Estado | 43 ×0,90 | 64 ×0,90 |
| Sneasel | 24 ×1 | Estado | 57 ×1 | 86 ×1 |
| Garchomp | 28 ×1,00 | Estado | 70 ×1,00 | 105 ×1,00 |
| Absol | 29 ×1 | Estado | 71 ×1 | 106 ×1 |
| Alakazam | 21 ×1 | Estado | 50 ×1 | 74 ×1 |
| Milotic | 30 ×1,05 | Estado | 74 ×1,05 | 111 ×1,05 |
| Gardevoir | 29 ×1 | Estado | 71 ×1 | 106 ×1 |
| Flygon | 28 ×1,00 | Estado | 70 ×1,00 | 105 ×1,00 |
| Arceus | 18 ×1 | Estado | 44 ×1 | 66 ×1 |
| Mimikyu | 29 ×1 | Estado | 71 ×1 | 106 ×1 |
| Tinkaton | 17 ×0,95 | Estado | 43 ×0,95 | 64 ×0,95 |
| Scizor | 21 ×0,90 | Estado | 51 ×0,90 | 77 ×0,90 |
| Darkrai | 21 ×1 | Estado | 50 ×1 | 74 ×1 |
| Aggron | 28 ×1,00 | Estado | 70 ×1,00 | 105 ×1,00 |
| Ampharos | 19 ×1 | Estado | 48 ×1 | 71 ×1 |
| Haxorus | 27 ×0,95 | Estado | 67 ×0,95 | 100 ×0,95 |
| Skarmory | 26 ×0,90 | Estado | 64 ×0,90 | 95 ×0,90 |
| Steelix | 28 ×1,00 | Estado | 70 ×1,00 | 105 ×1,00 |
| Zygarde | 28 ×1,00 | Estado | 70 ×1,00 | 105 ×1,00 |
| Giratina | 27 ×0,95 | Estado | 67 ×0,95 | 100 ×0,95 |
| Weavile | 23 ×1 | Estado | 54 ×1 | 80 ×1 |
| Blaziken | 22 ×0,95 | Estado | 54 ×0,95 | 81 ×0,95 |
| Braixen | 27 ×0,95 | Estado | 67 ×0,95 | 100 ×0,95 |
| **Mediana de daño** | 23 | — | 56 | 83 |
| **Efectividad mediana** | ×1,00 | ×1,00 | ×1,00 | ×1,00 |

## Charmander

Tipos: **Fire** · HP 121 · Atk 76 · Def 68 · SpA 87 · SpD 74 · Vel 85

| Rival | Básica: Ascuas<br>Fire · Esp · Pot 65 | Habilidad 1: Giro Fuego<br>Fire · Esp · Pot 40/s | Habilidad 2: Lanzallamas<br>Fire · Esp · Pot 112 | Definitiva: Anillo Ígneo<br>Fire · Esp · Pot 145 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 28 ×1,05 | 32 ×1,05 | 49 ×1,05 | 63 ×1,05 |
| Squirtle | 27 ×0,95 | 32 ×0,95 | 48 ×0,95 | 61 ×0,95 |
| Pikachu | 32 ×1 | 44 ×1 | 55 ×1 | 72 ×1 |
| Gengar | 26 ×1 | 32 ×1 | 45 ×1 | 57 ×1 |
| Voltorb | 28 ×1 | 32 ×1 | 48 ×1 | 63 ×1 |
| Eevee | 29 ×1 | 38 ×1 | 50 ×1 | 64 ×1 |
| Donphan | 31 ×1 | 38 ×1 | 52 ×1 | 68 ×1 |
| Lucario | 28 ×1,05 | 32 ×1,05 | 49 ×1,05 | 63 ×1,05 |
| Greninja | 23 ×0,95 | 26 ×0,95 | 41 ×0,95 | 53 ×0,95 |
| Mewtwo | 23 ×1 | 26 ×1 | 38 ×1 | 50 ×1 |
| Mew | 22 ×1 | 26 ×1 | 37 ×1 | 48 ×1 |
| Onix | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Scyther | 26 ×1,05 | 32 ×1,05 | 44 ×1,05 | 56 ×1,05 |
| Gyarados | 19 ×0,95 | 20 ×0,95 | 33 ×0,95 | 43 ×0,95 |
| Tyranitar | 19 ×0,95 | 20 ×0,95 | 33 ×0,95 | 43 ×0,95 |
| Articuno | 17 ×1,05 | 20 ×1,05 | 30 ×1,05 | 39 ×1,05 |
| Zapdos | 23 ×1 | 26 ×1 | 38 ×1 | 50 ×1 |
| Moltres | 22 ×0,95 | 20 ×0,95 | 37 ×0,95 | 48 ×0,95 |
| Raikou | 22 ×1 | 26 ×1 | 37 ×1 | 48 ×1 |
| Entei | 23 ×0,95 | 26 ×0,95 | 39 ×0,95 | 51 ×0,95 |
| Suicune | 20 ×0,95 | 20 ×0,95 | 35 ×0,95 | 45 ×0,95 |
| Lugia | 14 ×1 | 14 ×1 | 25 ×1 | 31 ×1 |
| Ho-Oh | 14 ×0,95 | 8 ×0,95 | 23 ×0,95 | 31 ×0,95 |
| Celebi | 18 ×1,05 | 20 ×1,05 | 33 ×1,05 | 44 ×1,05 |
| Kyogre | 19 ×0,95 | 20 ×0,95 | 33 ×0,95 | 42 ×0,95 |
| Groudon | 23 ×1 | 26 ×1 | 38 ×1 | 50 ×1 |
| Rayquaza | 22 ×0,95 | 20 ×0,95 | 37 ×0,95 | 48 ×0,95 |
| Zangoose | 31 ×1 | 38 ×1 | 52 ×1 | 68 ×1 |
| Cubone | 31 ×1 | 38 ×1 | 53 ×1 | 70 ×1 |
| Dragonite | 19 ×0,95 | 20 ×0,95 | 33 ×0,95 | 43 ×0,95 |
| Sneasel | 26 ×1,05 | 32 ×1,05 | 44 ×1,05 | 56 ×1,05 |
| Garchomp | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Absol | 31 ×1 | 38 ×1 | 52 ×1 | 68 ×1 |
| Alakazam | 22 ×1 | 26 ×1 | 37 ×1 | 48 ×1 |
| Milotic | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Gardevoir | 31 ×1 | 38 ×1 | 52 ×1 | 68 ×1 |
| Flygon | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Arceus | 19 ×1 | 20 ×1 | 32 ×1 | 42 ×1 |
| Mimikyu | 31 ×1 | 38 ×1 | 52 ×1 | 68 ×1 |
| Tinkaton | 19 ×1,05 | 20 ×1,05 | 35 ×1,05 | 46 ×1,05 |
| Scizor | 27 ×1,10 | 32 ×1,10 | 46 ×1,10 | 59 ×1,10 |
| Darkrai | 22 ×1 | 26 ×1 | 37 ×1 | 48 ×1 |
| Aggron | 30 ×1,00 | 32 ×1,00 | 51 ×1,00 | 67 ×1,00 |
| Ampharos | 21 ×1 | 26 ×1 | 35 ×1 | 46 ×1 |
| Haxorus | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Skarmory | 32 ×1,05 | 38 ×1,05 | 54 ×1,05 | 71 ×1,05 |
| Steelix | 32 ×1,05 | 38 ×1,05 | 54 ×1,05 | 71 ×1,05 |
| Zygarde | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Giratina | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| Weavile | 25 ×1,05 | 26 ×1,05 | 40 ×1,05 | 53 ×1,05 |
| Blaziken | 23 ×0,95 | 26 ×0,95 | 39 ×0,95 | 51 ×0,95 |
| Braixen | 29 ×0,95 | 32 ×0,95 | 49 ×0,95 | 64 ×0,95 |
| **Mediana de daño** | 26 | 32 | 44 | 56 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Squirtle

Tipos: **Water** · HP 126 · Atk 72 · Def 92 · SpA 76 · SpD 84 · Vel 63

| Rival | Básica: Pistola Agua<br>Water · Esp · Pot 65 | Habilidad 1: Refugio<br>Water · Estado · Pot — | Habilidad 2: Rayo Burbuja<br>Water · Esp · Pot 88 | Definitiva: Hidrobomba<br>Water · Esp · Pot 150 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 23 ×0,95 | Estado | 30 ×0,95 | 51 ×0,95 |
| Charmander | 30 ×1,05 | Estado | 39 ×1,05 | 69 ×1,05 |
| Pikachu | 28 ×1 | Estado | 38 ×1 | 65 ×1 |
| Gengar | 23 ×1 | Estado | 30 ×1 | 51 ×1 |
| Voltorb | 25 ×1 | Estado | 33 ×1 | 56 ×1 |
| Eevee | 25 ×1 | Estado | 34 ×1 | 58 ×1 |
| Donphan | 28 ×1,05 | Estado | 37 ×1,05 | 64 ×1,05 |
| Lucario | 25 ×1 | Estado | 32 ×1 | 54 ×1 |
| Greninja | 21 ×0,95 | Estado | 28 ×0,95 | 48 ×0,95 |
| Mewtwo | 19 ×1 | Estado | 26 ×1 | 45 ×1 |
| Mew | 18 ×1 | Estado | 25 ×1 | 43 ×1 |
| Onix | 29 ×1,10 | Estado | 39 ×1,10 | 67 ×1,10 |
| Scyther | 22 ×1 | Estado | 29 ×1 | 50 ×1 |
| Gyarados | 17 ×0,95 | Estado | 23 ×0,95 | 38 ×0,95 |
| Tyranitar | 18 ×1,05 | Estado | 26 ×1,05 | 42 ×1,05 |
| Articuno | 14 ×1 | Estado | 21 ×1 | 34 ×1 |
| Zapdos | 19 ×1 | Estado | 26 ×1 | 45 ×1 |
| Moltres | 22 ×1,05 | Estado | 29 ×1,05 | 49 ×1,05 |
| Raikou | 18 ×1 | Estado | 25 ×1 | 43 ×1 |
| Entei | 23 ×1,05 | Estado | 30 ×1,05 | 52 ×1,05 |
| Suicune | 17 ×0,95 | Estado | 23 ×0,95 | 40 ×0,95 |
| Lugia | 12 ×1 | Estado | 16 ×1 | 28 ×1 |
| Ho-Oh | 13 ×1,05 | Estado | 17 ×1,05 | 31 ×1,05 |
| Celebi | 15 ×0,95 | Estado | 21 ×0,95 | 36 ×0,95 |
| Kyogre | 16 ×0,95 | Estado | 23 ×0,95 | 38 ×0,95 |
| Groudon | 19 ×1,05 | Estado | 27 ×1,05 | 47 ×1,05 |
| Rayquaza | 19 ×0,95 | Estado | 26 ×0,95 | 44 ×0,95 |
| Zangoose | 27 ×1 | Estado | 36 ×1 | 61 ×1 |
| Cubone | 28 ×1,05 | Estado | 38 ×1,05 | 67 ×1,05 |
| Dragonite | 17 ×0,95 | Estado | 23 ×0,95 | 38 ×0,95 |
| Sneasel | 22 ×1 | Estado | 29 ×1 | 50 ×1 |
| Garchomp | 26 ×1,00 | Estado | 35 ×1,00 | 60 ×1,00 |
| Absol | 27 ×1 | Estado | 36 ×1 | 61 ×1 |
| Alakazam | 18 ×1 | Estado | 25 ×1 | 43 ×1 |
| Milotic | 25 ×0,95 | Estado | 34 ×0,95 | 57 ×0,95 |
| Gardevoir | 27 ×1 | Estado | 36 ×1 | 61 ×1 |
| Flygon | 26 ×1,00 | Estado | 35 ×1,00 | 60 ×1,00 |
| Arceus | 16 ×1 | Estado | 23 ×1 | 38 ×1 |
| Mimikyu | 27 ×1 | Estado | 36 ×1 | 61 ×1 |
| Tinkaton | 17 ×1 | Estado | 24 ×1 | 39 ×1 |
| Scizor | 22 ×1 | Estado | 29 ×1 | 50 ×1 |
| Darkrai | 18 ×1 | Estado | 25 ×1 | 43 ×1 |
| Aggron | 28 ×1,05 | Estado | 37 ×1,05 | 64 ×1,05 |
| Ampharos | 18 ×1 | Estado | 25 ×1 | 40 ×1 |
| Haxorus | 25 ×0,95 | Estado | 34 ×0,95 | 57 ×0,95 |
| Skarmory | 27 ×1 | Estado | 36 ×1 | 61 ×1 |
| Steelix | 28 ×1,05 | Estado | 37 ×1,05 | 64 ×1,05 |
| Zygarde | 26 ×1,00 | Estado | 35 ×1,00 | 60 ×1,00 |
| Giratina | 25 ×0,95 | Estado | 34 ×0,95 | 57 ×0,95 |
| Weavile | 21 ×1 | Estado | 28 ×1 | 47 ×1 |
| Blaziken | 23 ×1,05 | Estado | 30 ×1,05 | 52 ×1,05 |
| Braixen | 28 ×1,05 | Estado | 37 ×1,05 | 64 ×1,05 |
| **Mediana de daño** | 23 | — | 30 | 51 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Lucario

Tipos: **Fighting / Steel** · HP 152 · Atk 141 · Def 96 · SpA 147 · SpD 90 · Vel 110

| Rival | Básica: Garra Metal<br>Steel · Fís · Pot 52 | Habilidad 1: Velocidad Extrema<br>Normal · Fís · Pot 55 | Habilidad 2: Esfera Aura<br>Fighting · Esp · Pot 68 | Definitiva: Combate Cercano<br>Fighting · Fís · Pot 138 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 39 ×1 | 40 ×1 | 45 ×0,95 | 99 ×0,95 |
| Charmander | 44 ×0,95 | 48 ×1 | 58 ×1 | 122 ×1 |
| Squirtle | 33 ×0,95 | 36 ×1 | 51 ×1 | 91 ×1 |
| Pikachu | 41 ×0,95 | 45 ×1 | 56 ×1 | 116 ×1 |
| Gengar | 39 ×1 | 34 ×0,85 | 37 ×0,81 | 84 ×0,81 |
| Voltorb | 34 ×0,95 | 37 ×1 | 49 ×1 | 95 ×1 |
| Eevee | 46 ×1 | 46 ×1 | 53 ×1,05 | 124 ×1,05 |
| Donphan | 24 ×1 | 24 ×1 | 53 ×1 | 60 ×1 |
| Greninja | 33 ×0,95 | 36 ×1 | 47 ×1,05 | 95 ×1,05 |
| Mewtwo | 29 ×1 | 30 ×1 | 36 ×0,95 | 72 ×0,95 |
| Mew | 28 ×1 | 28 ×1 | 36 ×0,95 | 69 ×0,95 |
| Onix | 16 ×1,05 | 16 ×0,95 | 55 ×1,05 | 45 ×1,05 |
| Scyther | 32 ×1 | 33 ×1 | 38 ×0,90 | 75 ×0,90 |
| Gyarados | 31 ×0,95 | 34 ×1 | 34 ×0,95 | 83 ×0,95 |
| Tyranitar | 26 ×1,05 | 23 ×0,95 | 39 ×1,10 | 70 ×1,10 |
| Articuno | 27 ×1,05 | 27 ×1 | 29 ×1,00 | 69 ×1,00 |
| Zapdos | 28 ×0,95 | 31 ×1 | 36 ×0,95 | 75 ×0,95 |
| Moltres | 28 ×0,95 | 31 ×1 | 38 ×0,95 | 74 ×0,95 |
| Raikou | 31 ×0,95 | 34 ×1 | 38 ×1 | 89 ×1 |
| Entei | 27 ×0,95 | 30 ×1 | 43 ×1 | 76 ×1 |
| Suicune | 23 ×0,95 | 25 ×1 | 38 ×1 | 66 ×1 |
| Lugia | 22 ×1 | 22 ×1 | 22 ×0,90 | 50 ×0,90 |
| Ho-Oh | 28 ×0,95 | 31 ×1 | 24 ×0,95 | 75 ×0,95 |
| Celebi | 25 ×1 | 25 ×1 | 31 ×0,95 | 60 ×0,95 |
| Kyogre | 31 ×0,95 | 34 ×1 | 36 ×1 | 88 ×1 |
| Groudon | 21 ×1 | 21 ×1 | 38 ×1 | 52 ×1 |
| Rayquaza | 30 ×1 | 31 ×1 | 38 ×0,95 | 75 ×0,95 |
| Zangoose | 39 ×1 | 40 ×1 | 55 ×1,05 | 110 ×1,05 |
| Cubone | 25 ×1 | 26 ×1 | 55 ×1 | 67 ×1 |
| Dragonite | 25 ×1 | 26 ×1 | 34 ×0,95 | 63 ×0,95 |
| Sneasel | 40 ×1,05 | 40 ×1 | 47 ×1,10 | 115 ×1,10 |
| Garchomp | 39 ×1 | 40 ×1 | 53 ×1 | 105 ×1 |
| Absol | 39 ×1 | 40 ×1 | 55 ×1,05 | 110 ×1,05 |
| Alakazam | 38 ×1 | 39 ×1 | 36 ×0,95 | 96 ×0,95 |
| Milotic | 37 ×0,95 | 40 ×1 | 53 ×1 | 105 ×1 |
| Gardevoir | 40 ×1,05 | 40 ×1 | 47 ×0,90 | 94 ×0,90 |
| Flygon | 39 ×1 | 40 ×1 | 53 ×1 | 105 ×1 |
| Arceus | 25 ×1 | 25 ×1 | 34 ×1,05 | 67 ×1,05 |
| Mimikyu | 40 ×1,05 | 34 ×0,85 | 42 ×0,81 | 84 ×0,81 |
| Tinkaton | 32 ×1,00 | 32 ×0,95 | 34 ×1,00 | 86 ×1,00 |
| Scizor | 24 ×0,95 | 25 ×0,95 | 42 ×1,00 | 69 ×1,00 |
| Darkrai | 28 ×1 | 28 ×1 | 39 ×1,05 | 76 ×1,05 |
| Aggron | 38 ×1,00 | 36 ×0,90 | 58 ×1,10 | 115 ×1,10 |
| Ampharos | 27 ×0,95 | 30 ×1 | 36 ×1 | 76 ×1 |
| Haxorus | 39 ×1 | 40 ×1 | 53 ×1 | 105 ×1 |
| Skarmory | 37 ×0,95 | 38 ×0,95 | 52 ×1,00 | 104 ×1,00 |
| Steelix | 37 ×0,95 | 38 ×0,95 | 55 ×1,05 | 110 ×1,05 |
| Zygarde | 39 ×1 | 40 ×1 | 53 ×1 | 105 ×1 |
| Giratina | 39 ×1 | 34 ×0,85 | 45 ×0,85 | 89 ×0,85 |
| Weavile | 38 ×1,05 | 38 ×1 | 44 ×1,10 | 108 ×1,10 |
| Blaziken | 30 ×0,95 | 33 ×1 | 43 ×1 | 84 ×1 |
| Braixen | 37 ×0,95 | 40 ×1 | 53 ×1 | 105 ×1 |
| **Mediana de daño** | 32 | 34 | 43 | 85 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Greninja

Tipos: **Water / Dark** · HP 153 · Atk 115 · Def 92 · SpA 123 · SpD 96 · Vel 142

| Rival | Básica: Shuriken de Agua<br>Water · Esp · Pot 42 | Habilidad 1: Tajo Umbrío<br>Dark · Fís · Pot 65 | Habilidad 2: Sombra Vil<br>Dark · Fís · Pot 50 | Definitiva: Pulso Umbrío<br>Dark · Esp · Pot 85 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 23 ×0,95 | 40 ×1 | 31 ×1 | 51 ×1 |
| Charmander | 31 ×1,05 | 48 ×1 | 37 ×1 | 61 ×1 |
| Squirtle | 25 ×0,95 | 35 ×1 | 27 ×1 | 53 ×1 |
| Pikachu | 29 ×1 | 45 ×1 | 35 ×1 | 59 ×1 |
| Gengar | 24 ×1 | 42 ×1,05 | 32 ×1,05 | 50 ×1,05 |
| Voltorb | 25 ×1 | 37 ×1 | 28 ×1 | 51 ×1 |
| Eevee | 26 ×1 | 46 ×1 | 36 ×1 | 53 ×1 |
| Donphan | 29 ×1,05 | 24 ×1 | 18 ×1 | 56 ×1 |
| Lucario | 25 ×1 | 32 ×0,95 | 24 ×0,95 | 48 ×0,95 |
| Mewtwo | 21 ×1 | 30 ×1,05 | 25 ×1,05 | 42 ×1,05 |
| Mew | 19 ×1 | 29 ×1,05 | 24 ×1,05 | 40 ×1,05 |
| Onix | 30 ×1,10 | 16 ×1 | 12 ×1 | 56 ×1 |
| Scyther | 23 ×1 | 32 ×1 | 25 ×1 | 46 ×1 |
| Gyarados | 17 ×0,95 | 34 ×1 | 26 ×1 | 38 ×1 |
| Tyranitar | 18 ×1,05 | 23 ×0,95 | 18 ×0,95 | 36 ×0,95 |
| Articuno | 15 ×1 | 27 ×1 | 22 ×1 | 31 ×1 |
| Zapdos | 21 ×1 | 31 ×1 | 25 ×1 | 40 ×1 |
| Moltres | 23 ×1,05 | 31 ×1 | 24 ×1 | 43 ×1 |
| Raikou | 19 ×1 | 34 ×1 | 26 ×1 | 39 ×1 |
| Entei | 24 ×1,05 | 29 ×1 | 24 ×1 | 46 ×1 |
| Suicune | 18 ×0,95 | 25 ×1 | 19 ×1 | 39 ×1 |
| Lugia | 13 ×1 | 23 ×1,05 | 16 ×1,05 | 27 ×1,05 |
| Ho-Oh | 13 ×1,05 | 31 ×1 | 25 ×1 | 27 ×1 |
| Celebi | 16 ×0,95 | 26 ×1,05 | 19 ×1,05 | 35 ×1,05 |
| Kyogre | 17 ×0,95 | 34 ×1 | 26 ×1 | 38 ×1 |
| Groudon | 22 ×1,05 | 21 ×1 | 15 ×1 | 40 ×1 |
| Rayquaza | 20 ×0,95 | 31 ×1 | 25 ×1 | 43 ×1 |
| Zangoose | 28 ×1 | 40 ×1 | 31 ×1 | 56 ×1 |
| Cubone | 30 ×1,05 | 26 ×1 | 21 ×1 | 57 ×1 |
| Dragonite | 17 ×0,95 | 26 ×1 | 21 ×1 | 38 ×1 |
| Sneasel | 23 ×1 | 38 ×0,95 | 29 ×0,95 | 43 ×0,95 |
| Garchomp | 27 ×1,00 | 40 ×1 | 31 ×1 | 56 ×1 |
| Absol | 28 ×1 | 38 ×0,95 | 29 ×0,95 | 53 ×0,95 |
| Alakazam | 19 ×1 | 40 ×1,05 | 31 ×1,05 | 40 ×1,05 |
| Milotic | 26 ×0,95 | 40 ×1 | 31 ×1 | 56 ×1 |
| Gardevoir | 28 ×1 | 39 ×1,00 | 30 ×1,00 | 55 ×1,00 |
| Flygon | 27 ×1,00 | 40 ×1 | 31 ×1 | 56 ×1 |
| Arceus | 17 ×1 | 25 ×1 | 19 ×1 | 35 ×1 |
| Mimikyu | 28 ×1 | 39 ×1,00 | 30 ×1,00 | 55 ×1,00 |
| Tinkaton | 18 ×1 | 31 ×0,95 | 24 ×0,95 | 34 ×0,95 |
| Scizor | 23 ×1 | 27 ×1 | 22 ×1 | 46 ×1 |
| Darkrai | 19 ×1 | 26 ×0,95 | 21 ×0,95 | 37 ×0,95 |
| Aggron | 29 ×1,05 | 40 ×1 | 31 ×1 | 56 ×1 |
| Ampharos | 18 ×1 | 29 ×1 | 24 ×1 | 38 ×1 |
| Haxorus | 26 ×0,95 | 40 ×1 | 31 ×1 | 56 ×1 |
| Skarmory | 28 ×1 | 40 ×1 | 31 ×1 | 56 ×1 |
| Steelix | 29 ×1,05 | 40 ×1 | 31 ×1 | 56 ×1 |
| Zygarde | 27 ×1,00 | 40 ×1 | 31 ×1 | 56 ×1 |
| Giratina | 26 ×0,95 | 42 ×1,05 | 32 ×1,05 | 58 ×1,05 |
| Weavile | 22 ×1 | 36 ×0,95 | 27 ×0,95 | 40 ×0,95 |
| Blaziken | 24 ×1,05 | 30 ×0,95 | 23 ×0,95 | 43 ×0,95 |
| Braixen | 29 ×1,05 | 40 ×1 | 31 ×1 | 56 ×1 |
| **Mediana de daño** | 24 | 34 | 26 | 46 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Articuno

Tipos: **Ice / Flying** · HP 165 · Atk 105 · Def 120 · SpA 115 · SpD 145 · Vel 105

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 55 | Habilidad 1: Rayo Hielo<br>Ice · Esp · Pot 82 | Habilidad 2: Viento Gélido<br>Ice · Esp · Pot 55 | Definitiva: Ventisca<br>Ice · Esp · Pot 100 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 32 ×1,05 | 48 ×1,05 | 31 ×1,05 | 57 ×1,05 |
| Charmander | 37 ×1 | 52 ×0,95 | 35 ×0,95 | 63 ×0,95 |
| Squirtle | 27 ×1 | 46 ×0,95 | 31 ×0,95 | 56 ×0,95 |
| Pikachu | 33 ×0,95 | 53 ×1 | 36 ×1 | 65 ×1 |
| Gengar | 31 ×1 | 43 ×1 | 29 ×1 | 52 ×1 |
| Voltorb | 26 ×0,95 | 47 ×1 | 31 ×1 | 56 ×1 |
| Eevee | 36 ×1 | 48 ×1 | 32 ×1 | 58 ×1 |
| Donphan | 18 ×1 | 53 ×1,05 | 35 ×1,05 | 66 ×1,05 |
| Lucario | 25 ×1,00 | 43 ×0,95 | 28 ×0,95 | 52 ×0,95 |
| Greninja | 27 ×1 | 40 ×0,95 | 26 ×0,95 | 48 ×0,95 |
| Mewtwo | 24 ×1 | 37 ×1 | 25 ×1 | 46 ×1 |
| Mew | 23 ×1 | 36 ×1 | 25 ×1 | 44 ×1 |
| Onix | 12 ×0,95 | 53 ×1,05 | 35 ×1,05 | 66 ×1,05 |
| Scyther | 26 ×1,05 | 42 ×1,05 | 28 ×1,05 | 52 ×1,05 |
| Gyarados | 26 ×1 | 33 ×1,00 | 23 ×1,00 | 41 ×1,00 |
| Tyranitar | 18 ×0,95 | 34 ×1 | 24 ×1 | 42 ×1 |
| Zapdos | 23 ×0,95 | 38 ×1,05 | 26 ×1,05 | 48 ×1,05 |
| Moltres | 24 ×1 | 37 ×1,00 | 25 ×1,00 | 47 ×1,00 |
| Raikou | 24 ×0,95 | 36 ×1 | 25 ×1 | 44 ×1 |
| Entei | 24 ×1 | 38 ×0,95 | 25 ×0,95 | 47 ×0,95 |
| Suicune | 21 ×1 | 34 ×0,95 | 23 ×0,95 | 41 ×0,95 |
| Lugia | 16 ×1 | 25 ×1,05 | 15 ×1,05 | 30 ×1,05 |
| Ho-Oh | 25 ×1 | 24 ×1,00 | 15 ×1,00 | 29 ×1,00 |
| Celebi | 19 ×1,05 | 32 ×1,05 | 23 ×1,05 | 39 ×1,05 |
| Kyogre | 26 ×1 | 32 ×0,95 | 22 ×0,95 | 38 ×0,95 |
| Groudon | 15 ×1 | 38 ×1,05 | 26 ×1,05 | 48 ×1,05 |
| Rayquaza | 25 ×1 | 41 ×1,10 | 28 ×1,10 | 52 ×1,10 |
| Zangoose | 31 ×1 | 51 ×1 | 34 ×1 | 63 ×1 |
| Cubone | 21 ×1 | 54 ×1,05 | 36 ×1,05 | 67 ×1,05 |
| Dragonite | 21 ×1 | 37 ×1,10 | 26 ×1,10 | 46 ×1,10 |
| Sneasel | 31 ×1 | 38 ×0,95 | 25 ×0,95 | 47 ×0,95 |
| Garchomp | 31 ×1 | 56 ×1,10 | 37 ×1,10 | 69 ×1,10 |
| Absol | 31 ×1 | 51 ×1 | 34 ×1 | 63 ×1 |
| Alakazam | 30 ×1 | 36 ×1 | 25 ×1 | 44 ×1 |
| Milotic | 31 ×1 | 48 ×0,95 | 32 ×0,95 | 59 ×0,95 |
| Gardevoir | 31 ×1 | 51 ×1 | 34 ×1 | 63 ×1 |
| Flygon | 31 ×1 | 56 ×1,10 | 37 ×1,10 | 69 ×1,10 |
| Arceus | 19 ×1 | 31 ×1 | 22 ×1 | 38 ×1 |
| Mimikyu | 31 ×1 | 51 ×1 | 34 ×1 | 63 ×1 |
| Tinkaton | 24 ×0,95 | 31 ×0,95 | 21 ×0,95 | 37 ×0,95 |
| Scizor | 21 ×1,00 | 38 ×0,95 | 25 ×0,95 | 47 ×0,95 |
| Darkrai | 23 ×1 | 36 ×1 | 25 ×1 | 44 ×1 |
| Aggron | 27 ×0,90 | 48 ×0,95 | 32 ×0,95 | 59 ×0,95 |
| Ampharos | 22 ×0,95 | 34 ×1 | 24 ×1 | 42 ×1 |
| Haxorus | 31 ×1 | 53 ×1,05 | 35 ×1,05 | 66 ×1,05 |
| Skarmory | 29 ×0,95 | 50 ×1,00 | 33 ×1,00 | 62 ×1,00 |
| Steelix | 29 ×0,95 | 50 ×1,00 | 33 ×1,00 | 62 ×1,00 |
| Zygarde | 31 ×1 | 56 ×1,10 | 37 ×1,10 | 69 ×1,10 |
| Giratina | 31 ×1 | 53 ×1,05 | 35 ×1,05 | 66 ×1,05 |
| Weavile | 29 ×1 | 36 ×0,95 | 24 ×0,95 | 45 ×0,95 |
| Blaziken | 26 ×1,05 | 38 ×0,95 | 25 ×0,95 | 47 ×0,95 |
| Braixen | 31 ×1 | 48 ×0,95 | 32 ×0,95 | 59 ×0,95 |
| **Mediana de daño** | 26 | 42 | 28 | 52 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Zapdos

Tipos: **Electric / Flying** · HP 165 · Atk 110 · Def 105 · SpA 145 · SpD 110 · Vel 120

| Rival | Básica: Pico Taladro<br>Flying · Fís · Pot 60 | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 20 | Habilidad 2: Descarga<br>Electric · Esp · Pot 75 | Definitiva: Trueno<br>Electric · Esp · Pot 145 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 37 ×1,05 | 13 ×0,95 | 49 ×0,95 | 95 ×0,95 |
| Charmander | 42 ×1 | 17 ×1 | 64 ×1 | 122 ×1 |
| Squirtle | 31 ×1 | 15 ×1,05 | 57 ×1,05 | 113 ×1,05 |
| Pikachu | 37 ×0,95 | 15 ×0,95 | 57 ×0,95 | 112 ×0,95 |
| Gengar | 36 ×1 | 13 ×1 | 50 ×1 | 95 ×1 |
| Voltorb | 31 ×0,95 | 13 ×0,95 | 50 ×0,95 | 96 ×0,95 |
| Eevee | 40 ×1 | 15 ×1 | 55 ×1 | 106 ×1 |
| Donphan | 21 ×1 | 12 ×0,85 | 49 ×0,85 | 96 ×0,85 |
| Lucario | 29 ×1,00 | 14 ×1 | 52 ×1 | 100 ×1 |
| Greninja | 31 ×1 | 13 ×1,05 | 51 ×1,05 | 98 ×1,05 |
| Mewtwo | 26 ×1 | 12 ×1 | 43 ×1 | 82 ×1 |
| Mew | 25 ×1 | 12 ×1 | 40 ×1 | 78 ×1 |
| Onix | 13 ×0,95 | 12 ×0,85 | 49 ×0,85 | 96 ×0,85 |
| Scyther | 30 ×1,05 | 12 ×1,05 | 49 ×1,05 | 94 ×1,05 |
| Gyarados | 30 ×1 | 12 ×1,10 | 41 ×1,10 | 83 ×1,10 |
| Tyranitar | 21 ×0,95 | 11 ×1 | 38 ×1 | 76 ×1 |
| Articuno | 25 ×1 | 9 ×1,05 | 34 ×1,05 | 66 ×1,05 |
| Moltres | 27 ×1 | 12 ×1,05 | 47 ×1,05 | 91 ×1,05 |
| Raikou | 28 ×0,95 | 11 ×0,95 | 38 ×0,95 | 74 ×0,95 |
| Entei | 26 ×1 | 12 ×1 | 47 ×1 | 90 ×1 |
| Suicune | 23 ×1 | 12 ×1,05 | 42 ×1,05 | 81 ×1,05 |
| Lugia | 19 ×1 | 8 ×1,05 | 28 ×1,05 | 54 ×1,05 |
| Ho-Oh | 27 ×1 | 8 ×1,05 | 30 ×1,05 | 57 ×1,05 |
| Celebi | 24 ×1,05 | 9 ×0,95 | 34 ×0,95 | 65 ×0,95 |
| Kyogre | 30 ×1 | 11 ×1,05 | 39 ×1,05 | 78 ×1,05 |
| Groudon | 18 ×1 | 10 ×0,85 | 36 ×0,85 | 69 ×0,85 |
| Rayquaza | 27 ×1 | 11 ×1,00 | 44 ×1,00 | 86 ×1,00 |
| Zangoose | 36 ×1 | 15 ×1 | 58 ×1 | 113 ×1 |
| Cubone | 24 ×1 | 13 ×0,85 | 51 ×0,85 | 98 ×0,85 |
| Dragonite | 24 ×1 | 10 ×1,00 | 37 ×1,00 | 75 ×1,00 |
| Sneasel | 36 ×1 | 12 ×1 | 47 ×1 | 90 ×1 |
| Garchomp | 36 ×1 | 12 ×0,81 | 46 ×0,81 | 91 ×0,81 |
| Absol | 36 ×1 | 15 ×1 | 58 ×1 | 113 ×1 |
| Alakazam | 35 ×1 | 12 ×1 | 40 ×1 | 78 ×1 |
| Milotic | 36 ×1 | 15 ×1,05 | 60 ×1,05 | 118 ×1,05 |
| Gardevoir | 36 ×1 | 15 ×1 | 58 ×1 | 113 ×1 |
| Flygon | 36 ×1 | 12 ×0,81 | 46 ×0,81 | 91 ×0,81 |
| Arceus | 23 ×1 | 10 ×1 | 36 ×1 | 70 ×1 |
| Mimikyu | 36 ×1 | 15 ×1 | 58 ×1 | 113 ×1 |
| Tinkaton | 27 ×0,95 | 11 ×1 | 38 ×1 | 73 ×1 |
| Scizor | 24 ×1,00 | 12 ×1 | 47 ×1 | 90 ×1 |
| Darkrai | 25 ×1 | 12 ×1 | 40 ×1 | 78 ×1 |
| Aggron | 32 ×0,90 | 15 ×1 | 58 ×1 | 113 ×1 |
| Ampharos | 24 ×0,95 | 10 ×0,95 | 36 ×0,95 | 72 ×0,95 |
| Haxorus | 36 ×1 | 14 ×0,95 | 55 ×0,95 | 107 ×0,95 |
| Skarmory | 34 ×0,95 | 15 ×1,05 | 60 ×1,05 | 118 ×1,05 |
| Steelix | 34 ×0,95 | 12 ×0,85 | 49 ×0,85 | 96 ×0,85 |
| Zygarde | 36 ×1 | 12 ×0,81 | 46 ×0,81 | 91 ×0,81 |
| Giratina | 36 ×1 | 14 ×0,95 | 55 ×0,95 | 107 ×0,95 |
| Weavile | 34 ×1 | 12 ×1 | 45 ×1 | 87 ×1 |
| Blaziken | 30 ×1,05 | 12 ×1 | 47 ×1 | 90 ×1 |
| Braixen | 36 ×1 | 15 ×1 | 58 ×1 | 113 ×1 |
| **Mediana de daño** | 30 | 12 | 47 | 91 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Moltres

Tipos: **Fire / Flying** · HP 165 · Atk 120 · Def 106 · SpA 137 · SpD 105 · Vel 110

| Rival | Básica: Ataque Aéreo<br>Flying · Fís · Pot 55 | Habilidad 1: Tajo Aéreo<br>Flying · Esp · Pot 65 | Habilidad 2: Onda Ígnea<br>Fire · Esp · Pot 55 | Definitiva: Ataque Celeste<br>Flying · Fís · Pot 105 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 37 ×1,05 | 45 ×1,05 | 37 ×1,05 | 71 ×1,05 |
| Charmander | 42 ×1 | 51 ×1 | 41 ×0,95 | 79 ×1 |
| Squirtle | 31 ×1 | 46 ×1 | 36 ×0,95 | 59 ×1 |
| Pikachu | 37 ×0,95 | 48 ×0,95 | 43 ×1 | 72 ×0,95 |
| Gengar | 36 ×1 | 40 ×1 | 34 ×1 | 68 ×1 |
| Voltorb | 31 ×0,95 | 41 ×0,95 | 37 ×1 | 59 ×0,95 |
| Eevee | 40 ×1 | 46 ×1 | 38 ×1 | 77 ×1 |
| Donphan | 21 ×1 | 48 ×1 | 40 ×1 | 38 ×1 |
| Lucario | 29 ×1,00 | 42 ×1,00 | 37 ×1,05 | 55 ×1,00 |
| Greninja | 31 ×1 | 39 ×1 | 32 ×0,95 | 59 ×1 |
| Mewtwo | 26 ×1 | 35 ×1 | 30 ×1 | 50 ×1 |
| Mew | 25 ×1 | 34 ×1 | 28 ×1 | 48 ×1 |
| Onix | 13 ×0,95 | 45 ×0,95 | 38 ×0,95 | 26 ×0,95 |
| Scyther | 30 ×1,05 | 39 ×1,05 | 34 ×1,05 | 56 ×1,05 |
| Gyarados | 30 ×1 | 32 ×1 | 25 ×0,95 | 56 ×1 |
| Tyranitar | 21 ×0,95 | 30 ×0,95 | 25 ×0,95 | 39 ×0,95 |
| Articuno | 25 ×1 | 27 ×1 | 24 ×1,05 | 46 ×1 |
| Zapdos | 25 ×0,95 | 33 ×0,95 | 30 ×1 | 48 ×0,95 |
| Raikou | 28 ×0,95 | 32 ×0,95 | 28 ×1 | 54 ×0,95 |
| Entei | 26 ×1 | 38 ×1 | 31 ×0,95 | 50 ×1 |
| Suicune | 23 ×1 | 34 ×1 | 26 ×0,95 | 43 ×1 |
| Lugia | 19 ×1 | 23 ×1 | 19 ×1 | 36 ×1 |
| Ho-Oh | 27 ×1 | 24 ×1 | 19 ×0,95 | 51 ×1 |
| Celebi | 24 ×1,05 | 30 ×1,05 | 26 ×1,05 | 44 ×1,05 |
| Kyogre | 30 ×1 | 32 ×1 | 25 ×0,95 | 56 ×1 |
| Groudon | 18 ×1 | 35 ×1 | 30 ×1 | 34 ×1 |
| Rayquaza | 27 ×1 | 37 ×1 | 29 ×0,95 | 51 ×1 |
| Zangoose | 36 ×1 | 48 ×1 | 40 ×1 | 68 ×1 |
| Cubone | 24 ×1 | 50 ×1 | 42 ×1 | 44 ×1 |
| Dragonite | 24 ×1 | 32 ×1 | 25 ×0,95 | 44 ×1 |
| Sneasel | 36 ×1 | 38 ×1 | 34 ×1,05 | 68 ×1 |
| Garchomp | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Absol | 36 ×1 | 48 ×1 | 40 ×1 | 68 ×1 |
| Alakazam | 35 ×1 | 34 ×1 | 28 ×1 | 66 ×1 |
| Milotic | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Gardevoir | 36 ×1 | 48 ×1 | 40 ×1 | 68 ×1 |
| Flygon | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Arceus | 23 ×1 | 30 ×1 | 25 ×1 | 42 ×1 |
| Mimikyu | 36 ×1 | 48 ×1 | 40 ×1 | 68 ×1 |
| Tinkaton | 27 ×0,95 | 29 ×0,95 | 27 ×1,05 | 53 ×0,95 |
| Scizor | 24 ×1,00 | 37 ×1,00 | 36 ×1,10 | 45 ×1,00 |
| Darkrai | 25 ×1 | 34 ×1 | 28 ×1 | 48 ×1 |
| Aggron | 32 ×0,90 | 43 ×0,90 | 39 ×1,00 | 61 ×0,90 |
| Ampharos | 24 ×0,95 | 30 ×0,95 | 27 ×1 | 47 ×0,95 |
| Haxorus | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Skarmory | 34 ×0,95 | 45 ×0,95 | 42 ×1,05 | 64 ×0,95 |
| Steelix | 34 ×0,95 | 45 ×0,95 | 42 ×1,05 | 64 ×0,95 |
| Zygarde | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Giratina | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| Weavile | 34 ×1 | 37 ×1 | 32 ×1,05 | 64 ×1 |
| Blaziken | 30 ×1,05 | 39 ×1,05 | 31 ×0,95 | 56 ×1,05 |
| Braixen | 36 ×1 | 48 ×1 | 38 ×0,95 | 68 ×1 |
| **Mediana de daño** | 30 | 39 | 34 | 56 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Dragonite

Tipos: **Dragon / Flying** · HP 175 · Atk 152 · Def 125 · SpA 110 · SpD 120 · Vel 93

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 48 | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 65 | Habilidad 2: Pulso Dragón<br>Dragon · Esp · Pot 60 | Definitiva: Enfado<br>Dragon · Fís · Pot 115 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 39 ×1 | 55 ×1,05 | 32 ×1 | 94 ×1 |
| Charmander | 47 ×1 | 63 ×1 | 38 ×1 | 111 ×1 |
| Squirtle | 34 ×1 | 47 ×1 | 34 ×1 | 81 ×1 |
| Pikachu | 44 ×1 | 56 ×0,95 | 38 ×1 | 103 ×1 |
| Gengar | 39 ×1 | 53 ×1 | 30 ×1 | 94 ×1 |
| Voltorb | 36 ×1 | 46 ×0,95 | 33 ×1 | 86 ×1 |
| Eevee | 45 ×1 | 61 ×1 | 34 ×1 | 107 ×1 |
| Donphan | 23 ×1 | 31 ×1 | 36 ×1 | 53 ×1 |
| Lucario | 31 ×0,95 | 44 ×1,00 | 30 ×0,95 | 74 ×0,95 |
| Greninja | 34 ×1 | 47 ×1 | 30 ×1 | 81 ×1 |
| Mewtwo | 29 ×1 | 38 ×1 | 26 ×1 | 68 ×1 |
| Mew | 27 ×1 | 37 ×1 | 25 ×1 | 65 ×1 |
| Onix | 16 ×1 | 21 ×0,95 | 36 ×1 | 38 ×1 |
| Scyther | 32 ×1 | 45 ×1,05 | 29 ×1 | 75 ×1 |
| Gyarados | 33 ×1 | 45 ×1 | 25 ×1 | 78 ×1 |
| Tyranitar | 25 ×1 | 31 ×0,95 | 25 ×1 | 58 ×1 |
| Articuno | 26 ×1 | 36 ×1 | 21 ×1 | 64 ×1 |
| Zapdos | 30 ×1 | 38 ×0,95 | 26 ×1 | 72 ×1 |
| Moltres | 30 ×1 | 40 ×1 | 27 ×1 | 71 ×1 |
| Raikou | 33 ×1 | 42 ×0,95 | 25 ×1 | 78 ×1 |
| Entei | 29 ×1 | 38 ×1 | 29 ×1 | 68 ×1 |
| Suicune | 25 ×1 | 34 ×1 | 25 ×1 | 59 ×1 |
| Lugia | 22 ×1 | 28 ×1 | 16 ×1 | 51 ×1 |
| Ho-Oh | 30 ×1 | 40 ×1 | 17 ×1 | 72 ×1 |
| Celebi | 25 ×1 | 34 ×1,05 | 23 ×1 | 58 ×1 |
| Kyogre | 33 ×1 | 45 ×1 | 25 ×1 | 78 ×1 |
| Groudon | 21 ×1 | 27 ×1 | 26 ×1 | 48 ×1 |
| Rayquaza | 31 ×1,05 | 40 ×1 | 28 ×1,05 | 75 ×1,05 |
| Zangoose | 39 ×1 | 53 ×1 | 36 ×1 | 94 ×1 |
| Cubone | 25 ×1 | 34 ×1 | 37 ×1 | 60 ×1 |
| Sneasel | 39 ×1 | 53 ×1 | 29 ×1 | 94 ×1 |
| Garchomp | 40 ×1,05 | 53 ×1 | 37 ×1,05 | 98 ×1,05 |
| Absol | 39 ×1 | 53 ×1 | 36 ×1 | 94 ×1 |
| Alakazam | 38 ×1 | 52 ×1 | 25 ×1 | 91 ×1 |
| Milotic | 39 ×1 | 53 ×1 | 36 ×1 | 94 ×1 |
| Gardevoir | 33 ×0,85 | 53 ×1 | 30 ×0,85 | 79 ×0,85 |
| Flygon | 40 ×1,05 | 53 ×1 | 37 ×1,05 | 98 ×1,05 |
| Arceus | 25 ×1 | 33 ×1 | 23 ×1 | 58 ×1 |
| Mimikyu | 33 ×0,85 | 53 ×1 | 30 ×0,85 | 79 ×0,85 |
| Tinkaton | 26 ×0,81 | 41 ×0,95 | 19 ×0,81 | 62 ×0,81 |
| Scizor | 24 ×0,95 | 35 ×1,00 | 27 ×0,95 | 60 ×0,95 |
| Darkrai | 27 ×1 | 37 ×1 | 25 ×1 | 65 ×1 |
| Aggron | 37 ×0,95 | 47 ×0,90 | 34 ×0,95 | 89 ×0,95 |
| Ampharos | 29 ×1 | 36 ×0,95 | 25 ×1 | 68 ×1 |
| Haxorus | 40 ×1,05 | 53 ×1 | 37 ×1,05 | 98 ×1,05 |
| Skarmory | 37 ×0,95 | 50 ×0,95 | 34 ×0,95 | 89 ×0,95 |
| Steelix | 37 ×0,95 | 50 ×0,95 | 34 ×0,95 | 89 ×0,95 |
| Zygarde | 40 ×1,05 | 53 ×1 | 37 ×1,05 | 98 ×1,05 |
| Giratina | 40 ×1,05 | 53 ×1 | 37 ×1,05 | 98 ×1,05 |
| Weavile | 37 ×1 | 51 ×1 | 27 ×1 | 89 ×1 |
| Blaziken | 32 ×1 | 45 ×1,05 | 29 ×1 | 75 ×1 |
| Braixen | 39 ×1 | 53 ×1 | 36 ×1 | 94 ×1 |
| **Mediana de daño** | 33 | 45 | 30 | 78 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Ampharos

Tipos: **Electric** · HP 165 · Atk 90 · Def 110 · SpA 130 · SpD 120 · Vel 70

| Rival | Básica: Impactrueno<br>Electric · Esp · Pot 45 | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 0 | Habilidad 2: Pantalla de Luz<br>Psychic · Esp · Pot 0 | Definitiva: Electrocañón<br>Electric · Esp · Pot 135 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 26 ×0,95 | Estado | Estado | 79 ×0,95 |
| Charmander | 34 ×1 | Estado | Estado | 102 ×1 |
| Squirtle | 31 ×1,05 | Estado | Estado | 94 ×1,05 |
| Pikachu | 31 ×0,95 | Estado | Estado | 94 ×0,95 |
| Gengar | 27 ×1 | Estado | Estado | 79 ×1 |
| Voltorb | 27 ×0,95 | Estado | Estado | 81 ×0,95 |
| Eevee | 30 ×1 | Estado | Estado | 89 ×1 |
| Donphan | 27 ×0,85 | Estado | Estado | 79 ×0,85 |
| Lucario | 28 ×1 | Estado | Estado | 84 ×1 |
| Greninja | 27 ×1,05 | Estado | Estado | 81 ×1,05 |
| Mewtwo | 24 ×1 | Estado | Estado | 69 ×1 |
| Mew | 23 ×1 | Estado | Estado | 66 ×1 |
| Onix | 27 ×0,85 | Estado | Estado | 79 ×0,85 |
| Scyther | 26 ×1,05 | Estado | Estado | 79 ×1,05 |
| Gyarados | 24 ×1,10 | Estado | Estado | 70 ×1,10 |
| Tyranitar | 22 ×1 | Estado | Estado | 64 ×1 |
| Articuno | 17 ×1,05 | Estado | Estado | 54 ×1,05 |
| Zapdos | 23 ×1,00 | Estado | Estado | 68 ×1,00 |
| Moltres | 26 ×1,05 | Estado | Estado | 75 ×1,05 |
| Raikou | 21 ×0,95 | Estado | Estado | 62 ×0,95 |
| Entei | 25 ×1 | Estado | Estado | 76 ×1 |
| Suicune | 24 ×1,05 | Estado | Estado | 69 ×1,05 |
| Lugia | 14 ×1,05 | Estado | Estado | 46 ×1,05 |
| Ho-Oh | 15 ×1,05 | Estado | Estado | 48 ×1,05 |
| Celebi | 18 ×0,95 | Estado | Estado | 54 ×0,95 |
| Kyogre | 23 ×1,05 | Estado | Estado | 66 ×1,05 |
| Groudon | 20 ×0,85 | Estado | Estado | 58 ×0,85 |
| Rayquaza | 24 ×1,00 | Estado | Estado | 71 ×1,00 |
| Zangoose | 32 ×1 | Estado | Estado | 94 ×1 |
| Cubone | 28 ×0,85 | Estado | Estado | 82 ×0,85 |
| Dragonite | 21 ×1,00 | Estado | Estado | 63 ×1,00 |
| Sneasel | 25 ×1 | Estado | Estado | 76 ×1 |
| Garchomp | 25 ×0,81 | Estado | Estado | 75 ×0,81 |
| Absol | 32 ×1 | Estado | Estado | 94 ×1 |
| Alakazam | 23 ×1 | Estado | Estado | 66 ×1 |
| Milotic | 33 ×1,05 | Estado | Estado | 98 ×1,05 |
| Gardevoir | 32 ×1 | Estado | Estado | 94 ×1 |
| Flygon | 25 ×0,81 | Estado | Estado | 75 ×0,81 |
| Arceus | 19 ×1 | Estado | Estado | 58 ×1 |
| Mimikyu | 32 ×1 | Estado | Estado | 94 ×1 |
| Tinkaton | 21 ×1 | Estado | Estado | 60 ×1 |
| Scizor | 25 ×1 | Estado | Estado | 76 ×1 |
| Darkrai | 23 ×1 | Estado | Estado | 66 ×1 |
| Aggron | 32 ×1 | Estado | Estado | 94 ×1 |
| Haxorus | 30 ×0,95 | Estado | Estado | 89 ×0,95 |
| Skarmory | 33 ×1,05 | Estado | Estado | 98 ×1,05 |
| Steelix | 27 ×0,85 | Estado | Estado | 79 ×0,85 |
| Zygarde | 25 ×0,81 | Estado | Estado | 75 ×0,81 |
| Giratina | 30 ×0,95 | Estado | Estado | 89 ×0,95 |
| Weavile | 25 ×1 | Estado | Estado | 72 ×1 |
| Blaziken | 25 ×1 | Estado | Estado | 76 ×1 |
| Braixen | 32 ×1 | Estado | Estado | 94 ×1 |
| **Mediana de daño** | 25 | — | — | 76 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Scizor

Tipos: **Bug / Steel** · HP 145 · Atk 150 · Def 120 · SpA 75 · SpD 100 · Vel 85

| Rival | Básica: Puño Bala<br>Steel · Fís · Pot 50 | Habilidad 1: Ida y Vuelta<br>Bug · Fís · Pot 62 | Habilidad 2: Respiro<br>Flying · Estado · Pot — | Definitiva: Tijera X<br>Bug · Fís · Pot 140 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 40 ×1 | 50 ×1,00 | Estado | 112 ×1,00 |
| Charmander | 45 ×0,95 | 56 ×0,95 | Estado | 125 ×0,95 |
| Squirtle | 33 ×0,95 | 44 ×1 | Estado | 98 ×1 |
| Pikachu | 42 ×0,95 | 55 ×1 | Estado | 126 ×1 |
| Gengar | 40 ×1 | 46 ×0,90 | Estado | 101 ×0,90 |
| Voltorb | 35 ×0,95 | 46 ×1 | Estado | 102 ×1 |
| Eevee | 47 ×1 | 57 ×1 | Estado | 129 ×1 |
| Donphan | 24 ×1 | 29 ×1 | Estado | 65 ×1 |
| Lucario | 32 ×0,95 | 37 ×0,90 | Estado | 84 ×0,90 |
| Greninja | 33 ×0,95 | 46 ×1,05 | Estado | 102 ×1,05 |
| Mewtwo | 30 ×1 | 38 ×1,05 | Estado | 86 ×1,05 |
| Mew | 28 ×1 | 36 ×1,05 | Estado | 81 ×1,05 |
| Onix | 16 ×1,05 | 21 ×1 | Estado | 47 ×1 |
| Scyther | 33 ×1 | 37 ×0,95 | Estado | 85 ×0,95 |
| Gyarados | 32 ×0,95 | 39 ×0,95 | Estado | 89 ×0,95 |
| Tyranitar | 26 ×1,05 | 32 ×1,05 | Estado | 73 ×1,05 |
| Articuno | 28 ×1,05 | 32 ×0,95 | Estado | 72 ×0,95 |
| Zapdos | 29 ×0,95 | 36 ×0,95 | Estado | 82 ×0,95 |
| Moltres | 29 ×0,95 | 34 ×0,90 | Estado | 77 ×0,90 |
| Raikou | 32 ×0,95 | 43 ×1 | Estado | 95 ×1 |
| Entei | 28 ×0,95 | 35 ×0,95 | Estado | 77 ×0,95 |
| Suicune | 23 ×0,95 | 32 ×1 | Estado | 71 ×1 |
| Lugia | 23 ×1 | 26 ×1,00 | Estado | 59 ×1,00 |
| Ho-Oh | 29 ×0,95 | 34 ×0,90 | Estado | 78 ×0,90 |
| Celebi | 25 ×1 | 34 ×1,10 | Estado | 77 ×1,10 |
| Kyogre | 32 ×0,95 | 42 ×1 | Estado | 94 ×1 |
| Groudon | 21 ×1 | 25 ×1 | Estado | 56 ×1 |
| Rayquaza | 31 ×1 | 36 ×0,95 | Estado | 82 ×0,95 |
| Zangoose | 40 ×1 | 51 ×1 | Estado | 113 ×1 |
| Cubone | 26 ×1 | 32 ×1 | Estado | 72 ×1 |
| Dragonite | 26 ×1 | 30 ×0,95 | Estado | 68 ×0,95 |
| Sneasel | 42 ×1,05 | 53 ×1,05 | Estado | 118 ×1,05 |
| Garchomp | 40 ×1 | 51 ×1 | Estado | 113 ×1 |
| Absol | 40 ×1 | 53 ×1,05 | Estado | 118 ×1,05 |
| Alakazam | 39 ×1 | 51 ×1,05 | Estado | 115 ×1,05 |
| Milotic | 38 ×0,95 | 51 ×1 | Estado | 113 ×1 |
| Gardevoir | 42 ×1,05 | 50 ×1,00 | Estado | 112 ×1,00 |
| Flygon | 40 ×1 | 51 ×1 | Estado | 113 ×1 |
| Arceus | 25 ×1 | 31 ×1 | Estado | 70 ×1 |
| Mimikyu | 42 ×1,05 | 46 ×0,90 | Estado | 101 ×0,90 |
| Tinkaton | 33 ×1,00 | 37 ×0,90 | Estado | 83 ×0,90 |
| Darkrai | 28 ×1 | 36 ×1,05 | Estado | 81 ×1,05 |
| Aggron | 39 ×1,00 | 48 ×0,95 | Estado | 107 ×0,95 |
| Ampharos | 28 ×0,95 | 37 ×1 | Estado | 82 ×1 |
| Haxorus | 40 ×1 | 51 ×1 | Estado | 113 ×1 |
| Skarmory | 38 ×0,95 | 46 ×0,90 | Estado | 101 ×0,90 |
| Steelix | 38 ×0,95 | 48 ×0,95 | Estado | 107 ×0,95 |
| Zygarde | 40 ×1 | 51 ×1 | Estado | 113 ×1 |
| Giratina | 40 ×1 | 48 ×0,95 | Estado | 107 ×0,95 |
| Weavile | 39 ×1,05 | 50 ×1,05 | Estado | 111 ×1,05 |
| Blaziken | 31 ×0,95 | 35 ×0,90 | Estado | 81 ×0,90 |
| Braixen | 38 ×0,95 | 48 ×0,95 | Estado | 107 ×0,95 |
| **Mediana de daño** | 33 | 43 | — | 95 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Sneasel

Tipos: **Dark / Ice** · HP 140 · Atk 125 · Def 80 · SpA 60 · SpD 100 · Vel 145

| Rival | Básica: Garra Umbría<br>Dark · Fís · Pot 48 | Habilidad 1: Canto Helado<br>Ice · Fís · Pot 55 | Habilidad 2: Golpe Bajo<br>Dark · Fís · Pot 75 | Definitiva: Tajo Gélido<br>Ice · Fís · Pot 130 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 33 ×1 | 38 ×1,05 | 51 ×1 | 92 ×1,05 |
| Charmander | 38 ×1 | 41 ×0,95 | 59 ×1 | 96 ×0,95 |
| Squirtle | 28 ×1 | 30 ×0,95 | 44 ×1 | 72 ×0,95 |
| Pikachu | 36 ×1 | 42 ×1 | 56 ×1 | 97 ×1 |
| Gengar | 34 ×1,05 | 37 ×1 | 53 ×1,05 | 88 ×1 |
| Voltorb | 30 ×1 | 34 ×1 | 46 ×1 | 79 ×1 |
| Eevee | 37 ×1 | 43 ×1 | 57 ×1 | 100 ×1 |
| Donphan | 18 ×1 | 23 ×1,05 | 29 ×1 | 53 ×1,05 |
| Lucario | 25 ×0,95 | 29 ×0,95 | 39 ×0,95 | 69 ×0,95 |
| Greninja | 26 ×0,95 | 30 ×0,95 | 41 ×0,95 | 72 ×0,95 |
| Mewtwo | 26 ×1,05 | 27 ×1 | 38 ×1,05 | 64 ×1 |
| Mew | 24 ×1,05 | 26 ×1 | 36 ×1,05 | 61 ×1 |
| Onix | 13 ×1 | 15 ×1,05 | 22 ×1 | 37 ×1,05 |
| Scyther | 26 ×1 | 31 ×1,05 | 40 ×1 | 73 ×1,05 |
| Gyarados | 27 ×1 | 30 ×1,00 | 42 ×1 | 72 ×1,00 |
| Tyranitar | 19 ×0,95 | 24 ×1 | 29 ×0,95 | 54 ×1 |
| Articuno | 23 ×1 | 24 ×1,00 | 34 ×1 | 57 ×1,00 |
| Zapdos | 25 ×1 | 29 ×1,05 | 38 ×1 | 70 ×1,05 |
| Moltres | 25 ×1 | 27 ×1,00 | 38 ×1 | 65 ×1,00 |
| Raikou | 27 ×1 | 31 ×1 | 43 ×1 | 74 ×1 |
| Entei | 25 ×1 | 25 ×0,95 | 37 ×1 | 60 ×0,95 |
| Suicune | 21 ×1 | 22 ×0,95 | 32 ×1 | 52 ×0,95 |
| Lugia | 17 ×1,05 | 22 ×1,05 | 28 ×1,05 | 49 ×1,05 |
| Ho-Oh | 25 ×1 | 27 ×1,00 | 38 ×1 | 66 ×1,00 |
| Celebi | 22 ×1,05 | 25 ×1,05 | 32 ×1,05 | 56 ×1,05 |
| Kyogre | 27 ×1 | 29 ×0,95 | 42 ×1 | 69 ×0,95 |
| Groudon | 16 ×1 | 18 ×1,05 | 25 ×1 | 46 ×1,05 |
| Rayquaza | 25 ×1 | 30 ×1,10 | 38 ×1 | 73 ×1,10 |
| Zangoose | 33 ×1 | 37 ×1 | 51 ×1 | 88 ×1 |
| Cubone | 22 ×1 | 26 ×1,05 | 33 ×1 | 58 ×1,05 |
| Dragonite | 22 ×1 | 27 ×1,10 | 33 ×1 | 61 ×1,10 |
| Garchomp | 33 ×1 | 40 ×1,10 | 51 ×1 | 97 ×1,10 |
| Absol | 31 ×0,95 | 37 ×1 | 48 ×0,95 | 88 ×1 |
| Alakazam | 33 ×1,05 | 36 ×1 | 52 ×1,05 | 86 ×1 |
| Milotic | 33 ×1 | 35 ×0,95 | 51 ×1 | 83 ×0,95 |
| Gardevoir | 32 ×1,00 | 37 ×1 | 50 ×1,00 | 88 ×1 |
| Flygon | 33 ×1 | 40 ×1,10 | 51 ×1 | 97 ×1,10 |
| Arceus | 21 ×1 | 24 ×1 | 31 ×1 | 54 ×1 |
| Mimikyu | 32 ×1,00 | 37 ×1 | 50 ×1,00 | 88 ×1 |
| Tinkaton | 25 ×0,95 | 29 ×0,95 | 39 ×0,95 | 68 ×0,95 |
| Scizor | 23 ×1 | 23 ×0,95 | 34 ×1 | 55 ×0,95 |
| Darkrai | 21 ×0,95 | 26 ×1 | 33 ×0,95 | 61 ×1 |
| Aggron | 33 ×1 | 35 ×0,95 | 51 ×1 | 83 ×0,95 |
| Ampharos | 25 ×1 | 27 ×1 | 37 ×1 | 64 ×1 |
| Haxorus | 33 ×1 | 38 ×1,05 | 51 ×1 | 92 ×1,05 |
| Skarmory | 33 ×1 | 36 ×1,00 | 51 ×1 | 87 ×1,00 |
| Steelix | 33 ×1 | 36 ×1,00 | 51 ×1 | 87 ×1,00 |
| Zygarde | 33 ×1 | 40 ×1,10 | 51 ×1 | 97 ×1,10 |
| Giratina | 34 ×1,05 | 38 ×1,05 | 53 ×1,05 | 92 ×1,05 |
| Weavile | 29 ×0,95 | 33 ×0,95 | 45 ×0,95 | 77 ×0,95 |
| Blaziken | 24 ×0,95 | 28 ×0,95 | 38 ×0,95 | 66 ×0,95 |
| Braixen | 33 ×1 | 35 ×0,95 | 51 ×1 | 83 ×0,95 |
| **Mediana de daño** | 27 | 30 | 42 | 72 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Weavile

Tipos: **Dark / Ice** · HP 150 · Atk 145 · Def 85 · SpA 65 · SpD 105 · Vel 150

| Rival | Básica: Garra Umbría<br>Dark · Fís · Pot 50 | Habilidad 1: Puño Hielo<br>Ice · Fís · Pot 68 | Habilidad 2: Golpe Bajo<br>Dark · Fís · Pot 58 | Definitiva: Cuchillada Nocturna<br>Dark · Fís · Pot 135 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 38 ×1 | 55 ×1,05 | 46 ×1 | 105 ×1 |
| Charmander | 46 ×1 | 59 ×0,95 | 53 ×1 | 123 ×1 |
| Squirtle | 34 ×1 | 44 ×0,95 | 39 ×1 | 91 ×1 |
| Pikachu | 44 ×1 | 59 ×1 | 51 ×1 | 116 ×1 |
| Gengar | 39 ×1,05 | 53 ×1 | 48 ×1,05 | 110 ×1,05 |
| Voltorb | 36 ×1 | 49 ×1 | 42 ×1 | 95 ×1 |
| Eevee | 45 ×1 | 60 ×1 | 51 ×1 | 120 ×1 |
| Donphan | 23 ×1 | 31 ×1,05 | 26 ×1 | 60 ×1 |
| Lucario | 31 ×0,95 | 42 ×0,95 | 36 ×0,95 | 83 ×0,95 |
| Greninja | 32 ×0,95 | 44 ×0,95 | 37 ×0,95 | 86 ×0,95 |
| Mewtwo | 30 ×1,05 | 38 ×1 | 34 ×1,05 | 80 ×1,05 |
| Mew | 28 ×1,05 | 37 ×1 | 33 ×1,05 | 76 ×1,05 |
| Onix | 16 ×1 | 24 ×1,05 | 18 ×1 | 44 ×1 |
| Scyther | 31 ×1 | 45 ×1,05 | 37 ×1 | 85 ×1 |
| Gyarados | 33 ×1 | 44 ×1,00 | 38 ×1 | 88 ×1 |
| Tyranitar | 23 ×0,95 | 33 ×1 | 26 ×0,95 | 61 ×0,95 |
| Articuno | 26 ×1 | 35 ×1,00 | 30 ×1 | 70 ×1 |
| Zapdos | 30 ×1 | 42 ×1,05 | 35 ×1 | 80 ×1 |
| Moltres | 30 ×1 | 38 ×1,00 | 34 ×1 | 79 ×1 |
| Raikou | 33 ×1 | 45 ×1 | 38 ×1 | 89 ×1 |
| Entei | 29 ×1 | 36 ×0,95 | 33 ×1 | 77 ×1 |
| Suicune | 25 ×1 | 32 ×0,95 | 29 ×1 | 66 ×1 |
| Lugia | 23 ×1,05 | 29 ×1,05 | 26 ×1,05 | 58 ×1,05 |
| Ho-Oh | 30 ×1 | 39 ×1,00 | 35 ×1 | 80 ×1 |
| Celebi | 26 ×1,05 | 34 ×1,05 | 29 ×1,05 | 68 ×1,05 |
| Kyogre | 33 ×1 | 42 ×0,95 | 38 ×1 | 88 ×1 |
| Groudon | 19 ×1 | 28 ×1,05 | 24 ×1 | 52 ×1 |
| Rayquaza | 30 ×1 | 44 ×1,10 | 35 ×1 | 80 ×1 |
| Zangoose | 38 ×1 | 53 ×1 | 46 ×1 | 105 ×1 |
| Cubone | 25 ×1 | 35 ×1,05 | 29 ×1 | 67 ×1 |
| Dragonite | 25 ×1 | 37 ×1,10 | 29 ×1 | 67 ×1 |
| Sneasel | 36 ×0,95 | 50 ×0,95 | 43 ×0,95 | 99 ×0,95 |
| Garchomp | 38 ×1 | 58 ×1,10 | 46 ×1 | 105 ×1 |
| Absol | 36 ×0,95 | 53 ×1 | 43 ×0,95 | 99 ×0,95 |
| Alakazam | 39 ×1,05 | 51 ×1 | 47 ×1,05 | 107 ×1,05 |
| Milotic | 38 ×1 | 50 ×0,95 | 46 ×1 | 105 ×1 |
| Gardevoir | 37 ×1,00 | 53 ×1 | 45 ×1,00 | 104 ×1,00 |
| Flygon | 38 ×1 | 58 ×1,10 | 46 ×1 | 105 ×1 |
| Arceus | 25 ×1 | 33 ×1 | 28 ×1 | 65 ×1 |
| Mimikyu | 37 ×1,00 | 53 ×1 | 45 ×1,00 | 104 ×1,00 |
| Tinkaton | 30 ×0,95 | 41 ×0,95 | 36 ×0,95 | 82 ×0,95 |
| Scizor | 26 ×1 | 34 ×0,95 | 30 ×1 | 70 ×1 |
| Darkrai | 25 ×0,95 | 37 ×1 | 30 ×0,95 | 69 ×0,95 |
| Aggron | 38 ×1 | 50 ×0,95 | 46 ×1 | 105 ×1 |
| Ampharos | 29 ×1 | 38 ×1 | 33 ×1 | 77 ×1 |
| Haxorus | 38 ×1 | 55 ×1,05 | 46 ×1 | 105 ×1 |
| Skarmory | 38 ×1 | 52 ×1,00 | 46 ×1 | 105 ×1 |
| Steelix | 38 ×1 | 52 ×1,00 | 46 ×1 | 105 ×1 |
| Zygarde | 38 ×1 | 58 ×1,10 | 46 ×1 | 105 ×1 |
| Giratina | 39 ×1,05 | 55 ×1,05 | 48 ×1,05 | 110 ×1,05 |
| Blaziken | 29 ×0,95 | 40 ×0,95 | 35 ×0,95 | 80 ×0,95 |
| Braixen | 38 ×1 | 50 ×0,95 | 46 ×1 | 105 ×1 |
| **Mediana de daño** | 33 | 44 | 38 | 87 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Mewtwo

Tipos: **Psychic** · HP 181 · Atk 130 · Def 110 · SpA 174 · SpD 110 · Vel 150

| Rival | Básica: Telequinesis<br>Psychic · Esp · Pot 40 | Habilidad 1: Barrera Psíquica<br>Psychic · Estado · Pot — | Habilidad 2: Psíquico<br>Psychic · Esp · Pot 80 | Definitiva: Psicoataque<br>Psychic · Esp · Pot 100 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 35 ×1,05 | Estado | 70 ×1,05 | 88 ×1,05 |
| Charmander | 40 ×1 | Estado | 80 ×1 | 101 ×1 |
| Squirtle | 36 ×1 | Estado | 71 ×1 | 90 ×1 |
| Pikachu | 39 ×1 | Estado | 78 ×1 | 98 ×1 |
| Gengar | 33 ×1,05 | Estado | 67 ×1,05 | 81 ×1,05 |
| Voltorb | 34 ×1 | Estado | 68 ×1 | 86 ×1 |
| Eevee | 36 ×1 | Estado | 71 ×1 | 89 ×1 |
| Donphan | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Lucario | 33 ×1,00 | Estado | 66 ×1,00 | 83 ×1,00 |
| Greninja | 26 ×0,85 | Estado | 53 ×0,85 | 65 ×0,85 |
| Mew | 24 ×0,95 | Estado | 49 ×0,95 | 61 ×0,95 |
| Onix | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Scyther | 30 ×1 | Estado | 60 ×1 | 75 ×1 |
| Gyarados | 25 ×1 | Estado | 51 ×1 | 63 ×1 |
| Tyranitar | 21 ×0,85 | Estado | 43 ×0,85 | 53 ×0,85 |
| Articuno | 22 ×1 | Estado | 42 ×1 | 51 ×1 |
| Zapdos | 27 ×1 | Estado | 54 ×1 | 68 ×1 |
| Moltres | 29 ×1 | Estado | 57 ×1 | 71 ×1 |
| Raikou | 26 ×1 | Estado | 52 ×1 | 65 ×1 |
| Entei | 30 ×1 | Estado | 60 ×1 | 75 ×1 |
| Suicune | 26 ×1 | Estado | 52 ×1 | 65 ×1 |
| Lugia | 16 ×0,95 | Estado | 33 ×0,95 | 41 ×0,95 |
| Ho-Oh | 18 ×1 | Estado | 37 ×1 | 46 ×1 |
| Celebi | 22 ×0,95 | Estado | 43 ×0,95 | 54 ×0,95 |
| Kyogre | 25 ×1 | Estado | 50 ×1 | 63 ×1 |
| Groudon | 27 ×1 | Estado | 54 ×1 | 68 ×1 |
| Rayquaza | 29 ×1 | Estado | 57 ×1 | 71 ×1 |
| Zangoose | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Cubone | 38 ×1 | Estado | 77 ×1 | 96 ×1 |
| Dragonite | 25 ×1 | Estado | 51 ×1 | 63 ×1 |
| Sneasel | 25 ×0,85 | Estado | 51 ×0,85 | 63 ×0,85 |
| Garchomp | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Absol | 32 ×0,85 | Estado | 63 ×0,85 | 79 ×0,85 |
| Alakazam | 24 ×0,95 | Estado | 49 ×0,95 | 61 ×0,95 |
| Milotic | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Gardevoir | 36 ×0,95 | Estado | 71 ×0,95 | 88 ×0,95 |
| Flygon | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Arceus | 24 ×1 | Estado | 47 ×1 | 57 ×1 |
| Mimikyu | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Tinkaton | 23 ×0,95 | Estado | 45 ×0,95 | 57 ×0,95 |
| Scizor | 28 ×0,95 | Estado | 57 ×0,95 | 71 ×0,95 |
| Darkrai | 22 ×0,85 | Estado | 44 ×0,85 | 55 ×0,85 |
| Aggron | 36 ×0,95 | Estado | 71 ×0,95 | 88 ×0,95 |
| Ampharos | 25 ×1 | Estado | 51 ×1 | 63 ×1 |
| Haxorus | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Skarmory | 36 ×0,95 | Estado | 71 ×0,95 | 88 ×0,95 |
| Steelix | 36 ×0,95 | Estado | 71 ×0,95 | 88 ×0,95 |
| Zygarde | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Giratina | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| Weavile | 24 ×0,85 | Estado | 48 ×0,85 | 60 ×0,85 |
| Blaziken | 31 ×1,05 | Estado | 63 ×1,05 | 78 ×1,05 |
| Braixen | 38 ×1 | Estado | 75 ×1 | 93 ×1 |
| **Mediana de daño** | 31 | — | 62 | 77 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Mew

Tipos: **Psychic** · HP 169 · Atk 120 · Def 115 · SpA 120 · SpD 115 · Vel 120

| Rival | Básica: Golpe Psíquico<br>Psychic · Esp · Pot 45 | Habilidad 1: Agilidad<br>Psychic · Fís · Pot 0 | Habilidad 2: Premonición<br>Psychic · Esp · Pot 80 | Definitiva: Recuperación<br>Psychic · Esp · Pot 0/s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 27 ×1,05 | Estado | 48 ×1,05 | Estado |
| Charmander | 32 ×1 | Estado | 56 ×1 | Estado |
| Squirtle | 28 ×1 | Estado | 50 ×1 | Estado |
| Pikachu | 31 ×1 | Estado | 54 ×1 | Estado |
| Gengar | 26 ×1,05 | Estado | 46 ×1,05 | Estado |
| Voltorb | 27 ×1 | Estado | 48 ×1 | Estado |
| Eevee | 27 ×1 | Estado | 49 ×1 | Estado |
| Donphan | 29 ×1 | Estado | 51 ×1 | Estado |
| Lucario | 25 ×1,00 | Estado | 45 ×1,00 | Estado |
| Greninja | 21 ×0,85 | Estado | 37 ×0,85 | Estado |
| Mewtwo | 20 ×0,95 | Estado | 36 ×0,95 | Estado |
| Onix | 29 ×1 | Estado | 51 ×1 | Estado |
| Scyther | 24 ×1 | Estado | 42 ×1 | Estado |
| Gyarados | 19 ×1 | Estado | 35 ×1 | Estado |
| Tyranitar | 16 ×0,85 | Estado | 29 ×0,85 | Estado |
| Articuno | 16 ×1 | Estado | 29 ×1 | Estado |
| Zapdos | 22 ×1 | Estado | 38 ×1 | Estado |
| Moltres | 23 ×1 | Estado | 39 ×1 | Estado |
| Raikou | 21 ×1 | Estado | 36 ×1 | Estado |
| Entei | 24 ×1 | Estado | 42 ×1 | Estado |
| Suicune | 21 ×1 | Estado | 36 ×1 | Estado |
| Lugia | 12 ×0,95 | Estado | 23 ×0,95 | Estado |
| Ho-Oh | 14 ×1 | Estado | 25 ×1 | Estado |
| Celebi | 17 ×0,95 | Estado | 30 ×0,95 | Estado |
| Kyogre | 19 ×1 | Estado | 34 ×1 | Estado |
| Groudon | 22 ×1 | Estado | 38 ×1 | Estado |
| Rayquaza | 23 ×1 | Estado | 39 ×1 | Estado |
| Zangoose | 29 ×1 | Estado | 51 ×1 | Estado |
| Cubone | 30 ×1 | Estado | 53 ×1 | Estado |
| Dragonite | 19 ×1 | Estado | 35 ×1 | Estado |
| Sneasel | 20 ×0,85 | Estado | 35 ×0,85 | Estado |
| Garchomp | 29 ×1 | Estado | 51 ×1 | Estado |
| Absol | 24 ×0,85 | Estado | 43 ×0,85 | Estado |
| Alakazam | 19 ×0,95 | Estado | 34 ×0,95 | Estado |
| Milotic | 29 ×1 | Estado | 51 ×1 | Estado |
| Gardevoir | 27 ×0,95 | Estado | 48 ×0,95 | Estado |
| Flygon | 29 ×1 | Estado | 51 ×1 | Estado |
| Arceus | 18 ×1 | Estado | 32 ×1 | Estado |
| Mimikyu | 29 ×1 | Estado | 51 ×1 | Estado |
| Tinkaton | 18 ×0,95 | Estado | 31 ×0,95 | Estado |
| Scizor | 22 ×0,95 | Estado | 39 ×0,95 | Estado |
| Darkrai | 17 ×0,85 | Estado | 30 ×0,85 | Estado |
| Aggron | 27 ×0,95 | Estado | 48 ×0,95 | Estado |
| Ampharos | 19 ×1 | Estado | 35 ×1 | Estado |
| Haxorus | 29 ×1 | Estado | 51 ×1 | Estado |
| Skarmory | 27 ×0,95 | Estado | 48 ×0,95 | Estado |
| Steelix | 27 ×0,95 | Estado | 48 ×0,95 | Estado |
| Zygarde | 29 ×1 | Estado | 51 ×1 | Estado |
| Giratina | 29 ×1 | Estado | 51 ×1 | Estado |
| Weavile | 19 ×0,85 | Estado | 33 ×0,85 | Estado |
| Blaziken | 25 ×1,05 | Estado | 44 ×1,05 | Estado |
| Braixen | 29 ×1 | Estado | 51 ×1 | Estado |
| **Mediana de daño** | 24 | — | 43 | — |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Scyther

Tipos: **Bug / Flying** · HP 145 · Atk 130 · Def 100 · SpA 75 · SpD 100 · Vel 125

| Rival | Básica: Golpe Furia<br>Bug · Fís · Pot 52 | Habilidad 1: Corte Aéreo<br>Flying · Fís · Pot 60 | Habilidad 2: Danza Espada<br>Normal · Estado · Pot — | Definitiva: Tijera X<br>Bug · Fís · Pot 140 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 36 ×1,00 | 44 ×1,05 | Estado | 97 ×1,00 |
| Charmander | 40 ×0,95 | 50 ×1 | Estado | 109 ×0,95 |
| Squirtle | 32 ×1 | 37 ×1 | Estado | 86 ×1 |
| Pikachu | 40 ×1 | 44 ×0,95 | Estado | 109 ×1 |
| Gengar | 33 ×0,90 | 42 ×1 | Estado | 88 ×0,90 |
| Voltorb | 33 ×1 | 36 ×0,95 | Estado | 90 ×1 |
| Eevee | 42 ×1 | 49 ×1 | Estado | 112 ×1 |
| Donphan | 22 ×1 | 25 ×1 | Estado | 56 ×1 |
| Lucario | 27 ×0,90 | 34 ×1,00 | Estado | 73 ×0,90 |
| Greninja | 33 ×1,05 | 37 ×1 | Estado | 90 ×1,05 |
| Mewtwo | 28 ×1,05 | 31 ×1 | Estado | 74 ×1,05 |
| Mew | 26 ×1,05 | 29 ×1 | Estado | 71 ×1,05 |
| Onix | 15 ×1 | 16 ×0,95 | Estado | 40 ×1 |
| Gyarados | 28 ×0,95 | 35 ×1 | Estado | 76 ×0,95 |
| Tyranitar | 24 ×1,05 | 24 ×0,95 | Estado | 63 ×1,05 |
| Articuno | 23 ×0,95 | 28 ×1 | Estado | 61 ×0,95 |
| Zapdos | 26 ×0,95 | 30 ×0,95 | Estado | 71 ×0,95 |
| Moltres | 25 ×0,90 | 32 ×1 | Estado | 66 ×0,90 |
| Raikou | 31 ×1 | 34 ×0,95 | Estado | 82 ×1 |
| Entei | 25 ×0,95 | 31 ×1 | Estado | 67 ×0,95 |
| Suicune | 24 ×1 | 27 ×1 | Estado | 63 ×1 |
| Lugia | 18 ×1,00 | 23 ×1 | Estado | 51 ×1,00 |
| Ho-Oh | 25 ×0,90 | 32 ×1 | Estado | 67 ×0,90 |
| Celebi | 25 ×1,10 | 27 ×1,05 | Estado | 66 ×1,10 |
| Kyogre | 30 ×1 | 35 ×1 | Estado | 81 ×1 |
| Groudon | 18 ×1 | 22 ×1 | Estado | 50 ×1 |
| Rayquaza | 26 ×0,95 | 32 ×1 | Estado | 71 ×0,95 |
| Zangoose | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Cubone | 24 ×1 | 27 ×1 | Estado | 64 ×1 |
| Dragonite | 22 ×0,95 | 27 ×1 | Estado | 60 ×0,95 |
| Sneasel | 38 ×1,05 | 42 ×1 | Estado | 102 ×1,05 |
| Garchomp | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Absol | 38 ×1,05 | 42 ×1 | Estado | 102 ×1,05 |
| Alakazam | 37 ×1,05 | 40 ×1 | Estado | 99 ×1,05 |
| Milotic | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Gardevoir | 36 ×1,00 | 42 ×1 | Estado | 97 ×1,00 |
| Flygon | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Arceus | 23 ×1 | 26 ×1 | Estado | 60 ×1 |
| Mimikyu | 33 ×0,90 | 42 ×1 | Estado | 88 ×0,90 |
| Tinkaton | 27 ×0,90 | 33 ×0,95 | Estado | 72 ×0,90 |
| Scizor | 23 ×0,95 | 27 ×1,00 | Estado | 61 ×0,95 |
| Darkrai | 26 ×1,05 | 29 ×1 | Estado | 71 ×1,05 |
| Aggron | 35 ×0,95 | 37 ×0,90 | Estado | 93 ×0,95 |
| Ampharos | 27 ×1 | 29 ×0,95 | Estado | 71 ×1 |
| Haxorus | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Skarmory | 33 ×0,90 | 39 ×0,95 | Estado | 88 ×0,90 |
| Steelix | 35 ×0,95 | 39 ×0,95 | Estado | 93 ×0,95 |
| Zygarde | 37 ×1 | 42 ×1 | Estado | 98 ×1 |
| Giratina | 35 ×0,95 | 42 ×1 | Estado | 93 ×0,95 |
| Weavile | 35 ×1,05 | 39 ×1 | Estado | 96 ×1,05 |
| Blaziken | 26 ×0,90 | 35 ×1,05 | Estado | 70 ×0,90 |
| Braixen | 35 ×0,95 | 42 ×1 | Estado | 93 ×0,95 |
| **Mediana de daño** | 31 | 35 | — | 82 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Donphan

Tipos: **Ground** · HP 165 · Atk 140 · Def 140 · SpA 80 · SpD 80 · Vel 70

| Rival | Básica: Cornada<br>Ground · Fís · Pot 52 | Habilidad 1: Giro Rápido<br>Normal · Fís · Pot 35 | Habilidad 2: Rodada<br>Rock · Fís · Pot 90 | Definitiva: Giga Impacto<br>Normal · Fís · Pot 145 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 38 ×1,00 | 25 ×1 | 61 ×0,95 | 104 ×1 |
| Charmander | 49 ×1,05 | 30 ×1 | 79 ×1,05 | 123 ×1 |
| Squirtle | 34 ×1 | 23 ×1 | 57 ×1 | 91 ×1 |
| Pikachu | 46 ×1,05 | 28 ×1 | 73 ×1 | 116 ×1 |
| Gengar | 40 ×1,05 | 21 ×0,85 | 61 ×0,95 | 88 ×0,85 |
| Voltorb | 37 ×1,05 | 24 ×1 | 60 ×1 | 95 ×1 |
| Eevee | 45 ×1 | 29 ×1 | 74 ×1 | 119 ×1 |
| Lucario | 34 ×1,05 | 20 ×0,95 | 48 ×0,90 | 82 ×0,95 |
| Greninja | 34 ×1 | 23 ×1 | 57 ×1 | 91 ×1 |
| Mewtwo | 29 ×1 | 19 ×1 | 48 ×1 | 76 ×1 |
| Mew | 27 ×1 | 18 ×1 | 46 ×1 | 73 ×1 |
| Onix | 16 ×1,05 | 11 ×0,95 | 25 ×0,95 | 40 ×0,95 |
| Scyther | 25 ×0,81 | 21 ×1 | 57 ×1,10 | 84 ×1 |
| Gyarados | 28 ×0,85 | 22 ×1 | 56 ×1,05 | 87 ×1 |
| Tyranitar | 26 ×1,05 | 15 ×0,95 | 40 ×1 | 60 ×0,95 |
| Articuno | 22 ×0,85 | 17 ×1 | 48 ×1,10 | 70 ×1 |
| Zapdos | 26 ×0,89 | 20 ×1 | 51 ×1,05 | 80 ×1 |
| Moltres | 26 ×0,89 | 20 ×1 | 54 ×1,10 | 79 ×1 |
| Raikou | 34 ×1,05 | 22 ×1 | 55 ×1 | 88 ×1 |
| Entei | 30 ×1,05 | 19 ×1 | 50 ×1,05 | 76 ×1 |
| Suicune | 25 ×1 | 16 ×1 | 41 ×1 | 66 ×1 |
| Lugia | 18 ×0,85 | 14 ×1 | 36 ×1,05 | 56 ×1 |
| Ho-Oh | 26 ×0,89 | 20 ×1 | 54 ×1,10 | 80 ×1 |
| Celebi | 23 ×0,95 | 16 ×1 | 40 ×1 | 64 ×1 |
| Kyogre | 33 ×1 | 22 ×1 | 54 ×1 | 87 ×1 |
| Groudon | 21 ×1 | 13 ×1 | 31 ×0,95 | 52 ×1 |
| Rayquaza | 25 ×0,85 | 20 ×1 | 51 ×1,05 | 80 ×1 |
| Zangoose | 39 ×1 | 25 ×1 | 65 ×1 | 104 ×1 |
| Cubone | 25 ×1 | 17 ×1 | 39 ×0,95 | 67 ×1 |
| Dragonite | 21 ×0,85 | 17 ×1 | 44 ×1,05 | 67 ×1 |
| Sneasel | 39 ×1 | 25 ×1 | 68 ×1,05 | 104 ×1 |
| Garchomp | 39 ×1 | 25 ×1 | 61 ×0,95 | 104 ×1 |
| Absol | 39 ×1 | 25 ×1 | 65 ×1 | 104 ×1 |
| Alakazam | 38 ×1 | 25 ×1 | 63 ×1 | 101 ×1 |
| Milotic | 39 ×1 | 25 ×1 | 65 ×1 | 104 ×1 |
| Gardevoir | 39 ×1 | 25 ×1 | 65 ×1 | 104 ×1 |
| Flygon | 39 ×1 | 25 ×1 | 61 ×0,95 | 104 ×1 |
| Arceus | 25 ×1 | 16 ×1 | 40 ×1 | 64 ×1 |
| Mimikyu | 39 ×1 | 21 ×0,85 | 65 ×1 | 88 ×0,85 |
| Tinkaton | 34 ×1,05 | 20 ×0,95 | 51 ×0,95 | 81 ×0,95 |
| Scizor | 25 ×1,00 | 16 ×0,95 | 43 ×1,00 | 66 ×0,95 |
| Darkrai | 27 ×1 | 18 ×1 | 46 ×1 | 73 ×1 |
| Aggron | 42 ×1,10 | 22 ×0,90 | 61 ×0,95 | 93 ×0,90 |
| Ampharos | 30 ×1,05 | 19 ×1 | 48 ×1 | 76 ×1 |
| Haxorus | 39 ×1 | 25 ×1 | 65 ×1 | 104 ×1 |
| Skarmory | 34 ×0,89 | 23 ×0,95 | 64 ×1,00 | 98 ×0,95 |
| Steelix | 40 ×1,05 | 23 ×0,95 | 58 ×0,90 | 98 ×0,95 |
| Zygarde | 39 ×1 | 25 ×1 | 61 ×0,95 | 104 ×1 |
| Giratina | 39 ×1 | 21 ×0,85 | 65 ×1 | 88 ×0,85 |
| Weavile | 37 ×1 | 24 ×1 | 64 ×1,05 | 98 ×1 |
| Blaziken | 33 ×1,05 | 21 ×1 | 51 ×1,00 | 84 ×1 |
| Braixen | 40 ×1,05 | 25 ×1 | 68 ×1,05 | 104 ×1 |
| **Mediana de daño** | 34 | 21 | 57 | 88 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Tyranitar

Tipos: **Rock / Dark** · HP 175 · Atk 154 · Def 130 · SpA 115 · SpD 120 · Vel 81

| Rival | Básica: Triturar<br>Dark · Fís · Pot 50 | Habilidad 1: Avalancha<br>Rock · Fís · Pot 55 | Habilidad 2: Terremoto<br>Ground · Fís · Pot 18/s | Definitiva: Roca Afilada<br>Rock · Fís · Pot 90 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 42 ×1 | 43 ×0,95 | 27 ×1,00 | 71 ×0,95 |
| Charmander | 49 ×1 | 55 ×1,05 | 37 ×1,05 | 92 ×1,05 |
| Squirtle | 36 ×1 | 39 ×1 | 27 ×1 | 65 ×1 |
| Pikachu | 47 ×1 | 51 ×1 | 37 ×1,05 | 82 ×1 |
| Gengar | 44 ×1,05 | 43 ×0,95 | 32 ×1,05 | 71 ×0,95 |
| Voltorb | 38 ×1 | 42 ×1 | 27 ×1,05 | 68 ×1 |
| Eevee | 48 ×1 | 52 ×1 | 37 ×1 | 86 ×1 |
| Donphan | 25 ×1 | 24 ×0,95 | 17 ×1 | 40 ×0,95 |
| Lucario | 33 ×0,95 | 34 ×0,90 | 27 ×1,05 | 56 ×0,90 |
| Greninja | 34 ×0,95 | 39 ×1 | 27 ×1 | 65 ×1 |
| Mewtwo | 31 ×1,05 | 33 ×1 | 22 ×1 | 54 ×1 |
| Mew | 30 ×1,05 | 32 ×1 | 22 ×1 | 52 ×1 |
| Onix | 17 ×1 | 18 ×0,95 | 12 ×1,05 | 29 ×0,95 |
| Scyther | 33 ×1 | 40 ×1,10 | 21 ×0,81 | 65 ×1,10 |
| Gyarados | 35 ×1 | 39 ×1,05 | 21 ×0,85 | 66 ×1,05 |
| Articuno | 28 ×1 | 34 ×1,10 | 17 ×0,85 | 55 ×1,10 |
| Zapdos | 32 ×1 | 36 ×1,05 | 17 ×0,89 | 59 ×1,05 |
| Moltres | 31 ×1 | 38 ×1,10 | 17 ×0,89 | 61 ×1,10 |
| Raikou | 35 ×1 | 38 ×1 | 27 ×1,05 | 64 ×1 |
| Entei | 30 ×1 | 34 ×1,05 | 22 ×1,05 | 56 ×1,05 |
| Suicune | 26 ×1 | 29 ×1 | 17 ×1 | 48 ×1 |
| Lugia | 24 ×1,05 | 26 ×1,05 | 12 ×0,85 | 40 ×1,05 |
| Ho-Oh | 32 ×1 | 38 ×1,10 | 17 ×0,89 | 62 ×1,10 |
| Celebi | 27 ×1,05 | 28 ×1 | 12 ×0,95 | 46 ×1 |
| Kyogre | 35 ×1 | 38 ×1 | 27 ×1 | 63 ×1 |
| Groudon | 22 ×1 | 22 ×0,95 | 12 ×1 | 36 ×0,95 |
| Rayquaza | 32 ×1 | 36 ×1,05 | 17 ×0,85 | 59 ×1,05 |
| Zangoose | 42 ×1 | 46 ×1 | 32 ×1 | 75 ×1 |
| Cubone | 27 ×1 | 27 ×0,95 | 17 ×1 | 45 ×0,95 |
| Dragonite | 27 ×1 | 30 ×1,05 | 12 ×0,85 | 50 ×1,05 |
| Sneasel | 39 ×0,95 | 48 ×1,05 | 32 ×1 | 78 ×1,05 |
| Garchomp | 42 ×1 | 43 ×0,95 | 32 ×1 | 71 ×0,95 |
| Absol | 39 ×0,95 | 46 ×1 | 32 ×1 | 75 ×1 |
| Alakazam | 42 ×1,05 | 45 ×1 | 32 ×1 | 73 ×1 |
| Milotic | 42 ×1 | 46 ×1 | 32 ×1 | 75 ×1 |
| Gardevoir | 41 ×1,00 | 46 ×1 | 32 ×1 | 75 ×1 |
| Flygon | 42 ×1 | 43 ×0,95 | 32 ×1 | 71 ×0,95 |
| Arceus | 26 ×1 | 28 ×1 | 17 ×1 | 46 ×1 |
| Mimikyu | 41 ×1,00 | 46 ×1 | 32 ×1 | 75 ×1 |
| Tinkaton | 32 ×0,95 | 36 ×0,95 | 27 ×1,05 | 57 ×0,95 |
| Scizor | 28 ×1 | 30 ×1,00 | 17 ×1,00 | 49 ×1,00 |
| Darkrai | 27 ×0,95 | 32 ×1 | 22 ×1 | 52 ×1 |
| Aggron | 42 ×1 | 43 ×0,95 | 32 ×1,10 | 71 ×0,95 |
| Ampharos | 30 ×1 | 33 ×1 | 22 ×1,05 | 54 ×1 |
| Haxorus | 42 ×1 | 46 ×1 | 32 ×1 | 75 ×1 |
| Skarmory | 42 ×1 | 45 ×1,00 | 27 ×0,89 | 74 ×1,00 |
| Steelix | 42 ×1 | 41 ×0,90 | 32 ×1,05 | 67 ×0,90 |
| Zygarde | 42 ×1 | 43 ×0,95 | 32 ×1 | 71 ×0,95 |
| Giratina | 44 ×1,05 | 46 ×1 | 32 ×1 | 75 ×1 |
| Weavile | 36 ×0,95 | 45 ×1,05 | 32 ×1 | 73 ×1,05 |
| Blaziken | 31 ×0,95 | 36 ×1,00 | 27 ×1,05 | 58 ×1,00 |
| Braixen | 42 ×1 | 48 ×1,05 | 32 ×1,05 | 78 ×1,05 |
| **Mediana de daño** | 35 | 39 | 27 | 65 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Onix

Tipos: **Rock / Ground** · HP 135 · Atk 75 · Def 195 · SpA 54 · SpD 80 · Vel 90

| Rival | Básica: Atadura<br>Rock · Fís · Pot 84 | Habilidad 1: Lanzarrocas<br>Rock · Fís · Pot 112 | Habilidad 2: Excavar<br>Ground · Fís · Pot 95 | Definitiva: Fisura<br>Ground · Fís · Pot 180 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 32 ×0,95 | 43 ×0,95 | 37 ×1,00 | 72 ×1,00 |
| Charmander | 40 ×1,05 | 55 ×1,05 | 48 ×1,05 | 90 ×1,05 |
| Squirtle | 30 ×1 | 39 ×1 | 34 ×1 | 64 ×1 |
| Pikachu | 38 ×1 | 51 ×1 | 45 ×1,05 | 84 ×1,05 |
| Gengar | 32 ×0,95 | 43 ×0,95 | 39 ×1,05 | 76 ×1,05 |
| Voltorb | 31 ×1 | 42 ×1 | 36 ×1,05 | 69 ×1,05 |
| Eevee | 38 ×1 | 51 ×1 | 44 ×1 | 82 ×1 |
| Donphan | 18 ×0,95 | 24 ×0,95 | 23 ×1 | 42 ×1 |
| Lucario | 25 ×0,90 | 34 ×0,90 | 33 ×1,05 | 63 ×1,05 |
| Greninja | 30 ×1 | 39 ×1 | 34 ×1 | 64 ×1 |
| Mewtwo | 25 ×1 | 33 ×1 | 28 ×1 | 53 ×1 |
| Mew | 25 ×1 | 32 ×1 | 27 ×1 | 51 ×1 |
| Scyther | 29 ×1,10 | 39 ×1,10 | 25 ×0,81 | 46 ×0,81 |
| Gyarados | 29 ×1,05 | 39 ×1,05 | 27 ×0,85 | 51 ×0,85 |
| Tyranitar | 22 ×1 | 28 ×1 | 26 ×1,05 | 47 ×1,05 |
| Articuno | 26 ×1,10 | 33 ×1,10 | 22 ×0,85 | 41 ×0,85 |
| Zapdos | 27 ×1,05 | 36 ×1,05 | 25 ×0,89 | 49 ×0,89 |
| Moltres | 28 ×1,10 | 37 ×1,10 | 25 ×0,89 | 49 ×0,89 |
| Raikou | 29 ×1 | 38 ×1 | 34 ×1,05 | 64 ×1,05 |
| Entei | 26 ×1,05 | 34 ×1,05 | 29 ×1,05 | 55 ×1,05 |
| Suicune | 22 ×1 | 29 ×1 | 25 ×1 | 46 ×1 |
| Lugia | 18 ×1,05 | 26 ×1,05 | 17 ×0,85 | 32 ×0,85 |
| Ho-Oh | 28 ×1,10 | 38 ×1,10 | 25 ×0,89 | 49 ×0,89 |
| Celebi | 22 ×1 | 28 ×1 | 23 ×0,95 | 42 ×0,95 |
| Kyogre | 28 ×1 | 38 ×1 | 32 ×1 | 60 ×1 |
| Groudon | 16 ×0,95 | 22 ×0,95 | 19 ×1 | 37 ×1 |
| Rayquaza | 27 ×1,05 | 36 ×1,05 | 24 ×0,85 | 46 ×0,85 |
| Zangoose | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Cubone | 21 ×0,95 | 27 ×0,95 | 25 ×1 | 47 ×1 |
| Dragonite | 24 ×1,05 | 30 ×1,05 | 21 ×0,85 | 39 ×0,85 |
| Sneasel | 35 ×1,05 | 48 ×1,05 | 38 ×1 | 73 ×1 |
| Garchomp | 32 ×0,95 | 43 ×0,95 | 38 ×1 | 73 ×1 |
| Absol | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Alakazam | 33 ×1 | 45 ×1 | 38 ×1 | 71 ×1 |
| Milotic | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Gardevoir | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Flygon | 32 ×0,95 | 43 ×0,95 | 38 ×1 | 73 ×1 |
| Arceus | 22 ×1 | 28 ×1 | 25 ×1 | 45 ×1 |
| Mimikyu | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Tinkaton | 26 ×0,95 | 36 ×0,95 | 33 ×1,05 | 63 ×1,05 |
| Scizor | 23 ×1,00 | 29 ×1,00 | 25 ×1,00 | 48 ×1,00 |
| Darkrai | 25 ×1 | 32 ×1 | 27 ×1 | 51 ×1 |
| Aggron | 32 ×0,95 | 43 ×0,95 | 41 ×1,10 | 80 ×1,10 |
| Ampharos | 25 ×1 | 33 ×1 | 29 ×1,05 | 55 ×1,05 |
| Haxorus | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Skarmory | 33 ×1,00 | 45 ×1,00 | 33 ×0,89 | 65 ×0,89 |
| Steelix | 30 ×0,90 | 41 ×0,90 | 39 ×1,05 | 76 ×1,05 |
| Zygarde | 32 ×0,95 | 43 ×0,95 | 38 ×1 | 73 ×1 |
| Giratina | 34 ×1 | 46 ×1 | 38 ×1 | 73 ×1 |
| Weavile | 33 ×1,05 | 45 ×1,05 | 36 ×1 | 68 ×1 |
| Blaziken | 26 ×1,00 | 35 ×1,00 | 32 ×1,05 | 60 ×1,05 |
| Braixen | 35 ×1,05 | 48 ×1,05 | 39 ×1,05 | 76 ×1,05 |
| **Mediana de daño** | 29 | 39 | 33 | 64 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Groudon

Tipos: **Ground** · HP 175 · Atk 170 · Def 160 · SpA 120 · SpD 110 · Vel 110

| Rival | Básica: Cuchillada<br>Normal · Fís · Pot 45 | Habilidad 1: Terremoto<br>Ground · Fís · Pot 18/s | Habilidad 2: Avalancha<br>Rock · Fís · Pot 55 | Definitiva: Filo del Abismo<br>Ground · Fís · Pot 92 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 40 ×1 | 32 ×1,00 | 46 ×0,95 | 84 ×1,00 |
| Charmander | 47 ×1 | 42 ×1,05 | 59 ×1,05 | 103 ×1,05 |
| Squirtle | 35 ×1 | 32 ×1 | 42 ×1 | 73 ×1 |
| Pikachu | 44 ×1 | 42 ×1,05 | 54 ×1 | 97 ×1,05 |
| Gengar | 34 ×0,85 | 37 ×1,05 | 46 ×0,95 | 89 ×1,05 |
| Voltorb | 37 ×1 | 32 ×1,05 | 44 ×1 | 80 ×1,05 |
| Eevee | 46 ×1 | 42 ×1 | 55 ×1 | 96 ×1 |
| Donphan | 24 ×1 | 17 ×1 | 26 ×0,95 | 49 ×1 |
| Lucario | 32 ×0,95 | 32 ×1,05 | 36 ×0,90 | 73 ×1,05 |
| Greninja | 35 ×1 | 32 ×1 | 42 ×1 | 73 ×1 |
| Mewtwo | 29 ×1 | 27 ×1 | 36 ×1 | 61 ×1 |
| Mew | 28 ×1 | 22 ×1 | 34 ×1 | 58 ×1 |
| Onix | 16 ×0,95 | 12 ×1,05 | 19 ×0,95 | 36 ×1,05 |
| Scyther | 32 ×1 | 21 ×0,81 | 42 ×1,10 | 54 ×0,81 |
| Gyarados | 34 ×1 | 26 ×0,85 | 42 ×1,05 | 59 ×0,85 |
| Tyranitar | 22 ×0,95 | 22 ×1,05 | 30 ×1 | 53 ×1,05 |
| Articuno | 27 ×1 | 17 ×0,85 | 36 ×1,10 | 47 ×0,85 |
| Zapdos | 31 ×1 | 22 ×0,89 | 38 ×1,05 | 57 ×0,89 |
| Moltres | 30 ×1 | 22 ×0,89 | 40 ×1,10 | 57 ×0,89 |
| Raikou | 34 ×1 | 32 ×1,05 | 41 ×1 | 74 ×1,05 |
| Entei | 29 ×1 | 27 ×1,05 | 37 ×1,05 | 64 ×1,05 |
| Suicune | 25 ×1 | 22 ×1 | 31 ×1 | 53 ×1 |
| Lugia | 22 ×1 | 12 ×0,85 | 27 ×1,05 | 38 ×0,85 |
| Ho-Oh | 31 ×1 | 22 ×0,89 | 40 ×1,10 | 57 ×0,89 |
| Celebi | 24 ×1 | 17 ×0,95 | 30 ×1 | 48 ×0,95 |
| Kyogre | 34 ×1 | 32 ×1 | 40 ×1 | 70 ×1 |
| Rayquaza | 31 ×1 | 21 ×0,85 | 38 ×1,05 | 54 ×0,85 |
| Zangoose | 40 ×1 | 37 ×1 | 49 ×1 | 85 ×1 |
| Cubone | 25 ×1 | 22 ×1 | 29 ×0,95 | 54 ×1 |
| Dragonite | 25 ×1 | 17 ×0,85 | 32 ×1,05 | 45 ×0,85 |
| Sneasel | 40 ×1 | 37 ×1 | 51 ×1,05 | 85 ×1 |
| Garchomp | 40 ×1 | 37 ×1 | 46 ×0,95 | 85 ×1 |
| Absol | 40 ×1 | 37 ×1 | 49 ×1 | 85 ×1 |
| Alakazam | 39 ×1 | 37 ×1 | 48 ×1 | 81 ×1 |
| Milotic | 40 ×1 | 37 ×1 | 49 ×1 | 85 ×1 |
| Gardevoir | 40 ×1 | 37 ×1 | 49 ×1 | 85 ×1 |
| Flygon | 40 ×1 | 37 ×1 | 46 ×0,95 | 85 ×1 |
| Arceus | 24 ×1 | 22 ×1 | 30 ×1 | 51 ×1 |
| Mimikyu | 34 ×0,85 | 37 ×1 | 49 ×1 | 85 ×1 |
| Tinkaton | 31 ×0,95 | 27 ×1,05 | 38 ×0,95 | 72 ×1,05 |
| Scizor | 25 ×0,95 | 17 ×1,00 | 32 ×1,00 | 55 ×1,00 |
| Darkrai | 28 ×1 | 22 ×1 | 34 ×1 | 58 ×1 |
| Aggron | 36 ×0,90 | 37 ×1,10 | 46 ×0,95 | 93 ×1,10 |
| Ampharos | 29 ×1 | 27 ×1,05 | 36 ×1 | 64 ×1,05 |
| Haxorus | 40 ×1 | 37 ×1 | 49 ×1 | 85 ×1 |
| Skarmory | 38 ×0,95 | 32 ×0,89 | 48 ×1,00 | 75 ×0,89 |
| Steelix | 38 ×0,95 | 37 ×1,05 | 44 ×0,90 | 89 ×1,05 |
| Zygarde | 40 ×1 | 37 ×1 | 46 ×0,95 | 85 ×1 |
| Giratina | 34 ×0,85 | 37 ×1 | 49 ×1 | 85 ×1 |
| Weavile | 37 ×1 | 32 ×1 | 48 ×1,05 | 78 ×1 |
| Blaziken | 32 ×1 | 27 ×1,05 | 38 ×1,00 | 70 ×1,05 |
| Braixen | 40 ×1 | 37 ×1,05 | 51 ×1,05 | 89 ×1,05 |
| **Mediana de daño** | 34 | 32 | 42 | 73 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Celebi

Tipos: **Psychic / Grass** · HP 191 · Atk 128 · Def 130 · SpA 135 · SpD 132 · Vel 120

| Rival | Básica: Hoja Mágica<br>Grass · Esp · Pot 52 | Habilidad 1: Rayo Solar<br>Grass · Esp · Pot 105 | Habilidad 2: Deseo<br>Psychic · Esp · Pot 0 | Definitiva: Futuro Siniestro<br>Psychic · Esp · Pot 125 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 30 ×0,90 | 61 ×0,90 | Estado | 84 ×1,05 |
| Charmander | 38 ×0,95 | 77 ×0,95 | Estado | 98 ×1 |
| Squirtle | 37 ×1,05 | 76 ×1,05 | Estado | 87 ×1 |
| Pikachu | 39 ×1 | 80 ×1 | Estado | 95 ×1 |
| Gengar | 30 ×0,95 | 60 ×0,95 | Estado | 80 ×1,05 |
| Voltorb | 35 ×1 | 69 ×1 | Estado | 82 ×1 |
| Eevee | 36 ×1 | 72 ×1 | Estado | 86 ×1 |
| Donphan | 39 ×1,05 | 79 ×1,05 | Estado | 90 ×1 |
| Lucario | 32 ×0,95 | 64 ×0,95 | Estado | 79 ×1,00 |
| Greninja | 33 ×1,05 | 67 ×1,05 | Estado | 64 ×0,85 |
| Mewtwo | 28 ×1 | 55 ×1 | Estado | 62 ×0,95 |
| Mew | 26 ×1 | 53 ×1 | Estado | 60 ×0,95 |
| Onix | 41 ×1,10 | 83 ×1,10 | Estado | 90 ×1 |
| Scyther | 27 ×0,90 | 55 ×0,90 | Estado | 73 ×1 |
| Gyarados | 24 ×1,00 | 50 ×1,00 | Estado | 60 ×1 |
| Tyranitar | 26 ×1,05 | 53 ×1,05 | Estado | 51 ×0,85 |
| Articuno | 20 ×0,95 | 40 ×0,95 | Estado | 51 ×1 |
| Zapdos | 26 ×0,95 | 52 ×0,95 | Estado | 66 ×1 |
| Moltres | 26 ×0,90 | 52 ×0,90 | Estado | 69 ×1 |
| Raikou | 26 ×1 | 53 ×1 | Estado | 64 ×1 |
| Entei | 28 ×0,95 | 57 ×0,95 | Estado | 73 ×1 |
| Suicune | 27 ×1,05 | 55 ×1,05 | Estado | 64 ×1 |
| Lugia | 16 ×0,95 | 33 ×0,95 | Estado | 39 ×0,95 |
| Ho-Oh | 16 ×0,90 | 33 ×0,90 | Estado | 45 ×1 |
| Kyogre | 26 ×1,05 | 53 ×1,05 | Estado | 60 ×1 |
| Groudon | 29 ×1,05 | 57 ×1,05 | Estado | 66 ×1 |
| Rayquaza | 26 ×0,90 | 52 ×0,90 | Estado | 69 ×1 |
| Zangoose | 38 ×1 | 76 ×1 | Estado | 90 ×1 |
| Cubone | 39 ×1,05 | 80 ×1,05 | Estado | 93 ×1 |
| Dragonite | 22 ×0,90 | 46 ×0,90 | Estado | 60 ×1 |
| Sneasel | 30 ×1 | 61 ×1 | Estado | 62 ×0,85 |
| Garchomp | 37 ×1,00 | 75 ×1,00 | Estado | 90 ×1 |
| Absol | 38 ×1 | 76 ×1 | Estado | 76 ×0,85 |
| Alakazam | 26 ×1 | 53 ×1 | Estado | 60 ×0,95 |
| Milotic | 39 ×1,05 | 79 ×1,05 | Estado | 90 ×1 |
| Gardevoir | 38 ×1 | 76 ×1 | Estado | 85 ×0,95 |
| Flygon | 37 ×1,00 | 75 ×1,00 | Estado | 90 ×1 |
| Arceus | 24 ×1 | 47 ×1 | Estado | 56 ×1 |
| Mimikyu | 38 ×1 | 76 ×1 | Estado | 90 ×1 |
| Tinkaton | 23 ×0,95 | 46 ×0,95 | Estado | 55 ×0,95 |
| Scizor | 27 ×0,90 | 55 ×0,90 | Estado | 69 ×0,95 |
| Darkrai | 26 ×1 | 53 ×1 | Estado | 54 ×0,85 |
| Aggron | 37 ×1,00 | 75 ×1,00 | Estado | 85 ×0,95 |
| Ampharos | 25 ×1 | 51 ×1 | Estado | 60 ×1 |
| Haxorus | 36 ×0,95 | 72 ×0,95 | Estado | 90 ×1 |
| Skarmory | 34 ×0,90 | 68 ×0,90 | Estado | 85 ×0,95 |
| Steelix | 37 ×1,00 | 75 ×1,00 | Estado | 85 ×0,95 |
| Zygarde | 37 ×1,00 | 75 ×1,00 | Estado | 90 ×1 |
| Giratina | 36 ×0,95 | 72 ×0,95 | Estado | 90 ×1 |
| Weavile | 29 ×1 | 58 ×1 | Estado | 58 ×0,85 |
| Blaziken | 28 ×0,95 | 57 ×0,95 | Estado | 76 ×1,05 |
| Braixen | 36 ×0,95 | 72 ×0,95 | Estado | 90 ×1 |
| **Mediana de daño** | 30 | 61 | — | 75 |
| **Efectividad mediana** | ×1,00 | ×1,00 | ×1 | ×1 |

## Blaziken

Tipos: **Fire / Fighting** · HP 165 · Atk 140 · Def 100 · SpA 80 · SpD 100 · Vel 120

| Rival | Básica: Patada Ígnea<br>Fire · Fís · Pot 56 | Habilidad 1: Nitrocarga<br>Fire · Fís · Pot 58 | Habilidad 2: Gancho Cielo<br>Fighting · Fís · Pot 85 | Definitiva: Envite Ígneo<br>Fire · Fís · Pot 125 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 45 ×1,05 | 46 ×1,05 | 60 ×0,95 | 98 ×1,05 |
| Charmander | 47 ×0,95 | 48 ×0,95 | 76 ×1 | 105 ×0,95 |
| Squirtle | 35 ×0,95 | 36 ×0,95 | 55 ×1 | 76 ×0,95 |
| Pikachu | 47 ×1 | 49 ×1 | 71 ×1 | 103 ×1 |
| Gengar | 43 ×1 | 44 ×1 | 51 ×0,81 | 94 ×1 |
| Voltorb | 38 ×1 | 39 ×1 | 58 ×1 | 86 ×1 |
| Eevee | 49 ×1 | 51 ×1 | 76 ×1,05 | 108 ×1 |
| Donphan | 25 ×1 | 25 ×1 | 37 ×1 | 54 ×1 |
| Lucario | 36 ×1,05 | 38 ×1,05 | 55 ×1,05 | 81 ×1,05 |
| Greninja | 35 ×0,95 | 36 ×0,95 | 57 ×1,05 | 76 ×0,95 |
| Mewtwo | 31 ×1 | 32 ×1 | 44 ×0,95 | 69 ×1 |
| Mew | 29 ×1 | 31 ×1 | 42 ×0,95 | 65 ×1 |
| Onix | 16 ×0,95 | 17 ×0,95 | 27 ×1,05 | 36 ×0,95 |
| Scyther | 35 ×1,05 | 36 ×1,05 | 46 ×0,90 | 79 ×1,05 |
| Gyarados | 33 ×0,95 | 35 ×0,95 | 50 ×0,95 | 74 ×0,95 |
| Tyranitar | 24 ×0,95 | 25 ×0,95 | 42 ×1,10 | 55 ×0,95 |
| Articuno | 29 ×1,05 | 30 ×1,05 | 42 ×1,00 | 67 ×1,05 |
| Zapdos | 32 ×1 | 34 ×1 | 46 ×0,95 | 72 ×1 |
| Moltres | 30 ×0,95 | 31 ×0,95 | 46 ×0,95 | 67 ×0,95 |
| Raikou | 36 ×1 | 37 ×1 | 54 ×1 | 79 ×1 |
| Entei | 29 ×0,95 | 30 ×0,95 | 47 ×1 | 65 ×0,95 |
| Suicune | 25 ×0,95 | 26 ×0,95 | 40 ×1 | 56 ×0,95 |
| Lugia | 23 ×1 | 24 ×1 | 30 ×0,90 | 51 ×1 |
| Ho-Oh | 30 ×0,95 | 32 ×0,95 | 46 ×0,95 | 68 ×0,95 |
| Celebi | 27 ×1,05 | 28 ×1,05 | 37 ×0,95 | 60 ×1,05 |
| Kyogre | 33 ×0,95 | 35 ×0,95 | 53 ×1 | 74 ×0,95 |
| Groudon | 22 ×1 | 23 ×1 | 32 ×1 | 48 ×1 |
| Rayquaza | 30 ×0,95 | 32 ×0,95 | 46 ×0,95 | 68 ×0,95 |
| Zangoose | 43 ×1 | 44 ×1 | 67 ×1,05 | 94 ×1 |
| Cubone | 27 ×1 | 28 ×1 | 40 ×1 | 60 ×1 |
| Dragonite | 25 ×0,95 | 26 ×0,95 | 38 ×0,95 | 57 ×0,95 |
| Sneasel | 45 ×1,05 | 46 ×1,05 | 70 ×1,10 | 98 ×1,05 |
| Garchomp | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| Absol | 43 ×1 | 44 ×1 | 67 ×1,05 | 94 ×1 |
| Alakazam | 42 ×1 | 43 ×1 | 59 ×0,95 | 91 ×1 |
| Milotic | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| Gardevoir | 43 ×1 | 44 ×1 | 57 ×0,90 | 94 ×1 |
| Flygon | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| Arceus | 26 ×1 | 27 ×1 | 40 ×1,05 | 58 ×1 |
| Mimikyu | 43 ×1 | 44 ×1 | 51 ×0,81 | 94 ×1 |
| Tinkaton | 36 ×1,05 | 37 ×1,05 | 51 ×1,00 | 80 ×1,05 |
| Scizor | 30 ×1,10 | 31 ×1,10 | 42 ×1,00 | 70 ×1,10 |
| Darkrai | 29 ×1 | 31 ×1 | 47 ×1,05 | 65 ×1 |
| Aggron | 42 ×1,00 | 43 ×1,00 | 70 ×1,10 | 93 ×1,00 |
| Ampharos | 31 ×1 | 32 ×1 | 47 ×1 | 69 ×1 |
| Haxorus | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| Skarmory | 45 ×1,05 | 46 ×1,05 | 63 ×1,00 | 98 ×1,05 |
| Steelix | 45 ×1,05 | 46 ×1,05 | 67 ×1,05 | 98 ×1,05 |
| Zygarde | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| Giratina | 40 ×0,95 | 41 ×0,95 | 54 ×0,85 | 89 ×0,95 |
| Weavile | 40 ×1,05 | 44 ×1,05 | 66 ×1,10 | 93 ×1,05 |
| Braixen | 40 ×0,95 | 41 ×0,95 | 64 ×1 | 89 ×0,95 |
| **Mediana de daño** | 36 | 37 | 52 | 79 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Lugia

Tipos: **Psychic / Flying** · HP 181 · Atk 110 · Def 150 · SpA 110 · SpD 174 · Vel 130

| Rival | Básica: Onda Mental<br>Psychic · Esp · Pot 50 | Habilidad 1: Marea<br>Water · Esp · Pot 30/s | Habilidad 2: Ciclón<br>Flying · Esp · Pot 45/s | Definitiva: Aerochorro<br>Flying · Esp · Pot 120 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 27 ×1,05 | 32 ×0,95 | 56 ×1,05 | 67 ×1,05 |
| Charmander | 32 ×1 | 42 ×1,05 | 62 ×1 | 77 ×1 |
| Squirtle | 28 ×1 | 32 ×0,95 | 56 ×1 | 68 ×1 |
| Pikachu | 31 ×1 | 42 ×1 | 57 ×0,95 | 71 ×0,95 |
| Gengar | 26 ×1,05 | 32 ×1 | 52 ×1 | 60 ×1 |
| Voltorb | 27 ×1 | 37 ×1 | 51 ×0,95 | 61 ×0,95 |
| Eevee | 28 ×1 | 37 ×1 | 56 ×1 | 67 ×1 |
| Donphan | 30 ×1 | 42 ×1,05 | 61 ×1 | 71 ×1 |
| Lucario | 25 ×1,00 | 37 ×1 | 51 ×1,00 | 63 ×1,00 |
| Greninja | 21 ×0,85 | 27 ×0,95 | 52 ×1 | 59 ×1 |
| Mewtwo | 21 ×0,95 | 27 ×1 | 42 ×1 | 51 ×1 |
| Mew | 20 ×0,95 | 27 ×1 | 42 ×1 | 50 ×1 |
| Onix | 30 ×1 | 43 ×1,10 | 56 ×0,95 | 67 ×0,95 |
| Scyther | 25 ×1 | 32 ×1 | 47 ×1,05 | 59 ×1,05 |
| Gyarados | 21 ×1 | 22 ×0,95 | 42 ×1 | 48 ×1 |
| Tyranitar | 17 ×0,85 | 27 ×1,05 | 37 ×0,95 | 45 ×0,95 |
| Articuno | 16 ×1 | 22 ×1 | 32 ×1 | 39 ×1 |
| Zapdos | 23 ×1 | 27 ×1 | 37 ×0,95 | 48 ×0,95 |
| Moltres | 24 ×1 | 27 ×1,05 | 47 ×1 | 54 ×1 |
| Raikou | 22 ×1 | 27 ×1 | 37 ×0,95 | 47 ×0,95 |
| Entei | 25 ×1 | 32 ×1,05 | 47 ×1 | 57 ×1 |
| Suicune | 22 ×1 | 22 ×0,95 | 42 ×1 | 50 ×1 |
| Ho-Oh | 14 ×1 | 17 ×1,05 | 27 ×1 | 35 ×1 |
| Celebi | 17 ×0,95 | 17 ×0,95 | 37 ×1,05 | 46 ×1,05 |
| Kyogre | 21 ×1 | 22 ×0,95 | 42 ×1 | 48 ×1 |
| Groudon | 23 ×1 | 27 ×1,05 | 42 ×1 | 51 ×1 |
| Rayquaza | 24 ×1 | 22 ×0,95 | 47 ×1 | 54 ×1 |
| Zangoose | 30 ×1 | 42 ×1 | 61 ×1 | 71 ×1 |
| Cubone | 31 ×1 | 42 ×1,05 | 61 ×1 | 73 ×1 |
| Dragonite | 21 ×1 | 22 ×0,95 | 42 ×1 | 48 ×1 |
| Sneasel | 21 ×0,85 | 32 ×1 | 47 ×1 | 57 ×1 |
| Garchomp | 30 ×1 | 37 ×1,00 | 61 ×1 | 71 ×1 |
| Absol | 25 ×0,85 | 42 ×1 | 61 ×1 | 71 ×1 |
| Alakazam | 20 ×0,95 | 27 ×1 | 42 ×1 | 50 ×1 |
| Milotic | 30 ×1 | 37 ×0,95 | 61 ×1 | 71 ×1 |
| Gardevoir | 28 ×0,95 | 42 ×1 | 61 ×1 | 71 ×1 |
| Flygon | 30 ×1 | 37 ×1,00 | 61 ×1 | 71 ×1 |
| Arceus | 18 ×1 | 22 ×1 | 37 ×1 | 44 ×1 |
| Mimikyu | 30 ×1 | 42 ×1 | 61 ×1 | 71 ×1 |
| Tinkaton | 18 ×0,95 | 22 ×1 | 32 ×0,95 | 43 ×0,95 |
| Scizor | 23 ×0,95 | 32 ×1 | 42 ×1,00 | 56 ×1,00 |
| Darkrai | 18 ×0,85 | 27 ×1 | 42 ×1 | 50 ×1 |
| Aggron | 28 ×0,95 | 42 ×1,05 | 51 ×0,90 | 64 ×0,90 |
| Ampharos | 21 ×1 | 27 ×1 | 37 ×0,95 | 45 ×0,95 |
| Haxorus | 30 ×1 | 37 ×0,95 | 61 ×1 | 71 ×1 |
| Skarmory | 28 ×0,95 | 42 ×1 | 56 ×0,95 | 67 ×0,95 |
| Steelix | 28 ×0,95 | 42 ×1,05 | 56 ×0,95 | 67 ×0,95 |
| Zygarde | 30 ×1 | 37 ×1,00 | 61 ×1 | 71 ×1 |
| Giratina | 30 ×1 | 37 ×0,95 | 61 ×1 | 71 ×1 |
| Weavile | 20 ×0,85 | 27 ×1 | 47 ×1 | 54 ×1 |
| Blaziken | 26 ×1,05 | 32 ×1,05 | 47 ×1,05 | 59 ×1,05 |
| Braixen | 30 ×1 | 42 ×1,05 | 61 ×1 | 71 ×1 |
| **Mediana de daño** | 25 | 32 | 49 | 59 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Ho-Oh

Tipos: **Fire / Flying** · HP 169 · Atk 150 · Def 105 · SpA 130 · SpD 165 · Vel 110

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 55 | Habilidad 1: Pájaro Osado<br>Flying · Fís · Pot 100 | Habilidad 2: Recuperación<br>Fire · Esp · Pot 0 | Definitiva: Fuego Sagrado<br>Fire · Fís · Pot 50/s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 47 ×1,05 | 84 ×1,05 | Estado | 58 ×1,05 |
| Charmander | 52 ×1 | 95 ×1 | Estado | 65 ×0,95 |
| Squirtle | 38 ×1 | 70 ×1 | Estado | 44 ×0,95 |
| Pikachu | 47 ×0,95 | 85 ×0,95 | Estado | 65 ×1 |
| Gengar | 45 ×1 | 80 ×1 | Estado | 57 ×1 |
| Voltorb | 38 ×0,95 | 70 ×0,95 | Estado | 50 ×1 |
| Eevee | 51 ×1 | 92 ×1 | Estado | 68 ×1 |
| Donphan | 25 ×1 | 47 ×1 | Estado | 32 ×1 |
| Lucario | 36 ×1,00 | 66 ×1,00 | Estado | 47 ×1,05 |
| Greninja | 38 ×1 | 70 ×1 | Estado | 44 ×0,95 |
| Mewtwo | 33 ×1 | 59 ×1 | Estado | 41 ×1 |
| Mew | 31 ×1 | 56 ×1 | Estado | 38 ×1 |
| Onix | 17 ×0,95 | 31 ×0,95 | Estado | 20 ×0,95 |
| Scyther | 37 ×1,05 | 68 ×1,05 | Estado | 44 ×1,05 |
| Gyarados | 37 ×1 | 67 ×1 | Estado | 44 ×0,95 |
| Tyranitar | 25 ×0,95 | 47 ×0,95 | Estado | 31 ×0,95 |
| Articuno | 30 ×1 | 54 ×1 | Estado | 37 ×1,05 |
| Zapdos | 32 ×0,95 | 57 ×0,95 | Estado | 41 ×1 |
| Moltres | 34 ×1 | 61 ×1 | Estado | 38 ×0,95 |
| Raikou | 36 ×0,95 | 64 ×0,95 | Estado | 47 ×1 |
| Entei | 33 ×1 | 59 ×1 | Estado | 38 ×0,95 |
| Suicune | 28 ×1 | 51 ×1 | Estado | 31 ×0,95 |
| Lugia | 25 ×1 | 44 ×1 | Estado | 32 ×1 |
| Celebi | 28 ×1,05 | 52 ×1,05 | Estado | 34 ×1,05 |
| Kyogre | 37 ×1 | 67 ×1 | Estado | 44 ×0,95 |
| Groudon | 23 ×1 | 40 ×1 | Estado | 29 ×1 |
| Rayquaza | 34 ×1 | 61 ×1 | Estado | 38 ×0,95 |
| Zangoose | 45 ×1 | 80 ×1 | Estado | 57 ×1 |
| Cubone | 29 ×1 | 51 ×1 | Estado | 37 ×1 |
| Dragonite | 29 ×1 | 51 ×1 | Estado | 34 ×0,95 |
| Sneasel | 45 ×1 | 80 ×1 | Estado | 58 ×1,05 |
| Garchomp | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Absol | 45 ×1 | 80 ×1 | Estado | 57 ×1 |
| Alakazam | 44 ×1 | 78 ×1 | Estado | 57 ×1 |
| Milotic | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Gardevoir | 45 ×1 | 80 ×1 | Estado | 57 ×1 |
| Flygon | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Arceus | 27 ×1 | 50 ×1 | Estado | 34 ×1 |
| Mimikyu | 45 ×1 | 80 ×1 | Estado | 57 ×1 |
| Tinkaton | 35 ×0,95 | 63 ×0,95 | Estado | 47 ×1,05 |
| Scizor | 29 ×1,00 | 53 ×1,00 | Estado | 40 ×1,10 |
| Darkrai | 31 ×1 | 56 ×1 | Estado | 38 ×1 |
| Aggron | 40 ×0,90 | 72 ×0,90 | Estado | 54 ×1,00 |
| Ampharos | 31 ×0,95 | 56 ×0,95 | Estado | 41 ×1 |
| Haxorus | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Skarmory | 42 ×0,95 | 76 ×0,95 | Estado | 58 ×1,05 |
| Steelix | 42 ×0,95 | 76 ×0,95 | Estado | 58 ×1,05 |
| Zygarde | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Giratina | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| Weavile | 42 ×1 | 76 ×1 | Estado | 53 ×1,05 |
| Blaziken | 37 ×1,05 | 68 ×1,05 | Estado | 41 ×0,95 |
| Braixen | 45 ×1 | 80 ×1 | Estado | 53 ×0,95 |
| **Mediana de daño** | 37 | 68 | — | 46 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Gyarados

Tipos: **Water / Flying** · HP 165 · Atk 145 · Def 96 · SpA 80 · SpD 120 · Vel 101

| Rival | Básica: Acua Cola<br>Water · Fís · Pot 55 | Habilidad 1: Cascada<br>Water · Fís · Pot 70 | Habilidad 2: Triturar<br>Dark · Fís · Pot 85 | Definitiva: Dragoaliento<br>Dragon · Fís · Pot 140 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 40 ×0,95 | 51 ×0,95 | 63 ×1 | 104 ×1 |
| Charmander | 53 ×1,05 | 67 ×1,05 | 74 ×1 | 123 ×1 |
| Squirtle | 36 ×0,95 | 45 ×0,95 | 55 ×1 | 91 ×1 |
| Pikachu | 48 ×1 | 61 ×1 | 71 ×1 | 116 ×1 |
| Gengar | 43 ×1 | 54 ×1 | 66 ×1,05 | 104 ×1 |
| Voltorb | 38 ×1 | 50 ×1 | 58 ×1 | 95 ×1 |
| Eevee | 50 ×1 | 63 ×1 | 73 ×1 | 119 ×1 |
| Donphan | 26 ×1,05 | 32 ×1,05 | 37 ×1 | 60 ×1 |
| Lucario | 36 ×1 | 46 ×1 | 50 ×0,95 | 82 ×0,95 |
| Greninja | 36 ×0,95 | 45 ×0,95 | 52 ×0,95 | 91 ×1 |
| Mewtwo | 31 ×1 | 39 ×1 | 49 ×1,05 | 76 ×1 |
| Mew | 30 ×1 | 38 ×1 | 47 ×1,05 | 73 ×1 |
| Onix | 18 ×1,10 | 25 ×1,10 | 26 ×1 | 43 ×1 |
| Scyther | 35 ×1 | 44 ×1 | 51 ×1 | 84 ×1 |
| Tyranitar | 27 ×1,05 | 35 ×1,05 | 37 ×0,95 | 64 ×1 |
| Articuno | 29 ×1 | 37 ×1 | 43 ×1 | 70 ×1 |
| Zapdos | 33 ×1 | 42 ×1 | 49 ×1 | 80 ×1 |
| Moltres | 34 ×1,05 | 44 ×1,05 | 49 ×1 | 79 ×1 |
| Raikou | 36 ×1 | 47 ×1 | 54 ×1 | 88 ×1 |
| Entei | 32 ×1,05 | 40 ×1,05 | 47 ×1 | 76 ×1 |
| Suicune | 25 ×0,95 | 33 ×0,95 | 40 ×1 | 66 ×1 |
| Lugia | 24 ×1 | 29 ×1 | 36 ×1,05 | 56 ×1 |
| Ho-Oh | 34 ×1,05 | 44 ×1,05 | 49 ×1 | 80 ×1 |
| Celebi | 24 ×0,95 | 32 ×0,95 | 40 ×1,05 | 64 ×1 |
| Kyogre | 34 ×0,95 | 43 ×0,95 | 53 ×1 | 87 ×1 |
| Groudon | 23 ×1,05 | 28 ×1,05 | 32 ×1 | 52 ×1 |
| Rayquaza | 31 ×0,95 | 39 ×0,95 | 49 ×1 | 84 ×1,05 |
| Zangoose | 43 ×1 | 54 ×1 | 63 ×1 | 104 ×1 |
| Cubone | 29 ×1,05 | 36 ×1,05 | 41 ×1 | 67 ×1 |
| Dragonite | 26 ×0,95 | 33 ×0,95 | 41 ×1 | 70 ×1,05 |
| Sneasel | 43 ×1 | 54 ×1 | 59 ×0,95 | 104 ×1 |
| Garchomp | 42 ×1,00 | 53 ×1,00 | 63 ×1 | 109 ×1,05 |
| Absol | 43 ×1 | 54 ×1 | 59 ×0,95 | 104 ×1 |
| Alakazam | 42 ×1 | 53 ×1 | 65 ×1,05 | 101 ×1 |
| Milotic | 40 ×0,95 | 51 ×0,95 | 63 ×1 | 104 ×1 |
| Gardevoir | 43 ×1 | 54 ×1 | 62 ×1,00 | 88 ×0,85 |
| Flygon | 42 ×1,00 | 53 ×1,00 | 63 ×1 | 109 ×1,05 |
| Arceus | 26 ×1 | 34 ×1 | 39 ×1 | 64 ×1 |
| Mimikyu | 43 ×1 | 54 ×1 | 62 ×1,00 | 88 ×0,85 |
| Tinkaton | 36 ×1 | 46 ×1 | 49 ×0,95 | 69 ×0,81 |
| Scizor | 29 ×1 | 37 ×1 | 43 ×1 | 66 ×0,95 |
| Darkrai | 30 ×1 | 38 ×1 | 42 ×0,95 | 73 ×1 |
| Aggron | 45 ×1,05 | 56 ×1,05 | 63 ×1 | 98 ×0,95 |
| Ampharos | 31 ×1 | 39 ×1 | 47 ×1 | 76 ×1 |
| Haxorus | 40 ×0,95 | 51 ×0,95 | 63 ×1 | 109 ×1,05 |
| Skarmory | 43 ×1 | 54 ×1 | 63 ×1 | 98 ×0,95 |
| Steelix | 45 ×1,05 | 56 ×1,05 | 63 ×1 | 98 ×0,95 |
| Zygarde | 42 ×1,00 | 53 ×1,00 | 63 ×1 | 109 ×1,05 |
| Giratina | 40 ×0,95 | 51 ×0,95 | 66 ×1,05 | 109 ×1,05 |
| Weavile | 40 ×1 | 51 ×1 | 57 ×0,95 | 98 ×1 |
| Blaziken | 36 ×1,05 | 46 ×1,05 | 48 ×0,95 | 84 ×1 |
| Braixen | 45 ×1,05 | 56 ×1,05 | 63 ×1 | 104 ×1 |
| **Mediana de daño** | 36 | 46 | 53 | 88 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Raikou

Tipos: **Electric** · HP 165 · Atk 100 · Def 95 · SpA 140 · SpD 115 · Vel 140

| Rival | Básica: Colmillo Rayo<br>Electric · Fís · Pot 54 | Habilidad 1: Voltiocambio<br>Electric · Esp · Pot 60 | Habilidad 2: Alarido<br>Dark · Esp · Pot 72 | Definitiva: Tormenta Eléctrica<br>Electric · Esp · Pot 44/s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 27 ×0,95 | 38 ×0,95 | 47 ×1 | 61 ×0,95 |
| Charmander | 34 ×1 | 49 ×1 | 56 ×1 | 74 ×1 |
| Squirtle | 26 ×1,05 | 46 ×1,05 | 49 ×1 | 67 ×1,05 |
| Pikachu | 31 ×0,95 | 45 ×0,95 | 55 ×1 | 68 ×0,95 |
| Gengar | 29 ×1 | 38 ×1 | 46 ×1,05 | 62 ×1 |
| Voltorb | 25 ×0,95 | 39 ×0,95 | 48 ×1 | 61 ×0,95 |
| Eevee | 33 ×1 | 43 ×1 | 49 ×1 | 67 ×1 |
| Donphan | 13 ×0,85 | 39 ×0,85 | 52 ×1 | 61 ×0,85 |
| Lucario | 25 ×1 | 40 ×1 | 44 ×0,95 | 67 ×1 |
| Greninja | 26 ×1,05 | 39 ×1,05 | 41 ×0,95 | 62 ×1,05 |
| Mewtwo | 22 ×1 | 33 ×1 | 39 ×1,05 | 50 ×1 |
| Mew | 21 ×1 | 32 ×1 | 38 ×1,05 | 50 ×1 |
| Onix | 10 ×0,85 | 39 ×0,85 | 52 ×1 | 61 ×0,85 |
| Scyther | 25 ×1,05 | 37 ×1,05 | 42 ×1 | 56 ×1,05 |
| Gyarados | 27 ×1,10 | 33 ×1,10 | 35 ×1 | 51 ×1,10 |
| Tyranitar | 18 ×1 | 30 ×1 | 33 ×0,95 | 50 ×1 |
| Articuno | 19 ×1,05 | 26 ×1,05 | 29 ×1 | 38 ×1,05 |
| Zapdos | 22 ×1,00 | 32 ×1,00 | 38 ×1 | 44 ×1,00 |
| Moltres | 24 ×1,05 | 36 ×1,05 | 40 ×1 | 56 ×1,05 |
| Entei | 22 ×1 | 36 ×1 | 42 ×1 | 56 ×1 |
| Suicune | 18 ×1,05 | 33 ×1,05 | 37 ×1 | 50 ×1,05 |
| Lugia | 15 ×1,05 | 23 ×1,05 | 25 ×1,05 | 32 ×1,05 |
| Ho-Oh | 24 ×1,05 | 24 ×1,05 | 25 ×1 | 32 ×1,05 |
| Celebi | 17 ×0,95 | 26 ×0,95 | 33 ×1,05 | 38 ×0,95 |
| Kyogre | 26 ×1,05 | 31 ×1,05 | 35 ×1 | 44 ×1,05 |
| Groudon | 11 ×0,85 | 28 ×0,85 | 38 ×1 | 38 ×0,85 |
| Rayquaza | 22 ×1,00 | 34 ×1,00 | 40 ×1 | 50 ×1,00 |
| Zangoose | 29 ×1 | 46 ×1 | 52 ×1 | 73 ×1 |
| Cubone | 16 ×0,85 | 39 ×0,85 | 53 ×1 | 61 ×0,85 |
| Dragonite | 18 ×1,00 | 29 ×1,00 | 35 ×1 | 44 ×1,00 |
| Sneasel | 29 ×1 | 36 ×1 | 39 ×0,95 | 56 ×1 |
| Garchomp | 23 ×0,81 | 37 ×0,81 | 52 ×1 | 55 ×0,81 |
| Absol | 29 ×1 | 46 ×1 | 49 ×0,95 | 73 ×1 |
| Alakazam | 28 ×1 | 32 ×1 | 38 ×1,05 | 50 ×1 |
| Milotic | 30 ×1,05 | 48 ×1,05 | 52 ×1 | 73 ×1,05 |
| Gardevoir | 29 ×1 | 46 ×1 | 51 ×1,00 | 73 ×1 |
| Flygon | 23 ×0,81 | 37 ×0,81 | 52 ×1 | 55 ×0,81 |
| Arceus | 18 ×1 | 28 ×1 | 33 ×1 | 44 ×1 |
| Mimikyu | 29 ×1 | 46 ×1 | 51 ×1,00 | 73 ×1 |
| Tinkaton | 25 ×1 | 29 ×1 | 32 ×0,95 | 44 ×1 |
| Scizor | 19 ×1 | 36 ×1 | 42 ×1 | 56 ×1 |
| Darkrai | 21 ×1 | 32 ×1 | 35 ×0,95 | 50 ×1 |
| Aggron | 29 ×1 | 46 ×1 | 52 ×1 | 73 ×1 |
| Ampharos | 20 ×0,95 | 28 ×0,95 | 35 ×1 | 44 ×0,95 |
| Haxorus | 27 ×0,95 | 43 ×0,95 | 52 ×1 | 67 ×0,95 |
| Skarmory | 30 ×1,05 | 48 ×1,05 | 52 ×1 | 73 ×1,05 |
| Steelix | 24 ×0,85 | 39 ×0,85 | 52 ×1 | 61 ×0,85 |
| Zygarde | 23 ×0,81 | 37 ×0,81 | 52 ×1 | 55 ×0,81 |
| Giratina | 27 ×0,95 | 43 ×0,95 | 54 ×1,05 | 67 ×0,95 |
| Weavile | 27 ×1 | 35 ×1 | 38 ×0,95 | 56 ×1 |
| Blaziken | 24 ×1 | 36 ×1 | 39 ×0,95 | 56 ×1 |
| Braixen | 29 ×1 | 46 ×1 | 52 ×1 | 73 ×1 |
| **Mediana de daño** | 25 | 37 | 42 | 56 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Entei

Tipos: **Fire** · HP 175 · Atk 135 · Def 110 · SpA 105 · SpD 100 · Vel 115

| Rival | Básica: Colmillo Ígneo<br>Fire · Fís · Pot 60 | Habilidad 1: Envite Volcánico<br>Fire · Fís · Pot 68 | Habilidad 2: Aliento Ígneo<br>Fire · Esp · Pot 60 | Definitiva: Erupción Volcánica<br>Fire · Fís · Pot 120 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 46 ×1,05 | 52 ×1,05 | 31 ×1,05 | 92 ×1,05 |
| Charmander | 48 ×0,95 | 55 ×0,95 | 35 ×0,95 | 96 ×0,95 |
| Squirtle | 36 ×0,95 | 40 ×0,95 | 31 ×0,95 | 72 ×0,95 |
| Pikachu | 49 ×1 | 55 ×1 | 36 ×1 | 97 ×1 |
| Gengar | 44 ×1 | 50 ×1 | 29 ×1 | 88 ×1 |
| Voltorb | 39 ×1 | 45 ×1 | 31 ×1 | 79 ×1 |
| Eevee | 50 ×1 | 56 ×1 | 32 ×1 | 99 ×1 |
| Donphan | 25 ×1 | 28 ×1 | 34 ×1 | 50 ×1 |
| Lucario | 38 ×1,05 | 44 ×1,05 | 31 ×1,05 | 76 ×1,05 |
| Greninja | 36 ×0,95 | 40 ×0,95 | 26 ×0,95 | 72 ×0,95 |
| Mewtwo | 32 ×1 | 36 ×1 | 25 ×1 | 64 ×1 |
| Mew | 30 ×1 | 35 ×1 | 25 ×1 | 60 ×1 |
| Onix | 17 ×0,95 | 19 ×0,95 | 32 ×0,95 | 34 ×0,95 |
| Scyther | 36 ×1,05 | 40 ×1,05 | 28 ×1,05 | 73 ×1,05 |
| Gyarados | 35 ×0,95 | 39 ×0,95 | 22 ×0,95 | 69 ×0,95 |
| Tyranitar | 25 ×0,95 | 29 ×0,95 | 22 ×0,95 | 50 ×0,95 |
| Articuno | 30 ×1,05 | 34 ×1,05 | 19 ×1,05 | 60 ×1,05 |
| Zapdos | 33 ×1 | 38 ×1 | 25 ×1 | 66 ×1 |
| Moltres | 31 ×0,95 | 36 ×0,95 | 24 ×0,95 | 62 ×0,95 |
| Raikou | 37 ×1 | 42 ×1 | 25 ×1 | 74 ×1 |
| Suicune | 26 ×0,95 | 29 ×0,95 | 23 ×0,95 | 52 ×0,95 |
| Lugia | 24 ×1 | 26 ×1 | 15 ×1 | 47 ×1 |
| Ho-Oh | 31 ×0,95 | 36 ×0,95 | 15 ×0,95 | 62 ×0,95 |
| Celebi | 28 ×1,05 | 32 ×1,05 | 23 ×1,05 | 55 ×1,05 |
| Kyogre | 35 ×0,95 | 39 ×0,95 | 21 ×0,95 | 69 ×0,95 |
| Groudon | 23 ×1 | 25 ×1 | 25 ×1 | 44 ×1 |
| Rayquaza | 31 ×0,95 | 36 ×0,95 | 24 ×0,95 | 62 ×0,95 |
| Zangoose | 44 ×1 | 50 ×1 | 34 ×1 | 88 ×1 |
| Cubone | 28 ×1 | 32 ×1 | 35 ×1 | 56 ×1 |
| Dragonite | 26 ×0,95 | 30 ×0,95 | 22 ×0,95 | 53 ×0,95 |
| Sneasel | 46 ×1,05 | 52 ×1,05 | 28 ×1,05 | 92 ×1,05 |
| Garchomp | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Absol | 44 ×1 | 50 ×1 | 34 ×1 | 88 ×1 |
| Alakazam | 43 ×1 | 49 ×1 | 25 ×1 | 85 ×1 |
| Milotic | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Gardevoir | 44 ×1 | 50 ×1 | 34 ×1 | 88 ×1 |
| Flygon | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Arceus | 27 ×1 | 31 ×1 | 22 ×1 | 53 ×1 |
| Mimikyu | 44 ×1 | 50 ×1 | 34 ×1 | 88 ×1 |
| Tinkaton | 37 ×1,05 | 42 ×1,05 | 24 ×1,05 | 75 ×1,05 |
| Scizor | 31 ×1,10 | 36 ×1,10 | 29 ×1,10 | 63 ×1,10 |
| Darkrai | 30 ×1 | 35 ×1 | 25 ×1 | 60 ×1 |
| Aggron | 43 ×1,00 | 49 ×1,00 | 33 ×1,00 | 87 ×1,00 |
| Ampharos | 32 ×1 | 36 ×1 | 24 ×1 | 64 ×1 |
| Haxorus | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Skarmory | 46 ×1,05 | 52 ×1,05 | 35 ×1,05 | 92 ×1,05 |
| Steelix | 46 ×1,05 | 52 ×1,05 | 35 ×1,05 | 92 ×1,05 |
| Zygarde | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Giratina | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| Weavile | 42 ×1,05 | 49 ×1,05 | 27 ×1,05 | 85 ×1,05 |
| Blaziken | 33 ×0,95 | 37 ×0,95 | 25 ×0,95 | 66 ×0,95 |
| Braixen | 41 ×0,95 | 47 ×0,95 | 32 ×0,95 | 83 ×0,95 |
| **Mediana de daño** | 37 | 41 | 29 | 74 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Suicune

Tipos: **Water** · HP 157 · Atk 95 · Def 127 · SpA 110 · SpD 115 · Vel 105

| Rival | Básica: Golpe Cuerpo<br>Normal · Fís · Pot 76 | Habilidad 1: Chorro de Agua<br>Water · Esp · Pot 63 | Habilidad 2: Rayo Hielo<br>Ice · Esp · Pot 82 | Definitiva: Frío Polar<br>Ice · Esp · Pot 108 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 37 ×1 | 31 ×0,95 | 44 ×1,05 | 57 ×1,05 |
| Charmander | 44 ×1 | 42 ×1,05 | 47 ×0,95 | 62 ×0,95 |
| Squirtle | 33 ×1 | 34 ×0,95 | 42 ×0,95 | 56 ×0,95 |
| Pikachu | 42 ×1 | 39 ×1 | 49 ×1 | 64 ×1 |
| Gengar | 31 ×0,85 | 32 ×1 | 39 ×1 | 52 ×1 |
| Voltorb | 35 ×1 | 34 ×1 | 43 ×1 | 56 ×1 |
| Eevee | 43 ×1 | 35 ×1 | 44 ×1 | 58 ×1 |
| Donphan | 22 ×1 | 39 ×1,05 | 49 ×1,05 | 64 ×1,05 |
| Lucario | 30 ×0,95 | 33 ×1 | 39 ×0,95 | 52 ×0,95 |
| Greninja | 33 ×1 | 29 ×0,95 | 37 ×0,95 | 48 ×0,95 |
| Mewtwo | 27 ×1 | 27 ×1 | 35 ×1 | 45 ×1 |
| Mew | 26 ×1 | 26 ×1 | 33 ×1 | 43 ×1 |
| Onix | 15 ×0,95 | 41 ×1,10 | 49 ×1,05 | 64 ×1,05 |
| Scyther | 30 ×1 | 30 ×1 | 38 ×1,05 | 51 ×1,05 |
| Gyarados | 32 ×1 | 23 ×0,95 | 31 ×1,00 | 40 ×1,00 |
| Tyranitar | 22 ×0,95 | 26 ×1,05 | 32 ×1 | 41 ×1 |
| Articuno | 25 ×1 | 22 ×1 | 25 ×1,00 | 34 ×1,00 |
| Zapdos | 29 ×1 | 27 ×1 | 36 ×1,05 | 47 ×1,05 |
| Moltres | 28 ×1 | 30 ×1,05 | 35 ×1,00 | 46 ×1,00 |
| Raikou | 32 ×1 | 26 ×1 | 33 ×1 | 43 ×1 |
| Entei | 27 ×1 | 31 ×1,05 | 35 ×0,95 | 46 ×0,95 |
| Lugia | 21 ×1 | 17 ×1 | 23 ×1,05 | 30 ×1,05 |
| Ho-Oh | 29 ×1 | 18 ×1,05 | 23 ×1,00 | 29 ×1,00 |
| Celebi | 24 ×1 | 22 ×0,95 | 30 ×1,05 | 38 ×1,05 |
| Kyogre | 32 ×1 | 23 ×0,95 | 29 ×0,95 | 38 ×0,95 |
| Groudon | 19 ×1 | 28 ×1,05 | 36 ×1,05 | 47 ×1,05 |
| Rayquaza | 29 ×1 | 27 ×0,95 | 39 ×1,10 | 51 ×1,10 |
| Zangoose | 37 ×1 | 38 ×1 | 47 ×1 | 61 ×1 |
| Cubone | 24 ×1 | 39 ×1,05 | 50 ×1,05 | 66 ×1,05 |
| Dragonite | 24 ×1 | 23 ×0,95 | 35 ×1,10 | 45 ×1,10 |
| Sneasel | 37 ×1 | 30 ×1 | 35 ×0,95 | 46 ×0,95 |
| Garchomp | 37 ×1 | 37 ×1,00 | 51 ×1,10 | 67 ×1,10 |
| Absol | 37 ×1 | 38 ×1 | 47 ×1 | 61 ×1 |
| Alakazam | 37 ×1 | 26 ×1 | 33 ×1 | 43 ×1 |
| Milotic | 37 ×1 | 36 ×0,95 | 44 ×0,95 | 57 ×0,95 |
| Gardevoir | 37 ×1 | 38 ×1 | 47 ×1 | 61 ×1 |
| Flygon | 37 ×1 | 37 ×1,00 | 51 ×1,10 | 67 ×1,10 |
| Arceus | 24 ×1 | 24 ×1 | 29 ×1 | 38 ×1 |
| Mimikyu | 31 ×0,85 | 38 ×1 | 47 ×1 | 61 ×1 |
| Tinkaton | 29 ×0,95 | 25 ×1 | 28 ×0,95 | 37 ×0,95 |
| Scizor | 23 ×0,95 | 30 ×1 | 35 ×0,95 | 46 ×0,95 |
| Darkrai | 26 ×1 | 26 ×1 | 33 ×1 | 43 ×1 |
| Aggron | 33 ×0,90 | 39 ×1,05 | 44 ×0,95 | 57 ×0,95 |
| Ampharos | 27 ×1 | 25 ×1 | 32 ×1 | 41 ×1 |
| Haxorus | 37 ×1 | 36 ×0,95 | 49 ×1,05 | 64 ×1,05 |
| Skarmory | 35 ×0,95 | 38 ×1 | 46 ×1,00 | 60 ×1,00 |
| Steelix | 35 ×0,95 | 39 ×1,05 | 46 ×1,00 | 60 ×1,00 |
| Zygarde | 37 ×1 | 37 ×1,00 | 51 ×1,10 | 67 ×1,10 |
| Giratina | 31 ×0,85 | 36 ×0,95 | 49 ×1,05 | 64 ×1,05 |
| Weavile | 36 ×1 | 29 ×1 | 34 ×0,95 | 44 ×0,95 |
| Blaziken | 30 ×1 | 31 ×1,05 | 35 ×0,95 | 46 ×0,95 |
| Braixen | 37 ×1 | 39 ×1,05 | 44 ×0,95 | 57 ×0,95 |
| **Mediana de daño** | 31 | 31 | 39 | 51 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Kyogre

Tipos: **Water** · HP 147 · Atk 118 · Def 96 · SpA 156 · SpD 121 · Vel 110

| Rival | Básica: Ráfaga Marina<br>Water · Esp · Pot 38 | Habilidad 1: Remolino Marino<br>Water · Esp · Pot 24/s | Habilidad 2: Aguas Curativas<br>Water · Esp · Pot 0 | Definitiva: Pulso Primigenio<br>Water · Esp · Pot 96/s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 26 ×0,95 | 37 ×0,95 | Estado | 66 ×0,95 |
| Charmander | 36 ×1,05 | 52 ×1,05 | Estado | 90 ×1,05 |
| Squirtle | 29 ×0,95 | 37 ×0,95 | Estado | 71 ×0,95 |
| Pikachu | 34 ×1 | 47 ×1 | Estado | 83 ×1 |
| Gengar | 27 ×1 | 37 ×1 | Estado | 66 ×1 |
| Voltorb | 29 ×1 | 42 ×1 | Estado | 72 ×1 |
| Eevee | 30 ×1 | 42 ×1 | Estado | 74 ×1 |
| Donphan | 33 ×1,05 | 47 ×1,05 | Estado | 81 ×1,05 |
| Lucario | 28 ×1 | 42 ×1 | Estado | 70 ×1 |
| Greninja | 25 ×0,95 | 32 ×0,95 | Estado | 62 ×0,95 |
| Mewtwo | 24 ×1 | 32 ×1 | Estado | 56 ×1 |
| Mew | 23 ×1 | 32 ×1 | Estado | 54 ×1 |
| Onix | 35 ×1,10 | 48 ×1,10 | Estado | 85 ×1,10 |
| Scyther | 26 ×1 | 37 ×1 | Estado | 62 ×1 |
| Gyarados | 20 ×0,95 | 22 ×0,95 | Estado | 48 ×0,95 |
| Tyranitar | 23 ×1,05 | 27 ×1,05 | Estado | 54 ×1,05 |
| Articuno | 17 ×1 | 22 ×1 | Estado | 44 ×1 |
| Zapdos | 24 ×1 | 32 ×1 | Estado | 56 ×1 |
| Moltres | 26 ×1,05 | 32 ×1,05 | Estado | 62 ×1,05 |
| Raikou | 23 ×1 | 32 ×1 | Estado | 54 ×1 |
| Entei | 27 ×1,05 | 37 ×1,05 | Estado | 64 ×1,05 |
| Suicune | 21 ×0,95 | 27 ×0,95 | Estado | 50 ×0,95 |
| Lugia | 14 ×1 | 17 ×1 | Estado | 34 ×1 |
| Ho-Oh | 15 ×1,05 | 17 ×1,05 | Estado | 36 ×1,05 |
| Celebi | 18 ×0,95 | 22 ×0,95 | Estado | 44 ×0,95 |
| Groudon | 25 ×1,05 | 32 ×1,05 | Estado | 58 ×1,05 |
| Rayquaza | 23 ×0,95 | 27 ×0,95 | Estado | 56 ×0,95 |
| Zangoose | 32 ×1 | 47 ×1 | Estado | 78 ×1 |
| Cubone | 34 ×1,05 | 47 ×1,05 | Estado | 84 ×1,05 |
| Dragonite | 20 ×0,95 | 22 ×0,95 | Estado | 48 ×0,95 |
| Sneasel | 26 ×1 | 37 ×1 | Estado | 62 ×1 |
| Garchomp | 31 ×1,00 | 42 ×1,00 | Estado | 76 ×1,00 |
| Absol | 32 ×1 | 47 ×1 | Estado | 78 ×1 |
| Alakazam | 23 ×1 | 32 ×1 | Estado | 54 ×1 |
| Milotic | 30 ×0,95 | 42 ×0,95 | Estado | 74 ×0,95 |
| Gardevoir | 32 ×1 | 47 ×1 | Estado | 78 ×1 |
| Flygon | 31 ×1,00 | 42 ×1,00 | Estado | 76 ×1,00 |
| Arceus | 21 ×1 | 27 ×1 | Estado | 49 ×1 |
| Mimikyu | 32 ×1 | 47 ×1 | Estado | 78 ×1 |
| Tinkaton | 21 ×1 | 27 ×1 | Estado | 51 ×1 |
| Scizor | 26 ×1 | 37 ×1 | Estado | 62 ×1 |
| Darkrai | 23 ×1 | 32 ×1 | Estado | 54 ×1 |
| Aggron | 33 ×1,05 | 47 ×1,05 | Estado | 81 ×1,05 |
| Ampharos | 22 ×1 | 27 ×1 | Estado | 52 ×1 |
| Haxorus | 30 ×0,95 | 42 ×0,95 | Estado | 74 ×0,95 |
| Skarmory | 32 ×1 | 47 ×1 | Estado | 78 ×1 |
| Steelix | 33 ×1,05 | 47 ×1,05 | Estado | 81 ×1,05 |
| Zygarde | 31 ×1,00 | 42 ×1,00 | Estado | 76 ×1,00 |
| Giratina | 30 ×0,95 | 42 ×0,95 | Estado | 74 ×0,95 |
| Weavile | 25 ×1 | 32 ×1 | Estado | 60 ×1 |
| Blaziken | 27 ×1,05 | 37 ×1,05 | Estado | 64 ×1,05 |
| Braixen | 33 ×1,05 | 47 ×1,05 | Estado | 81 ×1,05 |
| **Mediana de daño** | 27 | 37 | — | 64 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Rayquaza

Tipos: **Dragon / Flying** · HP 173 · Atk 165 · Def 105 · SpA 165 · SpD 105 · Vel 115

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 50 | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 70 | Habilidad 2: Furia Dragón<br>Dragon · Esp · Pot 72 | Definitiva: Ascenso Draco<br>Flying · Fís · Pot 108 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 45 ×1 | 66 ×1,05 | 57 ×1 | 100 ×1,05 |
| Charmander | 52 ×1 | 73 ×1 | 69 ×1 | 113 ×1 |
| Squirtle | 38 ×1 | 54 ×1 | 61 ×1 | 84 ×1 |
| Pikachu | 50 ×1 | 65 ×0,95 | 67 ×1 | 100 ×0,95 |
| Gengar | 45 ×1 | 63 ×1 | 54 ×1 | 96 ×1 |
| Voltorb | 40 ×1 | 53 ×0,95 | 58 ×1 | 83 ×0,95 |
| Eevee | 51 ×1 | 71 ×1 | 60 ×1 | 110 ×1 |
| Donphan | 25 ×1 | 36 ×1 | 64 ×1 | 55 ×1 |
| Lucario | 35 ×0,95 | 50 ×1,00 | 54 ×0,95 | 78 ×1,00 |
| Greninja | 38 ×1 | 54 ×1 | 53 ×1 | 84 ×1 |
| Mewtwo | 33 ×1 | 46 ×1 | 47 ×1 | 70 ×1 |
| Mew | 31 ×1 | 44 ×1 | 45 ×1 | 67 ×1 |
| Onix | 18 ×1 | 24 ×0,95 | 64 ×1 | 37 ×0,95 |
| Scyther | 36 ×1 | 52 ×1,05 | 51 ×1 | 80 ×1,05 |
| Gyarados | 37 ×1 | 51 ×1 | 43 ×1 | 79 ×1 |
| Tyranitar | 27 ×1 | 36 ×0,95 | 43 ×1 | 56 ×0,95 |
| Articuno | 30 ×1 | 42 ×1 | 36 ×1 | 64 ×1 |
| Zapdos | 34 ×1 | 45 ×0,95 | 47 ×1 | 69 ×0,95 |
| Moltres | 34 ×1 | 47 ×1 | 49 ×1 | 72 ×1 |
| Raikou | 38 ×1 | 49 ×0,95 | 45 ×1 | 76 ×0,95 |
| Entei | 33 ×1 | 46 ×1 | 51 ×1 | 70 ×1 |
| Suicune | 28 ×1 | 39 ×1 | 45 ×1 | 60 ×1 |
| Lugia | 25 ×1 | 33 ×1 | 30 ×1 | 51 ×1 |
| Ho-Oh | 34 ×1 | 48 ×1 | 31 ×1 | 73 ×1 |
| Celebi | 27 ×1 | 39 ×1,05 | 38 ×1 | 61 ×1,05 |
| Kyogre | 37 ×1 | 51 ×1 | 43 ×1 | 79 ×1 |
| Groudon | 23 ×1 | 31 ×1 | 47 ×1 | 49 ×1 |
| Zangoose | 45 ×1 | 63 ×1 | 64 ×1 | 96 ×1 |
| Cubone | 29 ×1 | 39 ×1 | 66 ×1 | 61 ×1 |
| Dragonite | 30 ×1,05 | 39 ×1 | 45 ×1,05 | 61 ×1 |
| Sneasel | 45 ×1 | 63 ×1 | 51 ×1 | 96 ×1 |
| Garchomp | 47 ×1,05 | 63 ×1 | 67 ×1,05 | 96 ×1 |
| Absol | 45 ×1 | 63 ×1 | 64 ×1 | 96 ×1 |
| Alakazam | 44 ×1 | 60 ×1 | 45 ×1 | 93 ×1 |
| Milotic | 45 ×1 | 63 ×1 | 64 ×1 | 96 ×1 |
| Gardevoir | 38 ×0,85 | 63 ×1 | 54 ×0,85 | 96 ×1 |
| Flygon | 47 ×1,05 | 63 ×1 | 67 ×1,05 | 96 ×1 |
| Arceus | 27 ×1 | 38 ×1 | 39 ×1 | 59 ×1 |
| Mimikyu | 38 ×0,85 | 63 ×1 | 54 ×0,85 | 96 ×1 |
| Tinkaton | 29 ×0,81 | 48 ×0,95 | 32 ×0,81 | 74 ×0,95 |
| Scizor | 28 ×0,95 | 41 ×1,00 | 48 ×0,95 | 63 ×1,00 |
| Darkrai | 31 ×1 | 44 ×1 | 45 ×1 | 67 ×1 |
| Aggron | 42 ×0,95 | 56 ×0,90 | 60 ×0,95 | 86 ×0,90 |
| Ampharos | 33 ×1 | 43 ×0,95 | 43 ×1 | 66 ×0,95 |
| Haxorus | 47 ×1,05 | 63 ×1 | 67 ×1,05 | 96 ×1 |
| Skarmory | 42 ×0,95 | 59 ×0,95 | 60 ×0,95 | 91 ×0,95 |
| Steelix | 42 ×0,95 | 59 ×0,95 | 60 ×0,95 | 91 ×0,95 |
| Zygarde | 47 ×1,05 | 63 ×1 | 67 ×1,05 | 96 ×1 |
| Giratina | 47 ×1,05 | 63 ×1 | 67 ×1,05 | 96 ×1 |
| Weavile | 42 ×1 | 58 ×1 | 49 ×1 | 90 ×1 |
| Blaziken | 36 ×1 | 52 ×1,05 | 51 ×1 | 80 ×1,05 |
| Braixen | 45 ×1 | 63 ×1 | 64 ×1 | 96 ×1 |
| **Mediana de daño** | 38 | 52 | 52 | 80 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Arceus

Tipos: **Normal** · HP 195 · Atk 140 · Def 130 · SpA 140 · SpD 130 · Vel 120

| Rival | Básica: Golpe Divino<br>Normal · Fís · Pot 50 | Habilidad 1: Tierra Viva<br>Ground · Esp · Pot 70 | Habilidad 2: Barrera Divina<br>Normal · Estado · Pot — | Definitiva: Sentencia<br>Normal · Esp · Pot 120 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 38 ×1 | 44 ×1,00 | Estado | 80 ×1 |
| Charmander | 45 ×1 | 57 ×1,05 | Estado | 97 ×1 |
| Squirtle | 33 ×1 | 49 ×1 | Estado | 87 ×1 |
| Pikachu | 42 ×1 | 55 ×1,05 | Estado | 95 ×1 |
| Gengar | 32 ×0,85 | 45 ×1,05 | Estado | 64 ×0,85 |
| Voltorb | 35 ×1 | 49 ×1,05 | Estado | 82 ×1 |
| Eevee | 44 ×1 | 48 ×1 | Estado | 85 ×1 |
| Donphan | 23 ×1 | 50 ×1 | Estado | 90 ×1 |
| Lucario | 30 ×0,95 | 47 ×1,05 | Estado | 76 ×0,95 |
| Greninja | 33 ×1 | 42 ×1 | Estado | 76 ×1 |
| Mewtwo | 28 ×1 | 37 ×1 | Estado | 66 ×1 |
| Mew | 26 ×1 | 36 ×1 | Estado | 64 ×1 |
| Onix | 14 ×0,95 | 52 ×1,05 | Estado | 85 ×0,95 |
| Scyther | 30 ×1 | 33 ×0,81 | Estado | 72 ×1 |
| Gyarados | 32 ×1 | 28 ×0,85 | Estado | 60 ×1 |
| Tyranitar | 22 ×0,95 | 35 ×1,05 | Estado | 57 ×0,95 |
| Articuno | 25 ×1 | 23 ×0,85 | Estado | 50 ×1 |
| Zapdos | 29 ×1 | 33 ×0,89 | Estado | 66 ×1 |
| Moltres | 29 ×1 | 34 ×0,89 | Estado | 69 ×1 |
| Raikou | 32 ×1 | 37 ×1,05 | Estado | 64 ×1 |
| Entei | 28 ×1 | 43 ×1,05 | Estado | 72 ×1 |
| Suicune | 25 ×1 | 36 ×1 | Estado | 64 ×1 |
| Lugia | 21 ×1 | 20 ×0,85 | Estado | 42 ×1 |
| Ho-Oh | 29 ×1 | 22 ×0,89 | Estado | 44 ×1 |
| Celebi | 24 ×1 | 29 ×0,95 | Estado | 55 ×1 |
| Kyogre | 32 ×1 | 34 ×1 | Estado | 60 ×1 |
| Groudon | 19 ×1 | 37 ×1 | Estado | 66 ×1 |
| Rayquaza | 29 ×1 | 33 ×0,85 | Estado | 69 ×1 |
| Zangoose | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Cubone | 25 ×1 | 52 ×1 | Estado | 92 ×1 |
| Dragonite | 25 ×1 | 28 ×0,85 | Estado | 60 ×1 |
| Sneasel | 38 ×1 | 41 ×1 | Estado | 72 ×1 |
| Garchomp | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Absol | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Alakazam | 37 ×1 | 36 ×1 | Estado | 64 ×1 |
| Milotic | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Gardevoir | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Flygon | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Mimikyu | 32 ×0,85 | 50 ×1 | Estado | 76 ×0,85 |
| Tinkaton | 29 ×0,95 | 34 ×1,05 | Estado | 55 ×0,95 |
| Scizor | 23 ×0,95 | 40 ×1,00 | Estado | 68 ×0,95 |
| Darkrai | 26 ×1 | 36 ×1 | Estado | 64 ×1 |
| Aggron | 34 ×0,90 | 55 ×1,10 | Estado | 81 ×0,90 |
| Ampharos | 28 ×1 | 35 ×1,05 | Estado | 60 ×1 |
| Haxorus | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Skarmory | 36 ×0,95 | 44 ×0,89 | Estado | 85 ×0,95 |
| Steelix | 36 ×0,95 | 52 ×1,05 | Estado | 85 ×0,95 |
| Zygarde | 38 ×1 | 50 ×1 | Estado | 90 ×1 |
| Giratina | 32 ×0,85 | 50 ×1 | Estado | 76 ×0,85 |
| Weavile | 36 ×1 | 39 ×1 | Estado | 69 ×1 |
| Blaziken | 30 ×1 | 43 ×1,05 | Estado | 72 ×1 |
| Braixen | 38 ×1 | 52 ×1,05 | Estado | 90 ×1 |
| **Mediana de daño** | 32 | 43 | — | 72 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Darkrai

Tipos: **Dark** · HP 155 · Atk 90 · Def 115 · SpA 155 · SpD 115 · Vel 145

| Rival | Básica: Pulso Umbrío<br>Dark · Esp · Pot 48 | Habilidad 1: Foso Oscuro<br>Dark · Esp · Pot 0 | Habilidad 2: Come Sueños<br>Dark · Esp · Pot 70 | Definitiva: Pesadilla Eterna<br>Dark · Esp · Pot 115 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 36 ×1 | Estado | 52 ×1 | 86 ×1 |
| Charmander | 44 ×1 | Estado | 64 ×1 | 102 ×1 |
| Squirtle | 38 ×1 | Estado | 55 ×1 | 91 ×1 |
| Pikachu | 43 ×1 | Estado | 61 ×1 | 101 ×1 |
| Gengar | 35 ×1,05 | Estado | 52 ×1,05 | 84 ×1,05 |
| Voltorb | 37 ×1 | Estado | 53 ×1 | 88 ×1 |
| Eevee | 38 ×1 | Estado | 55 ×1 | 90 ×1 |
| Donphan | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Lucario | 34 ×0,95 | Estado | 49 ×0,95 | 81 ×0,95 |
| Greninja | 32 ×0,95 | Estado | 46 ×0,95 | 75 ×0,95 |
| Mewtwo | 30 ×1,05 | Estado | 45 ×1,05 | 73 ×1,05 |
| Mew | 29 ×1,05 | Estado | 42 ×1,05 | 70 ×1,05 |
| Onix | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Scyther | 32 ×1 | Estado | 47 ×1 | 77 ×1 |
| Gyarados | 27 ×1 | Estado | 38 ×1 | 64 ×1 |
| Tyranitar | 25 ×0,95 | Estado | 36 ×0,95 | 60 ×0,95 |
| Articuno | 23 ×1 | Estado | 32 ×1 | 53 ×1 |
| Zapdos | 29 ×1 | Estado | 43 ×1 | 70 ×1 |
| Moltres | 31 ×1 | Estado | 45 ×1 | 73 ×1 |
| Raikou | 28 ×1 | Estado | 40 ×1 | 67 ×1 |
| Entei | 32 ×1 | Estado | 47 ×1 | 77 ×1 |
| Suicune | 28 ×1 | Estado | 40 ×1 | 67 ×1 |
| Lugia | 18 ×1,05 | Estado | 28 ×1,05 | 47 ×1,05 |
| Ho-Oh | 19 ×1 | Estado | 28 ×1 | 47 ×1 |
| Celebi | 26 ×1,05 | Estado | 37 ×1,05 | 60 ×1,05 |
| Kyogre | 27 ×1 | Estado | 38 ×1 | 64 ×1 |
| Groudon | 29 ×1 | Estado | 43 ×1 | 70 ×1 |
| Rayquaza | 31 ×1 | Estado | 45 ×1 | 73 ×1 |
| Zangoose | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Cubone | 40 ×1 | Estado | 60 ×1 | 98 ×1 |
| Dragonite | 27 ×1 | Estado | 38 ×1 | 64 ×1 |
| Sneasel | 30 ×0,95 | Estado | 44 ×0,95 | 73 ×0,95 |
| Garchomp | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Absol | 37 ×0,95 | Estado | 55 ×0,95 | 91 ×0,95 |
| Alakazam | 29 ×1,05 | Estado | 42 ×1,05 | 70 ×1,05 |
| Milotic | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Gardevoir | 38 ×1,00 | Estado | 57 ×1,00 | 95 ×1,00 |
| Flygon | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Arceus | 25 ×1 | Estado | 36 ×1 | 59 ×1 |
| Mimikyu | 38 ×1,00 | Estado | 57 ×1,00 | 95 ×1,00 |
| Tinkaton | 24 ×0,95 | Estado | 36 ×0,95 | 57 ×0,95 |
| Scizor | 32 ×1 | Estado | 47 ×1 | 77 ×1 |
| Aggron | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Ampharos | 27 ×1 | Estado | 38 ×1 | 64 ×1 |
| Haxorus | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Skarmory | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Steelix | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Zygarde | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| Giratina | 40 ×1,05 | Estado | 60 ×1,05 | 100 ×1,05 |
| Weavile | 29 ×0,95 | Estado | 42 ×0,95 | 69 ×0,95 |
| Blaziken | 30 ×0,95 | Estado | 44 ×0,95 | 73 ×0,95 |
| Braixen | 39 ×1 | Estado | 58 ×1 | 96 ×1 |
| **Mediana de daño** | 32 | — | 47 | 77 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Tinkaton

Tipos: **Fairy / Steel** · HP 160 · Atk 115 · Def 97 · SpA 70 · SpD 125 · Vel 114

| Rival | Básica: Martillazo<br>Steel · Fís · Pot 55 | Habilidad 1: Carantoña<br>Fairy · Fís · Pot 60 | Habilidad 2: Giro Vil<br>Dark · Fís · Pot 50 | Definitiva: Martillo Gigatón<br>Steel · Fís · Pot 165 |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 34 ×1 | 35 ×0,95 | 30 ×1 | 102 ×1 |
| Charmander | 37 ×0,95 | 41 ×0,95 | 36 ×1 | 113 ×0,95 |
| Squirtle | 28 ×0,95 | 33 ×1 | 26 ×1 | 84 ×0,95 |
| Pikachu | 36 ×0,95 | 42 ×1 | 34 ×1 | 107 ×0,95 |
| Gengar | 34 ×1 | 35 ×0,95 | 31 ×1,05 | 102 ×1 |
| Voltorb | 29 ×0,95 | 34 ×1 | 27 ×1 | 87 ×0,95 |
| Eevee | 38 ×1 | 43 ×1 | 35 ×1 | 116 ×1 |
| Donphan | 19 ×1 | 22 ×1 | 18 ×1 | 58 ×1 |
| Lucario | 26 ×0,95 | 30 ×1,00 | 23 ×0,95 | 80 ×0,95 |
| Greninja | 28 ×0,95 | 34 ×1,05 | 24 ×0,95 | 84 ×0,95 |
| Mewtwo | 25 ×1 | 27 ×1 | 24 ×1,05 | 74 ×1 |
| Mew | 25 ×1 | 26 ×1 | 23 ×1,05 | 71 ×1 |
| Onix | 14 ×1,05 | 15 ×1 | 12 ×1 | 44 ×1,05 |
| Scyther | 27 ×1 | 30 ×1 | 24 ×1 | 81 ×1 |
| Gyarados | 26 ×0,95 | 31 ×1 | 25 ×1 | 80 ×0,95 |
| Tyranitar | 23 ×1,05 | 25 ×1,05 | 18 ×0,95 | 67 ×1,05 |
| Articuno | 25 ×1,05 | 25 ×1 | 21 ×1 | 71 ×1,05 |
| Zapdos | 24 ×0,95 | 28 ×1 | 24 ×1 | 73 ×0,95 |
| Moltres | 24 ×0,95 | 26 ×0,95 | 23 ×1 | 73 ×0,95 |
| Raikou | 27 ×0,95 | 31 ×1 | 25 ×1 | 81 ×0,95 |
| Entei | 23 ×0,95 | 25 ×0,95 | 23 ×1 | 70 ×0,95 |
| Suicune | 20 ×0,95 | 24 ×1 | 19 ×1 | 60 ×0,95 |
| Lugia | 18 ×1 | 21 ×1 | 16 ×1,05 | 54 ×1 |
| Ho-Oh | 24 ×0,95 | 26 ×0,95 | 24 ×1 | 73 ×0,95 |
| Celebi | 22 ×1 | 24 ×1 | 19 ×1,05 | 64 ×1 |
| Kyogre | 26 ×0,95 | 31 ×1 | 25 ×1 | 80 ×0,95 |
| Groudon | 17 ×1 | 18 ×1 | 15 ×1 | 51 ×1 |
| Rayquaza | 26 ×1 | 29 ×1,05 | 24 ×1 | 77 ×1 |
| Zangoose | 34 ×1 | 37 ×1 | 30 ×1 | 102 ×1 |
| Cubone | 23 ×1 | 25 ×1 | 20 ×1 | 65 ×1 |
| Dragonite | 23 ×1 | 26 ×1,05 | 20 ×1 | 65 ×1 |
| Sneasel | 35 ×1,05 | 38 ×1,05 | 28 ×0,95 | 107 ×1,05 |
| Garchomp | 34 ×1 | 38 ×1,05 | 30 ×1 | 102 ×1 |
| Absol | 34 ×1 | 38 ×1,05 | 28 ×0,95 | 102 ×1 |
| Alakazam | 33 ×1 | 37 ×1 | 30 ×1,05 | 99 ×1 |
| Milotic | 32 ×0,95 | 37 ×1 | 30 ×1 | 96 ×0,95 |
| Gardevoir | 35 ×1,05 | 37 ×1 | 29 ×1,00 | 107 ×1,05 |
| Flygon | 34 ×1 | 38 ×1,05 | 30 ×1 | 102 ×1 |
| Arceus | 22 ×1 | 24 ×1 | 19 ×1 | 64 ×1 |
| Mimikyu | 35 ×1,05 | 37 ×1 | 29 ×1,00 | 107 ×1,05 |
| Scizor | 22 ×0,95 | 23 ×0,95 | 21 ×1 | 64 ×0,95 |
| Darkrai | 25 ×1 | 27 ×1,05 | 20 ×0,95 | 71 ×1 |
| Aggron | 33 ×1,00 | 35 ×0,95 | 30 ×1 | 101 ×1,00 |
| Ampharos | 23 ×0,95 | 27 ×1 | 23 ×1 | 70 ×0,95 |
| Haxorus | 34 ×1 | 38 ×1,05 | 30 ×1 | 102 ×1 |
| Skarmory | 32 ×0,95 | 35 ×0,95 | 30 ×1 | 96 ×0,95 |
| Steelix | 32 ×0,95 | 35 ×0,95 | 30 ×1 | 96 ×0,95 |
| Zygarde | 34 ×1 | 38 ×1,05 | 30 ×1 | 102 ×1 |
| Giratina | 34 ×1 | 38 ×1,05 | 31 ×1,05 | 102 ×1 |
| Weavile | 33 ×1,05 | 36 ×1,05 | 26 ×0,95 | 100 ×1,05 |
| Blaziken | 25 ×0,95 | 29 ×1,00 | 22 ×0,95 | 76 ×0,95 |
| Braixen | 32 ×0,95 | 35 ×0,95 | 30 ×1 | 96 ×0,95 |
| **Mediana de daño** | 27 | 31 | 25 | 81 |
| **Efectividad mediana** | ×1 | ×1 | ×1 | ×1 |

## Medianas por Pokémon

Resumen de las medianas de cada sección. `Combo` es la mediana del daño de los cuatro ataques sumados contra cada rival; las habilidades de estado cuentan como 0 en esa columna.

| Pokémon | Básica | Habilidad 1 | Habilidad 2 | Definitiva | Combo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pikachu | 18 | 21 | 32 | 54 | 124 |
| Alakazam | 36 | — | 64 | 82 | 179 |
| Voltorb | 28 | 30 | — | 85 | 142 |
| Cubone | 40 | 26 | 40 | 57 | 162 |
| Gengar | 16 | 34 | 22 | 46 | 122 |
| Bulbasaur | 23 | — | 56 | 83 | 161 |
| Charmander | 26 | 32 | 44 | 56 | 158 |
| Squirtle | 23 | — | 30 | 51 | 103 |
| Lucario | 32 | 34 | 43 | 85 | 191 |
| Greninja | 24 | 34 | 26 | 46 | 127 |
| Articuno | 26 | 42 | 28 | 52 | 147 |
| Zapdos | 30 | 12 | 47 | 91 | 182 |
| Moltres | 30 | 39 | 34 | 56 | 161 |
| Dragonite | 33 | 45 | 30 | 78 | 181 |
| Ampharos | 25 | — | — | 76 | 101 |
| Scizor | 33 | 43 | — | 95 | 169 |
| Sneasel | 27 | 30 | 42 | 72 | 170 |
| Weavile | 33 | 44 | 38 | 87 | 200 |
| Mewtwo | 31 | — | 62 | 77 | 169 |
| Mew | 24 | — | 43 | — | 67 |
| Scyther | 31 | 35 | — | 82 | 147 |
| Donphan | 34 | 21 | 57 | 88 | 198 |
| Tyranitar | 35 | 39 | 27 | 65 | 164 |
| Onix | 29 | 39 | 33 | 64 | 162 |
| Groudon | 34 | 32 | 42 | 73 | 179 |
| Celebi | 30 | 61 | — | 75 | 163 |
| Blaziken | 36 | 37 | 52 | 79 | 204 |
| Lugia | 25 | 32 | 49 | 59 | 164 |
| Ho-Oh | 37 | 68 | — | 46 | 149 |
| Gyarados | 36 | 46 | 53 | 88 | 221 |
| Raikou | 25 | 37 | 42 | 56 | 161 |
| Entei | 37 | 41 | 29 | 74 | 178 |
| Suicune | 31 | 31 | 39 | 51 | 149 |
| Kyogre | 27 | 37 | — | 64 | 128 |
| Rayquaza | 38 | 52 | 52 | 80 | 219 |
| Arceus | 32 | 43 | — | 72 | 148 |
| Darkrai | 32 | — | 47 | 77 | 156 |
| Tinkaton | 27 | 31 | 25 | 81 | 163 |

## Pokémon sin moveset

Estas especies del roster todavía no tienen ataques asignados en `MOVESETS`, así que no pueden usarse como atacantes. Sí aparecen como rivales en las tablas anteriores porque el daño recibido solo depende de sus tipos y estadísticas.

| Pokémon | Tipos |
| --- | --- |
| Eevee | Normal |
| Zangoose | Normal |
| Garchomp | Dragon / Ground |
| Absol | Dark |
| Milotic | Water |
| Gardevoir | Psychic / Fairy |
| Flygon | Ground / Dragon |
| Mimikyu | Ghost / Fairy |
| Aggron | Steel / Rock |
| Haxorus | Dragon |
| Skarmory | Steel / Flying |
| Steelix | Steel / Ground |
| Zygarde | Dragon / Ground |
| Giratina | Ghost / Dragon |
| Braixen | Fire |

## Cobertura

Atacantes con moveset asignado: **38** de 53 especies del roster. Los rivales incluyen las 53 especies, tengan o no moveset, porque el daño solo depende de sus tipos y estadísticas.
