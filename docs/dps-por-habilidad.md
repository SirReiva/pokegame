# Daño por segundo por Pokémon y habilidad

> Generado automáticamente por `node scripts/generate-damage-matrix.mjs` a partir de `abilities.ts`, `pokedex.ts`, `combat.ts`, `typeChart.ts` y el manifiesto de sprites. No editar a mano.

## Cómo leer las tablas

- **Agrupación**: una sección por Pokémon atacante y una fila por rival. Cada columna es uno de sus cuatro ataques.
- **Celda**: daño esperado por segundo (`daño de un lanzamiento / cooldown`). La efectividad de cada celda está en [`tabla-danos-por-ataque.md`](tabla-danos-por-ataque.md).
- **Cooldown**: es el valor de la definición de la habilidad y empieza al iniciar el lanzamiento. El DPS no descuenta el `startup`, el `active`, el `recovery` ni el tiempo de movimiento entre ataques, así que es una **cota superior**.
- **Daño esperado**: nivel 50, IV 31, EV 0, naturaleza neutra, sin buffs, random medio 0,925, crítico 1/24 (×1,05). STAB ×1,05 incluido.
- **Áreas**: se valoran con el rival en el centro (100 %). En el borde el daño radial baja hasta `radialMinDamage`.
- **Áreas `overTime`**: el daño de un lanzamiento suma todos los ticks (`ceil(duración / intervalo)`) con potencia por tick = `power × intervalo`. El `+2` de la fórmula se cobra una sola vez por objetivo y lanzamiento.
- **Estado**: la habilidad no hace daño; la celda muestra `Estado`.
- **—**: hueco sin asignar o valor que no aplica.
- **Mediana**: valor central del DPS contra los 24 rivales (con un número par, media de los dos centrales).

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

Tipos: **Electric** · HP 125 · Atk 81 · Def 72 · SpA 78 · SpD 76 · Vel 110

| Rival | Básica: Chispazo<br>Electric · Esp · Pot 55 · CD 0,25 s | Habilidad 1: Ataque Rápido<br>Normal · Fís · Pot 60 · CD 4 s | Habilidad 2: Impactrueno<br>Electric · Esp · Pot 86 · CD 0,82 s | Definitiva: Rayo<br>Electric · Esp · Pot 150 · CD 7 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 76,2 | 6,3 | 36,6 | 7,6 |
| Charmander | 100,2 | 7,5 | 46,4 | 9,7 |
| Squirtle | 96,2 | 5,8 | 44 | 9 |
| Gengar | 76,3 | 5,3 | 37,9 | 7,6 |
| Voltorb | 80,2 | 6,3 | 37,9 | 7,7 |
| Eevee | 92,2 | 7,3 | 41,5 | 8,5 |
| Donphan | 80,2 | 3,8 | 36,6 | 7,7 |
| Lucario | 84,2 | 5 | 39,1 | 8 |
| Greninja | 76,5 | 5,8 | 37,9 | 7,7 |
| Mewtwo | 68 | 4,8 | 31,8 | 6,6 |
| Mew | 64 | 4,5 | 30,5 | 6,3 |
| Onix | 80,2 | 2,5 | 36,6 | 7,7 |
| Scyther | 72,2 | 5,3 | 36,6 | 7,6 |
| Gyarados | 64 | 5,5 | 32,9 | 6,6 |
| Tyranitar | 60 | 3,8 | 30,5 | 6 |
| Articuno | 52 | 4,3 | 26,9 | 5,1 |
| Zapdos | 64 | 5 | 30,5 | 6,4 |
| Moltres | 68 | 5 | 35,4 | 7,3 |
| Raikou | 60 | 5,5 | 28,1 | 5,9 |
| Entei | 72,2 | 4,8 | 35,4 | 7,3 |
| Suicune | 64 | 4 | 31,8 | 6,6 |
| Lugia | 44 | 3,5 | 19,5 | 4,3 |
| Ho-Oh | 48 | 5 | 20,7 | 4,6 |
| Celebi | 52 | 4 | 25,7 | 5,2 |
| Kyogre | 60 | 5,5 | 31,7 | 6,3 |
| Groudon | 56 | 3,3 | 26,8 | 5,6 |
| Rayquaza | 64 | 5 | 33 | 6,9 |
| Zangoose | 96,2 | 6,3 | 44 | 9,2 |
| Cubone | 84 | 4,3 | 37,9 | 7,9 |
| Dragonite | 56 | 4,3 | 29,3 | 5,9 |
| Sneasel | 72,2 | 6,3 | 35,4 | 7,3 |
| Garchomp | 76,2 | 6,3 | 35,4 | 7,3 |
| Absol | 96,2 | 6,3 | 44 | 9,2 |
| Alakazam | 64 | 6,8 | 30,5 | 6,3 |
| Milotic | 100,2 | 6,3 | 45,2 | 9,6 |
| Gardevoir | 96,2 | 6,3 | 44 | 9,2 |
| Flygon | 76,2 | 6,3 | 35,4 | 7,3 |
| Arceus | 56 | 4 | 28,1 | 5,4 |
| Mimikyu | 96,2 | 5,3 | 44 | 9,2 |
| Tinkaton | 60 | 5 | 29,3 | 5,7 |
| Scizor | 72,2 | 4 | 35,4 | 7,3 |
| Darkrai | 64 | 4,5 | 30,5 | 6,3 |
| Aggron | 96,2 | 5,5 | 44 | 9,2 |
| Ampharos | 56 | 4,8 | 28 | 5,6 |
| Haxorus | 88,2 | 6,3 | 41,5 | 8,6 |
| Skarmory | 100,2 | 5,8 | 45,2 | 9,6 |
| Steelix | 80,2 | 5,8 | 36,6 | 7,7 |
| Zygarde | 76,2 | 6,3 | 35,4 | 7,3 |
| Giratina | 88,2 | 5,3 | 41,5 | 8,6 |
| Weavile | 96,2 | 6,3 | 44 | 9,2 |
| Blaziken | 72,2 | 5,3 | 35,4 | 7,3 |
| Braixen | 96,2 | 6,3 | 44 | 9,2 |
| **Mediana de DPS** | 74,2 | 5,3 | 35,4 | 7,3 |

## Alakazam

Tipos: **Psychic** · HP 140 · Atk 70 · Def 75 · SpA 145 · SpD 115 · Vel 130

| Rival | Básica: Psicorrayo<br>Psychic · Esp · Pot 50 · CD 0,62 s | Habilidad 1: Hipnosis<br>Psychic · Esp · Pot 0 · CD 8 s | Habilidad 2: Onda Vasta<br>Fighting · Esp · Pot 98 · CD 6,5 s | Definitiva: Premonición<br>Psychic · Esp · Pot 130 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 58,1 | Estado | 9,4 | 6,3 |
| Charmander | 69,5 | Estado | 12,2 | 7,3 |
| Squirtle | 59,7 | Estado | 10,8 | 6,4 |
| Pikachu | 64,7 | Estado | 11,9 | 7,1 |
| Gengar | 54,9 | Estado | 7,6 | 6 |
| Voltorb | 58,1 | Estado | 10,3 | 6,1 |
| Eevee | 59,7 | Estado | 11,1 | 6,3 |
| Donphan | 61,4 | Estado | 11,4 | 6,7 |
| Lucario | 54,9 | Estado | 10,5 | 5,9 |
| Greninja | 45,2 | Estado | 9,9 | 4,8 |
| Mewtwo | 43,6 | Estado | 7,7 | 4,7 |
| Mew | 40,4 | Estado | 7,4 | 4,5 |
| Onix | 61,4 | Estado | 11,9 | 6,7 |
| Scyther | 50,1 | Estado | 8,2 | 5,3 |
| Gyarados | 42 | Estado | 7,1 | 4,5 |
| Tyranitar | 35,5 | Estado | 8,3 | 3,8 |
| Articuno | 37,2 | Estado | 6,2 | 3,7 |
| Zapdos | 46,8 | Estado | 7,7 | 4,9 |
| Moltres | 48,5 | Estado | 8,2 | 5,1 |
| Raikou | 43,6 | Estado | 7,9 | 4,7 |
| Entei | 50,1 | Estado | 9,1 | 5,3 |
| Suicune | 43,6 | Estado | 7,9 | 4,7 |
| Lugia | 27,5 | Estado | 4,6 | 2,9 |
| Ho-Oh | 30,8 | Estado | 5,2 | 3,3 |
| Celebi | 37,1 | Estado | 6,5 | 3,8 |
| Kyogre | 42 | Estado | 7,5 | 4,5 |
| Groudon | 46,8 | Estado | 8,2 | 4,9 |
| Rayquaza | 48,5 | Estado | 8,2 | 5,1 |
| Zangoose | 61,4 | Estado | 11,9 | 6,7 |
| Cubone | 63,1 | Estado | 11,6 | 6,9 |
| Dragonite | 42 | Estado | 7,1 | 4,5 |
| Sneasel | 42 | Estado | 10 | 4,5 |
| Garchomp | 61,4 | Estado | 11,4 | 6,7 |
| Absol | 51,7 | Estado | 11,9 | 5,7 |
| Milotic | 61,4 | Estado | 11,4 | 6,7 |
| Gardevoir | 58,2 | Estado | 10,2 | 6,3 |
| Flygon | 61,4 | Estado | 11,4 | 6,7 |
| Arceus | 40,3 | Estado | 7,4 | 4,2 |
| Mimikyu | 61,4 | Estado | 9,1 | 6,7 |
| Tinkaton | 37,2 | Estado | 7,2 | 4,1 |
| Scizor | 46,8 | Estado | 8,9 | 5,1 |
| Darkrai | 35,6 | Estado | 8,2 | 4 |
| Aggron | 58,2 | Estado | 12,5 | 6,3 |
| Ampharos | 42 | Estado | 7,6 | 4,5 |
| Haxorus | 61,4 | Estado | 11,4 | 6,7 |
| Skarmory | 58,2 | Estado | 11,3 | 6,3 |
| Steelix | 58,2 | Estado | 11,9 | 6,3 |
| Zygarde | 61,4 | Estado | 11,4 | 6,7 |
| Giratina | 61,4 | Estado | 9,6 | 6,7 |
| Weavile | 51,7 | Estado | 12,5 | 5,7 |
| Blaziken | 51,7 | Estado | 9,1 | 5,6 |
| Braixen | 61,4 | Estado | 11,4 | 6,7 |
| **Mediana de DPS** | 51,7 | — | 9,3 | 5,6 |

## Voltorb

Tipos: **Electric** · HP 137 · Atk 56 · Def 82 · SpA 85 · SpD 88 · Vel 120

| Rival | Básica: Chispa<br>Electric · Fís · Pot 102 · CD 0,52 s | Habilidad 1: Rollout<br>Normal · Fís · Pot 115 · CD 4,5 s | Habilidad 2: Onda Trueno<br>Electric · Esp · Pot 0 · CD 4 s | Definitiva: Explosión<br>Electric · Esp · Pot 230 · CD 13 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 55,8 | 7,6 | Estado | 6,8 |
| Charmander | 69,3 | 8,7 | Estado | 8,8 |
| Squirtle | 53,9 | 6,5 | Estado | 8,1 |
| Pikachu | 61,6 | 8,2 | Estado | 8,1 |
| Gengar | 59,7 | 6,2 | Estado | 6,9 |
| Eevee | 67,4 | 8,5 | Estado | 7,6 |
| Donphan | 26,9 | 4,5 | Estado | 6,9 |
| Lucario | 50,1 | 5,8 | Estado | 7,2 |
| Greninja | 53,9 | 6,5 | Estado | 7,1 |
| Mewtwo | 44,3 | 5,3 | Estado | 5,9 |
| Mew | 42,4 | 5,3 | Estado | 5,6 |
| Onix | 19,2 | 2,9 | Estado | 6,9 |
| Scyther | 50,1 | 6 | Estado | 6,9 |
| Gyarados | 53,9 | 6,2 | Estado | 5,9 |
| Tyranitar | 36,7 | 4,2 | Estado | 5,4 |
| Articuno | 42,4 | 5,1 | Estado | 4,6 |
| Zapdos | 44,3 | 5,6 | Estado | 5,9 |
| Moltres | 48,2 | 5,6 | Estado | 6,3 |
| Raikou | 46,2 | 6,2 | Estado | 5,3 |
| Entei | 44,3 | 5,3 | Estado | 6,6 |
| Suicune | 36,8 | 4,9 | Estado | 5,9 |
| Lugia | 30,8 | 4 | Estado | 3,9 |
| Ho-Oh | 48,2 | 5,6 | Estado | 4,1 |
| Celebi | 34,7 | 4,7 | Estado | 4,6 |
| Kyogre | 52 | 6,2 | Estado | 5,6 |
| Groudon | 23,1 | 3,8 | Estado | 5 |
| Rayquaza | 44,3 | 5,6 | Estado | 6 |
| Zangoose | 59,7 | 7,6 | Estado | 8,1 |
| Cubone | 32,8 | 4,9 | Estado | 7 |
| Dragonite | 38,5 | 4,9 | Estado | 5,3 |
| Sneasel | 59,7 | 7,6 | Estado | 6,6 |
| Garchomp | 48,1 | 7,6 | Estado | 6,5 |
| Absol | 59,7 | 7,6 | Estado | 8,1 |
| Alakazam | 63,5 | 8 | Estado | 5,6 |
| Milotic | 61,6 | 7,6 | Estado | 8,5 |
| Gardevoir | 59,7 | 7,6 | Estado | 8,1 |
| Flygon | 48,1 | 7,6 | Estado | 6,5 |
| Arceus | 36,7 | 4,7 | Estado | 5 |
| Mimikyu | 59,7 | 6,2 | Estado | 8,1 |
| Tinkaton | 48,2 | 5,8 | Estado | 5,2 |
| Scizor | 40,5 | 4,7 | Estado | 6,6 |
| Darkrai | 42,4 | 5,3 | Estado | 5,6 |
| Aggron | 59,7 | 6,7 | Estado | 8,1 |
| Ampharos | 40,5 | 5,3 | Estado | 5,1 |
| Haxorus | 55,8 | 7,6 | Estado | 7,6 |
| Skarmory | 61,6 | 7,1 | Estado | 8,5 |
| Steelix | 50,1 | 7,1 | Estado | 6,9 |
| Zygarde | 48,1 | 7,6 | Estado | 6,5 |
| Giratina | 55,8 | 6,2 | Estado | 7,6 |
| Weavile | 59,7 | 7,6 | Estado | 8,1 |
| Blaziken | 48,2 | 6 | Estado | 6,6 |
| Braixen | 59,7 | 7,6 | Estado | 8,1 |
| **Mediana de DPS** | 48,2 | 6,2 | — | 6,6 |

## Cubone

Tipos: **Ground** · HP 137 · Atk 88 · Def 125 · SpA 55 · SpD 78 · Vel 55

| Rival | Básica: Hueso Palo<br>Ground · Fís · Pot 84 · CD 0,62 s | Habilidad 1: Huesomerang<br>Ground · Fís · Pot 48 · CD 4,8 s | Habilidad 2: Golpe Cabeza<br>Normal · Fís · Pot 85 · CD 5,5 s | Definitiva: Terremoto<br>Ground · Fís · Pot 120 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 61,5 | 4,8 | 7,1 | 5,1 |
| Charmander | 79,2 | 5,8 | 8,4 | 6,4 |
| Squirtle | 56,5 | 4,4 | 6,2 | 4,5 |
| Pikachu | 75,9 | 5,4 | 7,8 | 6,1 |
| Gengar | 64,8 | 5,2 | 6 | 5,4 |
| Voltorb | 63,1 | 5 | 6,9 | 5,2 |
| Eevee | 74,3 | 5,4 | 8,2 | 5,9 |
| Donphan | 38,8 | 2,7 | 4,2 | 3 |
| Lucario | 54,9 | 4 | 5,6 | 4,6 |
| Greninja | 56,5 | 4,4 | 6,2 | 4,5 |
| Mewtwo | 46,8 | 3,3 | 5,1 | 3,8 |
| Mew | 45,2 | 3,3 | 4,9 | 3,6 |
| Onix | 25,8 | 2,1 | 2,7 | 2,3 |
| Scyther | 40,4 | 2,9 | 5,6 | 3,4 |
| Gyarados | 45,2 | 3,3 | 6 | 3,6 |
| Tyranitar | 42 | 2,9 | 4 | 3,3 |
| Articuno | 35,6 | 2,5 | 4,7 | 2,9 |
| Zapdos | 42 | 3,1 | 5,5 | 3,6 |
| Moltres | 42 | 3,1 | 5,5 | 3,5 |
| Raikou | 56,5 | 4 | 6 | 4,6 |
| Entei | 48,5 | 3,3 | 5,1 | 4 |
| Suicune | 40,4 | 2,9 | 4,4 | 3,3 |
| Lugia | 29,1 | 2,1 | 3,8 | 2,3 |
| Ho-Oh | 42 | 3,1 | 5,5 | 3,6 |
| Celebi | 37,2 | 2,7 | 4,4 | 3 |
| Kyogre | 53,3 | 4 | 6 | 4,4 |
| Groudon | 33,9 | 2,5 | 3,6 | 2,6 |
| Rayquaza | 40,4 | 2,9 | 5,5 | 3,4 |
| Zangoose | 63,1 | 5 | 7,1 | 5,2 |
| Dragonite | 35,5 | 2,3 | 4,6 | 2,8 |
| Sneasel | 63,1 | 5 | 7,1 | 5,2 |
| Garchomp | 63,1 | 5 | 7,1 | 5,2 |
| Absol | 63,1 | 5 | 7,1 | 5,2 |
| Alakazam | 69,5 | 5,2 | 7,5 | 5,5 |
| Milotic | 63,1 | 5 | 7,1 | 5,2 |
| Gardevoir | 63,1 | 5 | 7,1 | 5,2 |
| Flygon | 63,1 | 5 | 7,1 | 5,2 |
| Arceus | 40,4 | 2,9 | 4,4 | 3,2 |
| Mimikyu | 63,1 | 5 | 6 | 5,2 |
| Tinkaton | 54,9 | 4 | 5,5 | 4,5 |
| Scizor | 42 | 2,9 | 4,4 | 3,4 |
| Darkrai | 45,2 | 3,3 | 4,9 | 3,6 |
| Aggron | 68 | 5,4 | 6,4 | 5,7 |
| Ampharos | 48,5 | 3,3 | 5,1 | 4 |
| Haxorus | 63,1 | 5 | 7,1 | 5,2 |
| Skarmory | 55 | 4,4 | 6,7 | 4,6 |
| Steelix | 64,8 | 5,2 | 6,7 | 5,4 |
| Zygarde | 63,1 | 5 | 7,1 | 5,2 |
| Giratina | 63,1 | 5 | 6 | 5,2 |
| Weavile | 63,1 | 5 | 7,1 | 5,2 |
| Blaziken | 53,3 | 3,8 | 5,6 | 4,4 |
| Braixen | 64,8 | 5,2 | 7,1 | 5,4 |
| **Mediana de DPS** | 55 | 4 | 6 | 4,5 |

## Gengar

Tipos: **Ghost / Poison** · HP 131 · Atk 85 · Def 80 · SpA 142 · SpD 95 · Vel 130

| Rival | Básica: Lengüetazo<br>Ghost · Fís · Pot 42 · CD 0,7 s | Habilidad 1: Bola Sombra<br>Ghost · Esp · Pot 56 · CD 6 s | Habilidad 2: Bomba Lodo<br>Poison · Esp · Pot 20/s · CD 9 s | Definitiva: Come Sueños<br>Ghost · Esp · Pot 74 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 27,3 | 6,3 | 2,4 | 4,6 |
| Charmander | 34,3 | 7,8 | 4,1 | 5,6 |
| Squirtle | 24,3 | 6,7 | 3,6 | 4,9 |
| Pikachu | 31,5 | 7,7 | 4,1 | 5,4 |
| Voltorb | 27,3 | 6,3 | 3,6 | 4,6 |
| Eevee | 27,2 | 5,7 | 3,6 | 4,1 |
| Donphan | 17,1 | 7,2 | 3 | 5,1 |
| Lucario | 22,9 | 6,3 | 2,3 | 4,6 |
| Greninja | 22,9 | 5,7 | 3 | 4,1 |
| Mewtwo | 20 | 5,3 | 2,4 | 4 |
| Mew | 18,6 | 5,2 | 2,4 | 3,7 |
| Onix | 12,9 | 7,2 | 3 | 5,1 |
| Scyther | 21,4 | 5,7 | 3 | 4,2 |
| Gyarados | 22,9 | 4,8 | 2,4 | 3,5 |
| Tyranitar | 15,7 | 4,5 | 1,9 | 3,3 |
| Articuno | 18,6 | 4,2 | 1,9 | 2,8 |
| Zapdos | 20 | 5,2 | 2,4 | 3,8 |
| Moltres | 20 | 5,5 | 2,4 | 4 |
| Raikou | 22,9 | 5 | 2,4 | 3,6 |
| Entei | 20 | 5,7 | 3 | 4,2 |
| Suicune | 17,1 | 5 | 2,4 | 3,6 |
| Lugia | 15,7 | 3,7 | 1,3 | 2,5 |
| Ho-Oh | 20 | 3,7 | 1,3 | 2,5 |
| Celebi | 17,1 | 4,5 | 1,9 | 3,3 |
| Kyogre | 22,9 | 4,7 | 2,4 | 3,5 |
| Groudon | 14,3 | 5,2 | 1,9 | 3,8 |
| Rayquaza | 20 | 5,5 | 2,4 | 4 |
| Zangoose | 22,9 | 6 | 3,6 | 4,3 |
| Cubone | 17,1 | 7,3 | 3,6 | 5,3 |
| Dragonite | 17,1 | 4,8 | 2,4 | 3,5 |
| Sneasel | 25,8 | 5,3 | 3 | 3,9 |
| Garchomp | 27,3 | 7,2 | 3 | 5,1 |
| Absol | 25,8 | 6,7 | 3,6 | 4,8 |
| Alakazam | 31,5 | 5,2 | 2,4 | 3,7 |
| Milotic | 27,3 | 7,2 | 3,6 | 5,1 |
| Gardevoir | 27,3 | 7,5 | 3,6 | 5,3 |
| Flygon | 27,3 | 7,2 | 3 | 5,1 |
| Arceus | 14,3 | 3,7 | 1,9 | 2,6 |
| Mimikyu | 27,3 | 7,5 | 3 | 5,3 |
| Tinkaton | 22,9 | 4,5 | 1,3 | 3,3 |
| Scizor | 18,6 | 5,7 | 2,3 | 4,2 |
| Darkrai | 17,1 | 4,7 | 2,4 | 3,4 |
| Aggron | 27,3 | 7,2 | 2,4 | 5,1 |
| Ampharos | 20 | 4,8 | 2,4 | 3,5 |
| Haxorus | 27,3 | 7,2 | 3,6 | 5,1 |
| Skarmory | 27,3 | 7,2 | 2,9 | 5,1 |
| Steelix | 27,3 | 7,2 | 2,4 | 5,1 |
| Zygarde | 27,3 | 7,2 | 3 | 5,1 |
| Giratina | 27,3 | 7,5 | 3 | 5,3 |
| Weavile | 25,8 | 6,7 | 3,6 | 4,8 |
| Blaziken | 21,4 | 5,7 | 3 | 4,2 |
| Braixen | 27,3 | 7,2 | 3,6 | 5,1 |
| **Mediana de DPS** | 22,9 | 5,7 | 2,7 | 4,2 |

## Bulbasaur

Tipos: **Grass / Poison** · HP 133 · Atk 73 · Def 80 · SpA 98 · SpD 90 · Vel 65

| Rival | Básica: Látigo Cepa<br>Grass · Esp · Pot 55 · CD 0,25 s | Habilidad 1: Drenadoras<br>Grass · Fís · Pot 0 · CD 5 s | Habilidad 2: Hoja Afilada<br>Grass · Esp · Pot 125 · CD 3,8 s | Definitiva: Lluevehojas<br>Grass · Esp · Pot 190 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Charmander | 120,2 | Estado | 17,7 | 9,3 |
| Squirtle | 116,2 | Estado | 17,7 | 9 |
| Pikachu | 124,2 | Estado | 18,2 | 9,6 |
| Gengar | 92 | Estado | 13,7 | 7,3 |
| Voltorb | 104,2 | Estado | 15,8 | 8,3 |
| Eevee | 108,2 | Estado | 16,6 | 8,6 |
| Donphan | 120,2 | Estado | 18,2 | 9,6 |
| Lucario | 96,2 | Estado | 14,5 | 7,7 |
| Greninja | 104 | Estado | 15 | 8 |
| Mewtwo | 88,2 | Estado | 12,9 | 6,6 |
| Mew | 84,2 | Estado | 12,1 | 6,4 |
| Onix | 124,3 | Estado | 19 | 10 |
| Scyther | 84,2 | Estado | 12,1 | 6,5 |
| Gyarados | 72,3 | Estado | 11,3 | 6 |
| Tyranitar | 76,5 | Estado | 12,1 | 6,4 |
| Articuno | 60 | Estado | 9,2 | 4,7 |
| Zapdos | 80,2 | Estado | 12,1 | 6,3 |
| Moltres | 80,2 | Estado | 12,1 | 6,3 |
| Raikou | 84,2 | Estado | 12,1 | 6,4 |
| Entei | 88,2 | Estado | 12,9 | 6,8 |
| Suicune | 88,2 | Estado | 12,7 | 6,6 |
| Lugia | 48 | Estado | 7,4 | 4 |
| Ho-Oh | 48 | Estado | 7,4 | 4 |
| Celebi | 64 | Estado | 9,8 | 5,2 |
| Kyogre | 76,5 | Estado | 12,1 | 6,3 |
| Groudon | 92,2 | Estado | 13,4 | 6,9 |
| Rayquaza | 80,2 | Estado | 12,1 | 6,3 |
| Zangoose | 116,2 | Estado | 17,4 | 9,1 |
| Cubone | 124,2 | Estado | 18,7 | 9,8 |
| Dragonite | 68,2 | Estado | 10,3 | 5,5 |
| Sneasel | 96,2 | Estado | 13,7 | 7,2 |
| Garchomp | 112,2 | Estado | 17,1 | 9 |
| Absol | 116,2 | Estado | 17,4 | 9,1 |
| Alakazam | 84,2 | Estado | 12,1 | 6,4 |
| Milotic | 120,2 | Estado | 18,2 | 9,6 |
| Gardevoir | 116,2 | Estado | 17,4 | 9,1 |
| Flygon | 112,2 | Estado | 17,1 | 9 |
| Arceus | 72,2 | Estado | 10,6 | 5,7 |
| Mimikyu | 116,2 | Estado | 17,4 | 9,1 |
| Tinkaton | 68,2 | Estado | 10,5 | 5,5 |
| Scizor | 84,2 | Estado | 12,1 | 6,5 |
| Darkrai | 84,2 | Estado | 12,1 | 6,4 |
| Aggron | 112,2 | Estado | 17,1 | 9 |
| Ampharos | 76,3 | Estado | 11,6 | 6,1 |
| Haxorus | 108,2 | Estado | 16,3 | 8,7 |
| Skarmory | 104,2 | Estado | 15,6 | 8,2 |
| Steelix | 112,2 | Estado | 17,1 | 9 |
| Zygarde | 112,2 | Estado | 17,1 | 9 |
| Giratina | 108,2 | Estado | 16,3 | 8,7 |
| Weavile | 116,2 | Estado | 17,4 | 9,1 |
| Blaziken | 88,2 | Estado | 12,9 | 6,8 |
| Braixen | 108,2 | Estado | 16,3 | 8,7 |
| **Mediana de DPS** | 94,2 | — | 13,7 | 7,2 |

## Charmander

Tipos: **Fire** · HP 121 · Atk 76 · Def 68 · SpA 87 · SpD 74 · Vel 85

| Rival | Básica: Ascuas<br>Fire · Esp · Pot 65 · CD 0,25 s | Habilidad 1: Giro Fuego<br>Fire · Esp · Pot 40/s · CD 6 s | Habilidad 2: Lanzallamas<br>Fire · Esp · Pot 112 · CD 5,8 s | Definitiva: Anillo Ígneo<br>Fire · Esp · Pot 145 · CD 12 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 112,2 | 5,3 | 8,5 | 5,3 |
| Squirtle | 108,2 | 5,3 | 8,3 | 5,1 |
| Pikachu | 128,2 | 7,3 | 9,5 | 6 |
| Gengar | 104,2 | 5,3 | 7,8 | 4,8 |
| Voltorb | 112,2 | 5,3 | 8,3 | 5,3 |
| Eevee | 116,2 | 6,3 | 8,6 | 5,3 |
| Donphan | 124,2 | 6,3 | 9 | 5,7 |
| Lucario | 112,2 | 5,3 | 8,5 | 5,3 |
| Greninja | 92,2 | 4,3 | 7,1 | 4,4 |
| Mewtwo | 92,2 | 4,3 | 6,6 | 4,2 |
| Mew | 88,2 | 4,3 | 6,4 | 4 |
| Onix | 116,2 | 5,3 | 8,5 | 5,3 |
| Scyther | 104 | 5,3 | 7,6 | 4,7 |
| Gyarados | 76,2 | 3,3 | 5,7 | 3,6 |
| Tyranitar | 76,2 | 3,3 | 5,7 | 3,6 |
| Articuno | 68 | 3,3 | 5,2 | 3,3 |
| Zapdos | 92,2 | 4,3 | 6,6 | 4,2 |
| Moltres | 88,2 | 3,3 | 6,4 | 4 |
| Raikou | 88,2 | 4,3 | 6,4 | 4 |
| Entei | 92 | 4,3 | 6,7 | 4,3 |
| Suicune | 80,2 | 3,3 | 6 | 3,8 |
| Lugia | 56 | 2,3 | 4,3 | 2,6 |
| Ho-Oh | 56 | 1,3 | 4 | 2,6 |
| Celebi | 72,2 | 3,3 | 5,7 | 3,7 |
| Kyogre | 76,2 | 3,3 | 5,7 | 3,5 |
| Groudon | 92,2 | 4,3 | 6,6 | 4,2 |
| Rayquaza | 88,2 | 3,3 | 6,4 | 4 |
| Zangoose | 124,2 | 6,3 | 9 | 5,7 |
| Cubone | 124,2 | 6,3 | 9,2 | 5,8 |
| Dragonite | 76,2 | 3,3 | 5,7 | 3,6 |
| Sneasel | 104 | 5,3 | 7,6 | 4,7 |
| Garchomp | 116,2 | 5,3 | 8,5 | 5,3 |
| Absol | 124,2 | 6,3 | 9 | 5,7 |
| Alakazam | 88,2 | 4,3 | 6,4 | 4 |
| Milotic | 116,2 | 5,3 | 8,5 | 5,3 |
| Gardevoir | 124,2 | 6,3 | 9 | 5,7 |
| Flygon | 116,2 | 5,3 | 8,5 | 5,3 |
| Arceus | 76,3 | 3,3 | 5,5 | 3,5 |
| Mimikyu | 124,2 | 6,3 | 9 | 5,7 |
| Tinkaton | 76,5 | 3,3 | 6 | 3,8 |
| Scizor | 108 | 5,3 | 7,9 | 4,9 |
| Darkrai | 88,2 | 4,3 | 6,4 | 4 |
| Aggron | 120,2 | 5,3 | 8,8 | 5,6 |
| Ampharos | 84,2 | 4,3 | 6 | 3,8 |
| Haxorus | 116,2 | 5,3 | 8,5 | 5,3 |
| Skarmory | 128,2 | 6,3 | 9,3 | 5,9 |
| Steelix | 128,2 | 6,3 | 9,3 | 5,9 |
| Zygarde | 116,2 | 5,3 | 8,5 | 5,3 |
| Giratina | 116,2 | 5,3 | 8,5 | 5,3 |
| Weavile | 128,2 | 6,3 | 9,3 | 5,9 |
| Blaziken | 92 | 4,3 | 6,7 | 4,3 |
| Braixen | 116,2 | 5,3 | 8,5 | 5,3 |
| **Mediana de DPS** | 104,1 | 5,3 | 7,7 | 4,7 |

## Squirtle

Tipos: **Water** · HP 126 · Atk 72 · Def 92 · SpA 76 · SpD 84 · Vel 63

| Rival | Básica: Pistola Agua<br>Water · Esp · Pot 65 · CD 0,25 s | Habilidad 1: Refugio<br>Water · Estado · Pot — · CD 9 s | Habilidad 2: Rayo Burbuja<br>Water · Esp · Pot 88 · CD 2 s | Definitiva: Hidrobomba<br>Water · Esp · Pot 150 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 92 | Estado | 15 | 6,4 |
| Charmander | 120,2 | Estado | 19,6 | 8,6 |
| Pikachu | 112,2 | Estado | 19 | 8,1 |
| Gengar | 92,2 | Estado | 15 | 6,4 |
| Voltorb | 100 | Estado | 16,5 | 7 |
| Eevee | 100,2 | Estado | 17 | 7,3 |
| Donphan | 112,2 | Estado | 18,5 | 8 |
| Lucario | 100 | Estado | 16 | 6,8 |
| Greninja | 84,2 | Estado | 14 | 6 |
| Mewtwo | 76,3 | Estado | 13 | 5,6 |
| Mew | 72,2 | Estado | 12,5 | 5,4 |
| Onix | 116,2 | Estado | 19,5 | 8,4 |
| Scyther | 88,2 | Estado | 14,5 | 6,3 |
| Gyarados | 68,2 | Estado | 11,5 | 4,8 |
| Tyranitar | 72,2 | Estado | 13 | 5,3 |
| Articuno | 56 | Estado | 10,5 | 4,3 |
| Zapdos | 76,3 | Estado | 13 | 5,6 |
| Moltres | 88,2 | Estado | 14,5 | 6,1 |
| Raikou | 72,2 | Estado | 12,5 | 5,4 |
| Entei | 92,2 | Estado | 15 | 6,5 |
| Suicune | 68,2 | Estado | 11,5 | 5 |
| Lugia | 48 | Estado | 8 | 3,5 |
| Ho-Oh | 52 | Estado | 8,5 | 3,9 |
| Celebi | 60 | Estado | 10,5 | 4,5 |
| Kyogre | 64 | Estado | 11,5 | 4,8 |
| Groudon | 76,5 | Estado | 13,5 | 5,9 |
| Rayquaza | 76,2 | Estado | 13 | 5,5 |
| Zangoose | 108,2 | Estado | 18 | 7,6 |
| Cubone | 112,2 | Estado | 19 | 8,4 |
| Dragonite | 68,2 | Estado | 11,5 | 4,8 |
| Sneasel | 88,2 | Estado | 14,5 | 6,3 |
| Garchomp | 104,2 | Estado | 17,5 | 7,5 |
| Absol | 108,2 | Estado | 18 | 7,6 |
| Alakazam | 72,2 | Estado | 12,5 | 5,4 |
| Milotic | 100,2 | Estado | 17 | 7,1 |
| Gardevoir | 108,2 | Estado | 18 | 7,6 |
| Flygon | 104,2 | Estado | 17,5 | 7,5 |
| Arceus | 64 | Estado | 11,5 | 4,8 |
| Mimikyu | 108,2 | Estado | 18 | 7,6 |
| Tinkaton | 68 | Estado | 12 | 4,9 |
| Scizor | 88,2 | Estado | 14,5 | 6,3 |
| Darkrai | 72,2 | Estado | 12,5 | 5,4 |
| Aggron | 112,2 | Estado | 18,5 | 8 |
| Ampharos | 72,2 | Estado | 12,5 | 5 |
| Haxorus | 100,2 | Estado | 17 | 7,1 |
| Skarmory | 108,2 | Estado | 18 | 7,6 |
| Steelix | 112,2 | Estado | 18,5 | 8 |
| Zygarde | 104,2 | Estado | 17,5 | 7,5 |
| Giratina | 100,2 | Estado | 17 | 7,1 |
| Weavile | 108,2 | Estado | 18 | 7,6 |
| Blaziken | 92,2 | Estado | 15 | 6,5 |
| Braixen | 112,2 | Estado | 18,5 | 8 |
| **Mediana de DPS** | 92,1 | — | 15 | 6,4 |

## Lucario

Tipos: **Fighting / Steel** · HP 152 · Atk 141 · Def 96 · SpA 147 · SpD 90 · Vel 110

| Rival | Básica: Garra Metal<br>Steel · Fís · Pot 52 · CD 0,5 s | Habilidad 1: Velocidad Extrema<br>Normal · Fís · Pot 55 · CD 6 s | Habilidad 2: Esfera Aura<br>Fighting · Esp · Pot 68 · CD 4,3 s | Definitiva: Combate Cercano<br>Fighting · Fís · Pot 138 · CD 11,5 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 78,3 | 6,7 | 10,5 | 8,6 |
| Charmander | 88,2 | 8 | 13,5 | 10,6 |
| Squirtle | 66,1 | 6 | 11,9 | 7,9 |
| Pikachu | 82,2 | 7,5 | 13 | 10,1 |
| Gengar | 78,3 | 5,7 | 8,6 | 7,3 |
| Voltorb | 72,2 | 6,5 | 11,4 | 8,9 |
| Eevee | 92,2 | 7,7 | 12,3 | 10,8 |
| Donphan | 48,1 | 4 | 12,3 | 5,2 |
| Greninja | 66,1 | 6 | 10,9 | 8,3 |
| Mewtwo | 58,1 | 5 | 8,4 | 6,3 |
| Mew | 56,1 | 4,7 | 8,4 | 6 |
| Onix | 32 | 2,7 | 12,8 | 3,9 |
| Scyther | 64,1 | 5,5 | 8,9 | 6,5 |
| Gyarados | 62,1 | 5,7 | 7,9 | 7,2 |
| Tyranitar | 52 | 3,8 | 9,1 | 6,1 |
| Articuno | 54,1 | 4,5 | 6,8 | 6 |
| Zapdos | 56,1 | 5,2 | 8,4 | 6,5 |
| Moltres | 56,1 | 5,2 | 8,9 | 6,4 |
| Raikou | 62,1 | 5,7 | 8,8 | 7,8 |
| Entei | 54,1 | 5 | 10 | 6,6 |
| Suicune | 46,1 | 4,2 | 8,8 | 5,8 |
| Lugia | 44,1 | 3,7 | 5,1 | 4,4 |
| Ho-Oh | 56,1 | 5,2 | 5,6 | 6,5 |
| Celebi | 50 | 4,2 | 7,2 | 5,2 |
| Kyogre | 62,1 | 5,7 | 8,4 | 7,7 |
| Groudon | 42,1 | 3,5 | 8,9 | 4,5 |
| Rayquaza | 60,1 | 5,2 | 8,9 | 6,5 |
| Zangoose | 78,3 | 6,7 | 12,8 | 9,6 |
| Cubone | 50,1 | 4,3 | 12,8 | 5,8 |
| Dragonite | 50,1 | 4,3 | 7,9 | 5,5 |
| Sneasel | 80,3 | 6,7 | 10,9 | 10 |
| Garchomp | 78,3 | 6,7 | 12,3 | 9,1 |
| Absol | 78,3 | 6,7 | 12,8 | 9,6 |
| Alakazam | 86,2 | 7,2 | 8,4 | 9,2 |
| Milotic | 74,2 | 6,7 | 12,3 | 9,1 |
| Gardevoir | 80,3 | 6,7 | 10,9 | 8,2 |
| Flygon | 78,3 | 6,7 | 12,3 | 9,1 |
| Arceus | 50 | 4,2 | 7,9 | 5,8 |
| Mimikyu | 80,3 | 5,7 | 9,8 | 7,3 |
| Tinkaton | 64,1 | 5,3 | 7,9 | 7,5 |
| Scizor | 48,1 | 4,2 | 9,8 | 6 |
| Darkrai | 56,1 | 4,7 | 9,1 | 6,6 |
| Aggron | 76,3 | 6 | 13,5 | 10 |
| Ampharos | 54,1 | 5 | 8,4 | 6,6 |
| Haxorus | 78,3 | 6,7 | 12,3 | 9,1 |
| Skarmory | 74,2 | 6,3 | 12,1 | 9,1 |
| Steelix | 74,2 | 6,3 | 12,8 | 9,6 |
| Zygarde | 78,3 | 6,7 | 12,3 | 9,1 |
| Giratina | 78,3 | 5,7 | 10,5 | 7,8 |
| Weavile | 80,3 | 6,7 | 13,5 | 10 |
| Blaziken | 60,1 | 5,5 | 10 | 7,3 |
| Braixen | 74,2 | 6,7 | 12,3 | 9,1 |
| **Mediana de DPS** | 64,1 | 5,7 | 10 | 7,4 |

## Greninja

Tipos: **Water / Dark** · HP 153 · Atk 115 · Def 92 · SpA 123 · SpD 96 · Vel 142

| Rival | Básica: Shuriken de Agua<br>Water · Esp · Pot 42 · CD 0,65 s | Habilidad 1: Tajo Umbrío<br>Dark · Fís · Pot 65 · CD 1,4 s | Habilidad 2: Sombra Vil<br>Dark · Fís · Pot 50 · CD 7 s | Definitiva: Pulso Umbrío<br>Dark · Esp · Pot 85 · CD 10 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 35,4 | 28,7 | 4,4 | 5,1 |
| Charmander | 47,8 | 34,3 | 5,3 | 6,1 |
| Squirtle | 38,5 | 25 | 3,9 | 5,3 |
| Pikachu | 44,7 | 32,2 | 5 | 5,9 |
| Gengar | 37 | 30,1 | 4,6 | 5 |
| Voltorb | 38,5 | 27,9 | 4,3 | 5,1 |
| Eevee | 40,1 | 32,9 | 5,1 | 5,3 |
| Donphan | 44,7 | 17,2 | 2,6 | 5,6 |
| Lucario | 38,5 | 22,9 | 3,4 | 4,8 |
| Mewtwo | 32,4 | 21,5 | 3,6 | 4,2 |
| Mew | 29,4 | 20,7 | 3,4 | 4 |
| Onix | 46,2 | 11,4 | 1,7 | 5,6 |
| Scyther | 35,4 | 22,9 | 3,6 | 4,6 |
| Gyarados | 26,2 | 24,3 | 3,7 | 3,8 |
| Tyranitar | 27,8 | 16,5 | 2,6 | 3,6 |
| Articuno | 23,1 | 19,3 | 3,1 | 3,1 |
| Zapdos | 32,4 | 22,2 | 3,6 | 4 |
| Moltres | 35,4 | 22,2 | 3,4 | 4,3 |
| Raikou | 29,4 | 24,3 | 3,7 | 3,9 |
| Entei | 37 | 20,7 | 3,4 | 4,6 |
| Suicune | 27,8 | 17,9 | 2,7 | 3,9 |
| Lugia | 20 | 16,5 | 2,3 | 2,7 |
| Ho-Oh | 20 | 22,2 | 3,6 | 2,7 |
| Celebi | 24,6 | 18,6 | 2,7 | 3,5 |
| Kyogre | 26,2 | 24,3 | 3,7 | 3,8 |
| Groudon | 33,9 | 15 | 2,1 | 4 |
| Rayquaza | 30,8 | 22,2 | 3,6 | 4,3 |
| Zangoose | 43,1 | 28,7 | 4,4 | 5,6 |
| Cubone | 46,2 | 18,6 | 3 | 5,7 |
| Dragonite | 26,2 | 18,6 | 3 | 3,8 |
| Sneasel | 35,4 | 27,2 | 4,1 | 4,3 |
| Garchomp | 41,6 | 28,7 | 4,4 | 5,6 |
| Absol | 43,1 | 27,2 | 4,1 | 5,3 |
| Alakazam | 29,4 | 32,2 | 4,9 | 4 |
| Milotic | 40,1 | 28,7 | 4,4 | 5,6 |
| Gardevoir | 43,1 | 27,9 | 4,3 | 5,5 |
| Flygon | 41,6 | 28,7 | 4,4 | 5,6 |
| Arceus | 26,2 | 17,9 | 2,7 | 3,5 |
| Mimikyu | 43,1 | 27,9 | 4,3 | 5,5 |
| Tinkaton | 27,8 | 22,2 | 3,4 | 3,4 |
| Scizor | 35,4 | 19,3 | 3,1 | 4,6 |
| Darkrai | 29,4 | 18,6 | 3 | 3,7 |
| Aggron | 44,7 | 28,7 | 4,4 | 5,6 |
| Ampharos | 27,8 | 20,7 | 3,4 | 3,8 |
| Haxorus | 40,1 | 28,7 | 4,4 | 5,6 |
| Skarmory | 43,1 | 28,7 | 4,4 | 5,6 |
| Steelix | 44,7 | 28,7 | 4,4 | 5,6 |
| Zygarde | 41,6 | 28,7 | 4,4 | 5,6 |
| Giratina | 40,1 | 30,1 | 4,6 | 5,8 |
| Weavile | 43,1 | 27,2 | 4,1 | 5,3 |
| Blaziken | 37 | 21,5 | 3,3 | 4,3 |
| Braixen | 44,7 | 28,7 | 4,4 | 5,6 |
| **Mediana de DPS** | 37 | 24,3 | 3,7 | 4,7 |

## Articuno

Tipos: **Ice / Flying** · HP 165 · Atk 105 · Def 120 · SpA 115 · SpD 145 · Vel 105

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 55 · CD 0,55 s | Habilidad 1: Rayo Hielo<br>Ice · Esp · Pot 82 · CD 7 s | Habilidad 2: Viento Gélido<br>Ice · Esp · Pot 55 · CD 8 s | Definitiva: Ventisca<br>Ice · Esp · Pot 100 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 58,3 | 6,9 | 3,9 | 3,8 |
| Charmander | 67,3 | 7,4 | 4,4 | 4,2 |
| Squirtle | 49,2 | 6,6 | 3,9 | 3,7 |
| Pikachu | 60,1 | 7,6 | 4,5 | 4,3 |
| Gengar | 56,4 | 6,2 | 3,6 | 3,5 |
| Voltorb | 51 | 6,7 | 3,9 | 3,7 |
| Eevee | 65,5 | 6,9 | 4 | 3,9 |
| Donphan | 32,8 | 7,6 | 4,4 | 4,4 |
| Lucario | 45,5 | 6,2 | 3,5 | 3,5 |
| Greninja | 49,2 | 5,7 | 3,3 | 3,2 |
| Mewtwo | 43,7 | 5,3 | 3,1 | 3,1 |
| Mew | 41,9 | 5,1 | 3,1 | 2,9 |
| Onix | 21,8 | 7,6 | 4,4 | 4,4 |
| Scyther | 47,3 | 6 | 3,5 | 3,5 |
| Gyarados | 47,3 | 4,7 | 2,9 | 2,7 |
| Tyranitar | 32,8 | 4,9 | 3 | 2,8 |
| Zapdos | 41,8 | 5,4 | 3,3 | 3,2 |
| Moltres | 43,7 | 5,3 | 3,1 | 3,1 |
| Raikou | 43,7 | 5,1 | 3,1 | 2,9 |
| Entei | 43,7 | 5,4 | 3,1 | 3,1 |
| Suicune | 38,3 | 4,9 | 2,9 | 2,7 |
| Lugia | 29,1 | 3,6 | 1,9 | 2 |
| Ho-Oh | 45,5 | 3,4 | 1,9 | 1,9 |
| Celebi | 34,8 | 4,6 | 2,9 | 2,6 |
| Kyogre | 47,3 | 4,6 | 2,8 | 2,5 |
| Groudon | 27,3 | 5,4 | 3,3 | 3,2 |
| Rayquaza | 45,5 | 5,9 | 3,5 | 3,5 |
| Zangoose | 56,4 | 7,3 | 4,3 | 4,2 |
| Cubone | 38,3 | 7,7 | 4,5 | 4,5 |
| Dragonite | 38,3 | 5,3 | 3,3 | 3,1 |
| Sneasel | 56,4 | 5,4 | 3,1 | 3,1 |
| Garchomp | 56,4 | 8 | 4,6 | 4,6 |
| Absol | 56,4 | 7,3 | 4,3 | 4,2 |
| Alakazam | 60,1 | 5,1 | 3,1 | 2,9 |
| Milotic | 56,4 | 6,9 | 4 | 3,9 |
| Gardevoir | 56,4 | 7,3 | 4,3 | 4,2 |
| Flygon | 56,4 | 8 | 4,6 | 4,6 |
| Arceus | 34,7 | 4,4 | 2,8 | 2,5 |
| Mimikyu | 56,4 | 7,3 | 4,3 | 4,2 |
| Tinkaton | 43,7 | 4,4 | 2,6 | 2,5 |
| Scizor | 38,3 | 5,4 | 3,1 | 3,1 |
| Darkrai | 41,9 | 5,1 | 3,1 | 2,9 |
| Aggron | 49,2 | 6,9 | 4 | 3,9 |
| Ampharos | 40,1 | 4,9 | 3 | 2,8 |
| Haxorus | 56,4 | 7,6 | 4,4 | 4,4 |
| Skarmory | 52,8 | 7,1 | 4,1 | 4,1 |
| Steelix | 52,8 | 7,1 | 4,1 | 4,1 |
| Zygarde | 56,4 | 8 | 4,6 | 4,6 |
| Giratina | 56,4 | 7,6 | 4,4 | 4,4 |
| Weavile | 56,4 | 6,9 | 4 | 3,9 |
| Blaziken | 47,3 | 5,4 | 3,1 | 3,1 |
| Braixen | 56,4 | 6,9 | 4 | 3,9 |
| **Mediana de DPS** | 47,3 | 6,1 | 3,5 | 3,5 |

## Zapdos

Tipos: **Electric / Flying** · HP 165 · Atk 110 · Def 105 · SpA 145 · SpD 110 · Vel 120

| Rival | Básica: Pico Taladro<br>Flying · Fís · Pot 60 · CD 0,6 s | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 20 · CD 4 s | Habilidad 2: Descarga<br>Electric · Esp · Pot 75 · CD 8 s | Definitiva: Trueno<br>Electric · Esp · Pot 145 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 61,7 | 3,3 | 6,1 | 10,6 |
| Charmander | 70,1 | 4,3 | 8 | 13,6 |
| Squirtle | 51,7 | 3,8 | 7,1 | 12,6 |
| Pikachu | 61,8 | 3,8 | 7,1 | 12,5 |
| Gengar | 60,1 | 3,3 | 6,3 | 10,6 |
| Voltorb | 55,1 | 3,3 | 6,3 | 10,7 |
| Eevee | 66,9 | 3,8 | 6,9 | 11,8 |
| Donphan | 35,1 | 3 | 6,1 | 10,7 |
| Lucario | 48,4 | 3,5 | 6,5 | 11,1 |
| Greninja | 51,7 | 3,3 | 6,4 | 10,9 |
| Mewtwo | 43,4 | 3 | 5,4 | 9,1 |
| Mew | 41,7 | 3 | 5 | 8,7 |
| Onix | 21,7 | 3 | 6,1 | 10,7 |
| Scyther | 50,1 | 3 | 6,1 | 10,5 |
| Gyarados | 50,1 | 3 | 5,1 | 9,2 |
| Tyranitar | 35,1 | 2,8 | 4,8 | 8,5 |
| Articuno | 41,7 | 2,3 | 4,3 | 7,3 |
| Moltres | 45,1 | 3 | 5,9 | 10,1 |
| Raikou | 46,7 | 2,8 | 4,8 | 8,2 |
| Entei | 43,4 | 3 | 5,9 | 10 |
| Suicune | 38,4 | 3 | 5,3 | 9 |
| Lugia | 31,8 | 2 | 3,5 | 6 |
| Ho-Oh | 45,1 | 2 | 3,8 | 6,3 |
| Celebi | 40,1 | 2,3 | 4,3 | 7,2 |
| Kyogre | 50,1 | 2,8 | 4,9 | 8,7 |
| Groudon | 30,1 | 2,5 | 4,5 | 7,7 |
| Rayquaza | 45,1 | 2,8 | 5,5 | 9,6 |
| Zangoose | 60,1 | 3,8 | 7,3 | 12,6 |
| Cubone | 40,1 | 3,3 | 6,4 | 10,9 |
| Dragonite | 40,1 | 2,5 | 4,6 | 8,3 |
| Sneasel | 60,1 | 3 | 5,9 | 10 |
| Garchomp | 60,1 | 3 | 5,8 | 10,1 |
| Absol | 60,1 | 3,8 | 7,3 | 12,6 |
| Alakazam | 63,4 | 3 | 5 | 8,7 |
| Milotic | 60,1 | 3,8 | 7,5 | 13,1 |
| Gardevoir | 60,1 | 3,8 | 7,3 | 12,6 |
| Flygon | 60,1 | 3 | 5,8 | 10,1 |
| Arceus | 38,4 | 2,5 | 4,5 | 7,8 |
| Mimikyu | 60,1 | 3,8 | 7,3 | 12,6 |
| Tinkaton | 45,1 | 2,8 | 4,8 | 8,1 |
| Scizor | 40 | 3 | 5,9 | 10 |
| Darkrai | 41,7 | 3 | 5 | 8,7 |
| Aggron | 53,4 | 3,8 | 7,3 | 12,6 |
| Ampharos | 40,1 | 2,5 | 4,5 | 8 |
| Haxorus | 60,1 | 3,5 | 6,9 | 11,9 |
| Skarmory | 56,7 | 3,8 | 7,5 | 13,1 |
| Steelix | 56,7 | 3 | 6,1 | 10,7 |
| Zygarde | 60,1 | 3 | 5,8 | 10,1 |
| Giratina | 60,1 | 3,5 | 6,9 | 11,9 |
| Weavile | 60,1 | 3,8 | 7,3 | 12,6 |
| Blaziken | 50,1 | 3 | 5,9 | 10 |
| Braixen | 60,1 | 3,8 | 7,3 | 12,6 |
| **Mediana de DPS** | 50,1 | 3 | 5,9 | 10,1 |

## Moltres

Tipos: **Fire / Flying** · HP 165 · Atk 120 · Def 106 · SpA 137 · SpD 105 · Vel 110

| Rival | Básica: Ataque Aéreo<br>Flying · Fís · Pot 55 · CD 0,55 s | Habilidad 1: Tajo Aéreo<br>Flying · Esp · Pot 65 · CD 3,5 s | Habilidad 2: Onda Ígnea<br>Fire · Esp · Pot 55 · CD 8 s | Definitiva: Ataque Celeste<br>Flying · Fís · Pot 105 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 67,3 | 12,9 | 4,6 | 4,7 |
| Charmander | 76,5 | 14,6 | 5,1 | 5,3 |
| Squirtle | 56,4 | 13,2 | 4,5 | 3,9 |
| Pikachu | 67,4 | 13,7 | 5,4 | 4,8 |
| Gengar | 65,5 | 11,5 | 4,3 | 4,5 |
| Voltorb | 60,1 | 11,7 | 4,6 | 4,1 |
| Eevee | 73 | 13,2 | 4,8 | 5,1 |
| Donphan | 38,3 | 13,7 | 5 | 2,5 |
| Lucario | 52,8 | 12 | 4,6 | 3,7 |
| Greninja | 56,4 | 11,2 | 4 | 3,9 |
| Mewtwo | 47,3 | 10 | 3,8 | 3,3 |
| Mew | 45,5 | 9,7 | 3,5 | 3,2 |
| Onix | 23,6 | 12,9 | 4,8 | 1,7 |
| Scyther | 54,6 | 11,2 | 4,3 | 3,7 |
| Gyarados | 54,6 | 9,2 | 3,1 | 3,7 |
| Tyranitar | 38,3 | 8,6 | 3,1 | 2,6 |
| Articuno | 45,5 | 7,7 | 3 | 3,1 |
| Zapdos | 45,5 | 9,4 | 3,8 | 3,2 |
| Raikou | 51 | 9,2 | 3,5 | 3,6 |
| Entei | 47,3 | 10,9 | 3,9 | 3,3 |
| Suicune | 41,9 | 9,7 | 3,3 | 2,9 |
| Lugia | 34,7 | 6,6 | 2,4 | 2,4 |
| Ho-Oh | 49,2 | 6,9 | 2,4 | 3,4 |
| Celebi | 43,7 | 8,6 | 3,3 | 2,9 |
| Kyogre | 54,6 | 9,2 | 3,1 | 3,7 |
| Groudon | 32,8 | 10 | 3,8 | 2,3 |
| Rayquaza | 49,2 | 10,6 | 3,6 | 3,4 |
| Zangoose | 65,5 | 13,7 | 5 | 4,5 |
| Cubone | 43,7 | 14,3 | 5,3 | 2,9 |
| Dragonite | 43,7 | 9,2 | 3,1 | 2,9 |
| Sneasel | 65,5 | 10,9 | 4,3 | 4,5 |
| Garchomp | 65,5 | 13,7 | 4,8 | 4,5 |
| Absol | 65,5 | 13,7 | 5 | 4,5 |
| Alakazam | 69,2 | 9,7 | 3,5 | 4,8 |
| Milotic | 65,5 | 13,7 | 4,8 | 4,5 |
| Gardevoir | 65,5 | 13,7 | 5 | 4,5 |
| Flygon | 65,5 | 13,7 | 4,8 | 4,5 |
| Arceus | 41,9 | 8,6 | 3,1 | 2,8 |
| Mimikyu | 65,5 | 13,7 | 5 | 4,5 |
| Tinkaton | 49,2 | 8,3 | 3,4 | 3,5 |
| Scizor | 43,6 | 10,6 | 4,5 | 3 |
| Darkrai | 45,5 | 9,7 | 3,5 | 3,2 |
| Aggron | 58,3 | 12,3 | 4,9 | 4,1 |
| Ampharos | 43,7 | 8,6 | 3,4 | 3,1 |
| Haxorus | 65,5 | 13,7 | 4,8 | 4,5 |
| Skarmory | 61,9 | 12,9 | 5,3 | 4,3 |
| Steelix | 61,9 | 12,9 | 5,3 | 4,3 |
| Zygarde | 65,5 | 13,7 | 4,8 | 4,5 |
| Giratina | 65,5 | 13,7 | 4,8 | 4,5 |
| Weavile | 65,5 | 13,7 | 5,3 | 4,5 |
| Blaziken | 54,6 | 11,2 | 3,9 | 3,7 |
| Braixen | 65,5 | 13,7 | 4,8 | 4,5 |
| **Mediana de DPS** | 54,6 | 11,3 | 4,4 | 3,7 |

## Dragonite

Tipos: **Dragon / Flying** · HP 175 · Atk 152 · Def 125 · SpA 110 · SpD 120 · Vel 93

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 48 · CD 0,7 s | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 65 · CD 5,5 s | Habilidad 2: Pulso Dragón<br>Dragon · Esp · Pot 60 · CD 7 s | Definitiva: Enfado<br>Dragon · Fís · Pot 115 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 55,9 | 10 | 4,6 | 10,5 |
| Charmander | 67,3 | 11,5 | 5,4 | 12,4 |
| Squirtle | 48,6 | 8,6 | 4,9 | 9 |
| Pikachu | 63 | 10,2 | 5,4 | 11,5 |
| Gengar | 55,9 | 9,7 | 4,3 | 10,5 |
| Voltorb | 54,4 | 8,9 | 4,7 | 10,1 |
| Eevee | 64,4 | 11,1 | 4,9 | 11,9 |
| Donphan | 32,9 | 5,6 | 5,1 | 5,9 |
| Lucario | 44,3 | 8 | 4,3 | 8,2 |
| Greninja | 48,6 | 8,6 | 4,3 | 9 |
| Mewtwo | 41,5 | 6,9 | 3,7 | 7,6 |
| Mew | 38,6 | 6,7 | 3,6 | 7,2 |
| Onix | 22,9 | 3,8 | 5,1 | 4,2 |
| Scyther | 45,8 | 8,2 | 4,1 | 8,3 |
| Gyarados | 47,2 | 8,2 | 3,6 | 8,7 |
| Tyranitar | 35,7 | 5,6 | 3,6 | 6,5 |
| Articuno | 37,2 | 6,6 | 3 | 7,1 |
| Zapdos | 42,9 | 6,9 | 3,7 | 8 |
| Moltres | 42,9 | 7,3 | 3,9 | 7,9 |
| Raikou | 47,2 | 7,7 | 3,6 | 8,7 |
| Entei | 41,5 | 6,9 | 4,1 | 7,6 |
| Suicune | 35,8 | 6,2 | 3,6 | 6,6 |
| Lugia | 31,5 | 5,1 | 2,3 | 5,7 |
| Ho-Oh | 42,9 | 7,3 | 2,4 | 8 |
| Celebi | 35,7 | 6,2 | 3,3 | 6,5 |
| Kyogre | 47,2 | 8,2 | 3,6 | 8,7 |
| Groudon | 30,1 | 4,9 | 3,7 | 5,3 |
| Rayquaza | 44,3 | 7,3 | 4 | 8,3 |
| Zangoose | 55,9 | 9,7 | 5,1 | 10,5 |
| Cubone | 35,8 | 6,2 | 5,3 | 6,7 |
| Sneasel | 55,9 | 9,7 | 4,1 | 10,5 |
| Garchomp | 57,4 | 9,7 | 5,3 | 10,9 |
| Absol | 55,9 | 9,7 | 5,1 | 10,5 |
| Alakazam | 60,1 | 10,2 | 3,6 | 11,1 |
| Milotic | 55,9 | 9,7 | 5,1 | 10,5 |
| Gardevoir | 47,3 | 9,7 | 4,3 | 8,8 |
| Flygon | 57,4 | 9,7 | 5,3 | 10,9 |
| Arceus | 35,7 | 6 | 3,3 | 6,5 |
| Mimikyu | 47,3 | 9,7 | 4,3 | 8,8 |
| Tinkaton | 37,2 | 7,5 | 2,7 | 6,9 |
| Scizor | 34,3 | 6,4 | 3,9 | 6,7 |
| Darkrai | 38,6 | 6,7 | 3,6 | 7,2 |
| Aggron | 53 | 8,6 | 4,9 | 9,9 |
| Ampharos | 41,5 | 6,6 | 3,6 | 7,6 |
| Haxorus | 57,4 | 9,7 | 5,3 | 10,9 |
| Skarmory | 53 | 9,1 | 4,9 | 9,9 |
| Steelix | 53 | 9,1 | 4,9 | 9,9 |
| Zygarde | 57,4 | 9,7 | 5,3 | 10,9 |
| Giratina | 57,4 | 9,7 | 5,3 | 10,9 |
| Weavile | 55,9 | 9,7 | 5,1 | 10,5 |
| Blaziken | 45,8 | 8,2 | 4,1 | 8,3 |
| Braixen | 55,9 | 9,7 | 5,1 | 10,5 |
| **Mediana de DPS** | 47,2 | 8,2 | 4,3 | 8,7 |

## Ampharos

Tipos: **Electric** · HP 165 · Atk 90 · Def 110 · SpA 130 · SpD 120 · Vel 70

| Rival | Básica: Impactrueno<br>Electric · Esp · Pot 45 · CD 0,85 s | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 0 · CD 7 s | Habilidad 2: Pantalla de Luz<br>Psychic · Esp · Pot 0 · CD 12 s | Definitiva: Electrocañón<br>Electric · Esp · Pot 135 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 30,6 | Estado | Estado | 8,8 |
| Charmander | 40 | Estado | Estado | 11,4 |
| Squirtle | 36,5 | Estado | Estado | 10,5 |
| Pikachu | 36,5 | Estado | Estado | 10,5 |
| Gengar | 31,8 | Estado | Estado | 8,8 |
| Voltorb | 31,8 | Estado | Estado | 9 |
| Eevee | 35,3 | Estado | Estado | 9,9 |
| Donphan | 31,8 | Estado | Estado | 8,8 |
| Lucario | 33 | Estado | Estado | 9,4 |
| Greninja | 31,8 | Estado | Estado | 9 |
| Mewtwo | 28,3 | Estado | Estado | 7,7 |
| Mew | 27,1 | Estado | Estado | 7,3 |
| Onix | 31,8 | Estado | Estado | 8,8 |
| Scyther | 30,6 | Estado | Estado | 8,8 |
| Gyarados | 28,3 | Estado | Estado | 7,8 |
| Tyranitar | 25,9 | Estado | Estado | 7,1 |
| Articuno | 20 | Estado | Estado | 6 |
| Zapdos | 27,1 | Estado | Estado | 7,6 |
| Moltres | 30,6 | Estado | Estado | 8,3 |
| Raikou | 24,8 | Estado | Estado | 6,9 |
| Entei | 29,5 | Estado | Estado | 8,5 |
| Suicune | 28,3 | Estado | Estado | 7,7 |
| Lugia | 16,5 | Estado | Estado | 5,1 |
| Ho-Oh | 17,6 | Estado | Estado | 5,3 |
| Celebi | 21,2 | Estado | Estado | 6 |
| Kyogre | 27,1 | Estado | Estado | 7,3 |
| Groudon | 23,6 | Estado | Estado | 6,5 |
| Rayquaza | 28,2 | Estado | Estado | 7,9 |
| Zangoose | 37,7 | Estado | Estado | 10,5 |
| Cubone | 32,9 | Estado | Estado | 9,1 |
| Dragonite | 24,8 | Estado | Estado | 7 |
| Sneasel | 29,5 | Estado | Estado | 8,5 |
| Garchomp | 29,5 | Estado | Estado | 8,4 |
| Absol | 37,7 | Estado | Estado | 10,5 |
| Alakazam | 27,1 | Estado | Estado | 7,3 |
| Milotic | 38,9 | Estado | Estado | 10,9 |
| Gardevoir | 37,7 | Estado | Estado | 10,5 |
| Flygon | 29,5 | Estado | Estado | 8,4 |
| Arceus | 22,5 | Estado | Estado | 6,5 |
| Mimikyu | 37,7 | Estado | Estado | 10,5 |
| Tinkaton | 24,8 | Estado | Estado | 6,7 |
| Scizor | 29,5 | Estado | Estado | 8,5 |
| Darkrai | 27,1 | Estado | Estado | 7,3 |
| Aggron | 37,7 | Estado | Estado | 10,5 |
| Haxorus | 35,3 | Estado | Estado | 9,9 |
| Skarmory | 38,9 | Estado | Estado | 10,9 |
| Steelix | 31,8 | Estado | Estado | 8,8 |
| Zygarde | 29,5 | Estado | Estado | 8,4 |
| Giratina | 35,3 | Estado | Estado | 9,9 |
| Weavile | 37,7 | Estado | Estado | 10,5 |
| Blaziken | 29,5 | Estado | Estado | 8,5 |
| Braixen | 37,7 | Estado | Estado | 10,5 |
| **Mediana de DPS** | 30 | — | — | 8,5 |

## Scizor

Tipos: **Bug / Steel** · HP 145 · Atk 150 · Def 120 · SpA 75 · SpD 100 · Vel 85

| Rival | Básica: Puño Bala<br>Steel · Fís · Pot 50 · CD 0,6 s | Habilidad 1: Ida y Vuelta<br>Bug · Fís · Pot 62 · CD 6,5 s | Habilidad 2: Respiro<br>Flying · Estado · Pot — · CD 13 s | Definitiva: Tijera X<br>Bug · Fís · Pot 140 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 66,9 | 7,7 | Estado | 7,5 |
| Charmander | 75,1 | 8,6 | Estado | 8,4 |
| Squirtle | 55,1 | 6,8 | Estado | 6,5 |
| Pikachu | 70,1 | 8,5 | Estado | 8,4 |
| Gengar | 66,9 | 7,1 | Estado | 6,7 |
| Voltorb | 61,8 | 7,6 | Estado | 7,3 |
| Eevee | 78,5 | 8,8 | Estado | 8,6 |
| Donphan | 40,1 | 4,5 | Estado | 4,3 |
| Lucario | 53,4 | 5,7 | Estado | 5,6 |
| Greninja | 55,1 | 7,1 | Estado | 6,8 |
| Mewtwo | 50,1 | 5,9 | Estado | 5,7 |
| Mew | 46,7 | 5,5 | Estado | 5,4 |
| Onix | 26,7 | 3,2 | Estado | 3,1 |
| Scyther | 55,1 | 5,7 | Estado | 5,7 |
| Gyarados | 53,4 | 6 | Estado | 5,9 |
| Tyranitar | 43,4 | 4,9 | Estado | 4,9 |
| Articuno | 46,7 | 4,9 | Estado | 4,8 |
| Zapdos | 48,4 | 5,5 | Estado | 5,5 |
| Moltres | 48,4 | 5,2 | Estado | 5,1 |
| Raikou | 53,4 | 6,6 | Estado | 6,3 |
| Entei | 46,7 | 5,4 | Estado | 5,1 |
| Suicune | 38,4 | 4,9 | Estado | 4,7 |
| Lugia | 38,4 | 4 | Estado | 3,9 |
| Ho-Oh | 48,4 | 5,2 | Estado | 5,2 |
| Celebi | 41,7 | 5,2 | Estado | 5,1 |
| Kyogre | 53,4 | 6,5 | Estado | 6,3 |
| Groudon | 35,1 | 3,9 | Estado | 3,7 |
| Rayquaza | 51,7 | 5,5 | Estado | 5,5 |
| Zangoose | 66,9 | 7,9 | Estado | 7,5 |
| Cubone | 43,4 | 4,9 | Estado | 4,8 |
| Dragonite | 43,4 | 4,6 | Estado | 4,5 |
| Sneasel | 70,2 | 8,2 | Estado | 7,9 |
| Garchomp | 66,9 | 7,9 | Estado | 7,5 |
| Absol | 66,9 | 8,2 | Estado | 7,9 |
| Alakazam | 73,5 | 8,5 | Estado | 8,4 |
| Milotic | 63,5 | 7,9 | Estado | 7,5 |
| Gardevoir | 70,2 | 7,7 | Estado | 7,5 |
| Flygon | 66,9 | 7,9 | Estado | 7,5 |
| Arceus | 41,7 | 4,8 | Estado | 4,7 |
| Mimikyu | 70,2 | 7,1 | Estado | 6,7 |
| Tinkaton | 55,1 | 5,7 | Estado | 5,5 |
| Darkrai | 46,7 | 5,5 | Estado | 5,4 |
| Aggron | 65,2 | 7,4 | Estado | 7,1 |
| Ampharos | 46,7 | 5,7 | Estado | 5,5 |
| Haxorus | 66,9 | 7,9 | Estado | 7,5 |
| Skarmory | 63,5 | 7,1 | Estado | 6,7 |
| Steelix | 63,5 | 7,4 | Estado | 7,1 |
| Zygarde | 66,9 | 7,9 | Estado | 7,5 |
| Giratina | 66,9 | 7,4 | Estado | 7,1 |
| Weavile | 70,2 | 8,2 | Estado | 7,9 |
| Blaziken | 51,7 | 5,4 | Estado | 5,4 |
| Braixen | 63,5 | 7,4 | Estado | 7,1 |
| **Mediana de DPS** | 55,1 | 6,6 | — | 6,3 |

## Sneasel

Tipos: **Dark / Ice** · HP 140 · Atk 125 · Def 80 · SpA 60 · SpD 100 · Vel 145

| Rival | Básica: Garra Umbría<br>Dark · Fís · Pot 48 · CD 0,46 s | Habilidad 1: Canto Helado<br>Ice · Fís · Pot 55 · CD 4,2 s | Habilidad 2: Golpe Bajo<br>Dark · Fís · Pot 75 · CD 6,5 s | Definitiva: Tajo Gélido<br>Ice · Fís · Pot 130 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 71,8 | 9,1 | 7,9 | 6,6 |
| Charmander | 82,7 | 9,8 | 9,1 | 6,9 |
| Squirtle | 61 | 7,2 | 6,8 | 5,1 |
| Pikachu | 78,4 | 10 | 8,6 | 6,9 |
| Gengar | 74 | 8,8 | 8,2 | 6,3 |
| Voltorb | 69,7 | 8,6 | 7,7 | 6,2 |
| Eevee | 80,5 | 10,3 | 8,8 | 7,2 |
| Donphan | 39,2 | 5,5 | 4,5 | 3,8 |
| Lucario | 54,4 | 6,9 | 6 | 4,9 |
| Greninja | 56,6 | 7,2 | 6,3 | 5,1 |
| Mewtwo | 56,5 | 6,4 | 5,9 | 4,6 |
| Mew | 52,3 | 6,2 | 5,5 | 4,4 |
| Onix | 28,3 | 3,6 | 3,4 | 2,6 |
| Scyther | 56,6 | 7,4 | 6,2 | 5,2 |
| Gyarados | 58,8 | 7,2 | 6,5 | 5,2 |
| Tyranitar | 41,4 | 5,7 | 4,5 | 3,9 |
| Articuno | 50,1 | 5,7 | 5,2 | 4,1 |
| Zapdos | 54,4 | 6,9 | 5,9 | 5 |
| Moltres | 54,3 | 6,4 | 5,9 | 4,7 |
| Raikou | 58,8 | 7,4 | 6,6 | 5,3 |
| Entei | 54,3 | 6 | 5,7 | 4,3 |
| Suicune | 45,7 | 5,2 | 4,9 | 3,7 |
| Lugia | 37 | 5,2 | 4,3 | 3,5 |
| Ho-Oh | 54,4 | 6,4 | 5,9 | 4,7 |
| Celebi | 47,9 | 6 | 4,9 | 4 |
| Kyogre | 58,8 | 6,9 | 6,5 | 4,9 |
| Groudon | 34,8 | 4,3 | 3,9 | 3,3 |
| Rayquaza | 54,4 | 7,2 | 5,9 | 5,2 |
| Zangoose | 71,8 | 8,8 | 7,9 | 6,3 |
| Cubone | 47,9 | 6,2 | 5,1 | 4,1 |
| Dragonite | 47,9 | 6,4 | 5,1 | 4,4 |
| Garchomp | 71,8 | 9,5 | 7,9 | 6,9 |
| Absol | 67,5 | 8,8 | 7,4 | 6,3 |
| Alakazam | 78,4 | 9,3 | 8,6 | 6,7 |
| Milotic | 71,8 | 8,3 | 7,9 | 5,9 |
| Gardevoir | 69,7 | 8,8 | 7,7 | 6,3 |
| Flygon | 71,8 | 9,5 | 7,9 | 6,9 |
| Arceus | 45,7 | 5,7 | 4,8 | 3,9 |
| Mimikyu | 69,7 | 8,8 | 7,7 | 6,3 |
| Tinkaton | 54,4 | 6,9 | 6 | 4,9 |
| Scizor | 50,1 | 5,5 | 5,2 | 3,9 |
| Darkrai | 45,7 | 6,2 | 5,1 | 4,4 |
| Aggron | 71,8 | 8,3 | 7,9 | 5,9 |
| Ampharos | 54,3 | 6,4 | 5,7 | 4,6 |
| Haxorus | 71,8 | 9,1 | 7,9 | 6,6 |
| Skarmory | 71,8 | 8,6 | 7,9 | 6,2 |
| Steelix | 71,8 | 8,6 | 7,9 | 6,2 |
| Zygarde | 71,8 | 9,5 | 7,9 | 6,9 |
| Giratina | 74 | 9,1 | 8,2 | 6,6 |
| Weavile | 67,5 | 8,3 | 7,4 | 5,9 |
| Blaziken | 52,3 | 6,7 | 5,9 | 4,7 |
| Braixen | 71,8 | 8,3 | 7,9 | 5,9 |
| **Mediana de DPS** | 57,7 | 7,2 | 6,4 | 5,2 |

## Mewtwo

Tipos: **Psychic** · HP 181 · Atk 130 · Def 110 · SpA 174 · SpD 110 · Vel 150

| Rival | Básica: Telequinesis<br>Psychic · Esp · Pot 40 · CD 0,6 s | Habilidad 1: Barrera Psíquica<br>Psychic · Estado · Pot — · CD 9 s | Habilidad 2: Psíquico<br>Psychic · Esp · Pot 80 · CD 7 s | Definitiva: Psicoataque<br>Psychic · Esp · Pot 100 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 58,4 | Estado | 10 | 11 |
| Charmander | 66,9 | Estado | 11,5 | 12,7 |
| Squirtle | 60,1 | Estado | 10,2 | 11,3 |
| Pikachu | 65,2 | Estado | 11,2 | 12,3 |
| Gengar | 55,1 | Estado | 9,6 | 10,2 |
| Voltorb | 56,7 | Estado | 9,7 | 10,8 |
| Eevee | 60,1 | Estado | 10,2 | 11,1 |
| Donphan | 63,4 | Estado | 10,7 | 11,6 |
| Lucario | 55,1 | Estado | 9,4 | 10,4 |
| Greninja | 43,4 | Estado | 7,6 | 8,1 |
| Mew | 40,1 | Estado | 7 | 7,6 |
| Onix | 63,4 | Estado | 10,7 | 11,6 |
| Scyther | 50,1 | Estado | 8,6 | 9,4 |
| Gyarados | 41,7 | Estado | 7,3 | 7,9 |
| Tyranitar | 35,1 | Estado | 6,1 | 6,6 |
| Articuno | 36,7 | Estado | 6 | 6,4 |
| Zapdos | 45,1 | Estado | 7,7 | 8,5 |
| Moltres | 48,4 | Estado | 8,2 | 8,9 |
| Raikou | 43,4 | Estado | 7,4 | 8,1 |
| Entei | 50,1 | Estado | 8,6 | 9,4 |
| Suicune | 43,4 | Estado | 7,4 | 8,1 |
| Lugia | 26,7 | Estado | 4,7 | 5,1 |
| Ho-Oh | 30,1 | Estado | 5,3 | 5,8 |
| Celebi | 36,7 | Estado | 6,2 | 6,8 |
| Kyogre | 41,7 | Estado | 7,1 | 7,9 |
| Groudon | 45,1 | Estado | 7,7 | 8,5 |
| Rayquaza | 48,4 | Estado | 8,2 | 8,9 |
| Zangoose | 63,4 | Estado | 10,7 | 11,6 |
| Cubone | 63,5 | Estado | 11 | 12 |
| Dragonite | 41,7 | Estado | 7,3 | 7,9 |
| Sneasel | 41,7 | Estado | 7,3 | 7,9 |
| Garchomp | 63,4 | Estado | 10,7 | 11,6 |
| Absol | 53,4 | Estado | 9 | 9,9 |
| Alakazam | 40,1 | Estado | 7 | 7,6 |
| Milotic | 63,4 | Estado | 10,7 | 11,6 |
| Gardevoir | 60,1 | Estado | 10,2 | 11 |
| Flygon | 63,4 | Estado | 10,7 | 11,6 |
| Arceus | 40,1 | Estado | 6,7 | 7,1 |
| Mimikyu | 63,4 | Estado | 10,7 | 11,6 |
| Tinkaton | 38,3 | Estado | 6,4 | 7,1 |
| Scizor | 46,7 | Estado | 8,2 | 8,9 |
| Darkrai | 36,7 | Estado | 6,3 | 6,9 |
| Aggron | 60,1 | Estado | 10,2 | 11 |
| Ampharos | 41,7 | Estado | 7,3 | 7,9 |
| Haxorus | 63,4 | Estado | 10,7 | 11,6 |
| Skarmory | 60,1 | Estado | 10,2 | 11 |
| Steelix | 60,1 | Estado | 10,2 | 11 |
| Zygarde | 63,4 | Estado | 10,7 | 11,6 |
| Giratina | 63,4 | Estado | 10,7 | 11,6 |
| Weavile | 53,4 | Estado | 9 | 9,9 |
| Blaziken | 51,7 | Estado | 9 | 9,8 |
| Braixen | 63,4 | Estado | 10,7 | 11,6 |
| **Mediana de DPS** | 52,6 | — | 9 | 9,8 |

## Mew

Tipos: **Psychic** · HP 169 · Atk 120 · Def 115 · SpA 120 · SpD 115 · Vel 120

| Rival | Básica: Golpe Psíquico<br>Psychic · Esp · Pot 45 · CD 0,3 s | Habilidad 1: Agilidad<br>Psychic · Fís · Pot 0 · CD 8 s | Habilidad 2: Premonición<br>Psychic · Esp · Pot 80 · CD 10 s | Definitiva: Recuperación<br>Psychic · Esp · Pot 0 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 90,1 | Estado | 4,8 | Estado |
| Charmander | 106,8 | Estado | 5,6 | Estado |
| Squirtle | 93,5 | Estado | 5 | Estado |
| Pikachu | 103,5 | Estado | 5,4 | Estado |
| Gengar | 86,8 | Estado | 4,6 | Estado |
| Voltorb | 90,1 | Estado | 4,8 | Estado |
| Eevee | 90,1 | Estado | 4,9 | Estado |
| Donphan | 96,8 | Estado | 5,1 | Estado |
| Lucario | 83,5 | Estado | 4,5 | Estado |
| Greninja | 70 | Estado | 3,7 | Estado |
| Mewtwo | 66,8 | Estado | 3,6 | Estado |
| Onix | 96,8 | Estado | 5,1 | Estado |
| Scyther | 80,1 | Estado | 4,2 | Estado |
| Gyarados | 63,6 | Estado | 3,5 | Estado |
| Tyranitar | 53,5 | Estado | 2,9 | Estado |
| Articuno | 53,3 | Estado | 2,9 | Estado |
| Zapdos | 73,5 | Estado | 3,8 | Estado |
| Moltres | 76,8 | Estado | 3,9 | Estado |
| Raikou | 70,1 | Estado | 3,6 | Estado |
| Entei | 80,1 | Estado | 4,2 | Estado |
| Suicune | 70,1 | Estado | 3,6 | Estado |
| Lugia | 40 | Estado | 2,3 | Estado |
| Ho-Oh | 46,7 | Estado | 2,5 | Estado |
| Celebi | 56,8 | Estado | 3 | Estado |
| Kyogre | 63,6 | Estado | 3,4 | Estado |
| Groudon | 73,5 | Estado | 3,8 | Estado |
| Rayquaza | 76,8 | Estado | 3,9 | Estado |
| Zangoose | 96,8 | Estado | 5,1 | Estado |
| Cubone | 100,1 | Estado | 5,3 | Estado |
| Dragonite | 63,6 | Estado | 3,5 | Estado |
| Sneasel | 66,8 | Estado | 3,5 | Estado |
| Garchomp | 96,8 | Estado | 5,1 | Estado |
| Absol | 80,1 | Estado | 4,3 | Estado |
| Alakazam | 63,5 | Estado | 3,4 | Estado |
| Milotic | 96,8 | Estado | 5,1 | Estado |
| Gardevoir | 90,1 | Estado | 4,8 | Estado |
| Flygon | 96,8 | Estado | 5,1 | Estado |
| Arceus | 60,1 | Estado | 3,2 | Estado |
| Mimikyu | 96,8 | Estado | 5,1 | Estado |
| Tinkaton | 60,1 | Estado | 3,1 | Estado |
| Scizor | 73,5 | Estado | 3,9 | Estado |
| Darkrai | 56,8 | Estado | 3 | Estado |
| Aggron | 90,1 | Estado | 4,8 | Estado |
| Ampharos | 63,6 | Estado | 3,5 | Estado |
| Haxorus | 96,8 | Estado | 5,1 | Estado |
| Skarmory | 90,1 | Estado | 4,8 | Estado |
| Steelix | 90,1 | Estado | 4,8 | Estado |
| Zygarde | 96,8 | Estado | 5,1 | Estado |
| Giratina | 96,8 | Estado | 5,1 | Estado |
| Weavile | 80,1 | Estado | 4,3 | Estado |
| Blaziken | 83,5 | Estado | 4,4 | Estado |
| Braixen | 96,8 | Estado | 5,1 | Estado |
| **Mediana de DPS** | 80,1 | — | 4,3 | — |

## Scyther

Tipos: **Bug / Flying** · HP 145 · Atk 130 · Def 100 · SpA 75 · SpD 100 · Vel 125

| Rival | Básica: Golpe Furia<br>Bug · Fís · Pot 52 · CD 0,4 s | Habilidad 1: Corte Aéreo<br>Flying · Fís · Pot 60 · CD 6,5 s | Habilidad 2: Danza Espada<br>Normal · Estado · Pot — · CD 12 s | Definitiva: Tijera X<br>Bug · Fís · Pot 140 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 90,1 | 6,8 | Estado | 6,9 |
| Charmander | 100,2 | 7,7 | Estado | 7,8 |
| Squirtle | 80,1 | 5,7 | Estado | 6,2 |
| Pikachu | 100,3 | 6,8 | Estado | 7,8 |
| Gengar | 82,6 | 6,5 | Estado | 6,3 |
| Voltorb | 90,1 | 5,9 | Estado | 6,8 |
| Eevee | 105,2 | 7,6 | Estado | 8 |
| Donphan | 55,1 | 3,8 | Estado | 4 |
| Lucario | 67,5 | 5,2 | Estado | 5,2 |
| Greninja | 82,6 | 5,7 | Estado | 6,4 |
| Mewtwo | 70,1 | 4,8 | Estado | 5,3 |
| Mew | 65,1 | 4,5 | Estado | 5,1 |
| Onix | 37,5 | 2,5 | Estado | 2,9 |
| Gyarados | 70,1 | 5,4 | Estado | 5,4 |
| Tyranitar | 60,1 | 3,7 | Estado | 4,5 |
| Articuno | 57,5 | 4,3 | Estado | 4,4 |
| Zapdos | 65,1 | 4,6 | Estado | 5,1 |
| Moltres | 62,6 | 4,9 | Estado | 4,7 |
| Raikou | 77,6 | 5,2 | Estado | 5,9 |
| Entei | 62,6 | 4,8 | Estado | 4,8 |
| Suicune | 60,1 | 4,2 | Estado | 4,5 |
| Lugia | 45,2 | 3,5 | Estado | 3,6 |
| Ho-Oh | 62,6 | 4,9 | Estado | 4,8 |
| Celebi | 62,6 | 4,2 | Estado | 4,7 |
| Kyogre | 75,1 | 5,4 | Estado | 5,8 |
| Groudon | 45,1 | 3,4 | Estado | 3,6 |
| Rayquaza | 65,1 | 4,9 | Estado | 5,1 |
| Zangoose | 92,6 | 6,5 | Estado | 7 |
| Cubone | 60,1 | 4,2 | Estado | 4,6 |
| Dragonite | 55,1 | 4,2 | Estado | 4,3 |
| Sneasel | 95,1 | 6,5 | Estado | 7,3 |
| Garchomp | 92,6 | 6,5 | Estado | 7 |
| Absol | 95,1 | 6,5 | Estado | 7,3 |
| Alakazam | 97,8 | 6,9 | Estado | 7,7 |
| Milotic | 92,6 | 6,5 | Estado | 7 |
| Gardevoir | 90,1 | 6,5 | Estado | 6,9 |
| Flygon | 92,6 | 6,5 | Estado | 7 |
| Arceus | 57,6 | 4 | Estado | 4,3 |
| Mimikyu | 82,6 | 6,5 | Estado | 6,3 |
| Tinkaton | 67,5 | 5,1 | Estado | 5,2 |
| Scizor | 57,5 | 4,2 | Estado | 4,4 |
| Darkrai | 65,1 | 4,5 | Estado | 5,1 |
| Aggron | 87,6 | 5,7 | Estado | 6,7 |
| Ampharos | 67,6 | 4,5 | Estado | 5,1 |
| Haxorus | 92,6 | 6,5 | Estado | 7 |
| Skarmory | 82,6 | 6 | Estado | 6,3 |
| Steelix | 87,6 | 6 | Estado | 6,7 |
| Zygarde | 92,6 | 6,5 | Estado | 7 |
| Giratina | 87,6 | 6,5 | Estado | 6,7 |
| Weavile | 95,1 | 6,5 | Estado | 7,3 |
| Blaziken | 65,1 | 5,4 | Estado | 5 |
| Braixen | 87,6 | 6,5 | Estado | 6,7 |
| **Mediana de DPS** | 76,4 | 5,4 | — | 5,8 |

## Donphan

Tipos: **Ground** · HP 165 · Atk 140 · Def 140 · SpA 80 · SpD 80 · Vel 70

| Rival | Básica: Cornada<br>Ground · Fís · Pot 52 · CD 0,68 s | Habilidad 1: Giro Rápido<br>Normal · Fís · Pot 35 · CD 5 s | Habilidad 2: Rodada<br>Rock · Fís · Pot 90 · CD 5,5 s | Definitiva: Giga Impacto<br>Normal · Fís · Pot 145 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 56,1 | 5 | 11,1 | 13 |
| Charmander | 72,2 | 6 | 14,4 | 15,4 |
| Squirtle | 50,1 | 4,6 | 10,4 | 11,4 |
| Pikachu | 67,8 | 5,6 | 13,3 | 14,5 |
| Gengar | 59,1 | 4,2 | 11,1 | 11 |
| Voltorb | 57,5 | 5 | 11,5 | 12,7 |
| Eevee | 66,3 | 5,8 | 13,5 | 14,9 |
| Lucario | 50,1 | 4 | 8,7 | 10,3 |
| Greninja | 50,1 | 4,6 | 10,4 | 11,4 |
| Mewtwo | 42,7 | 3,8 | 8,7 | 9,5 |
| Mew | 39,8 | 3,6 | 8,4 | 9,1 |
| Onix | 23,5 | 2,2 | 4,6 | 5 |
| Scyther | 36,8 | 4,2 | 10,4 | 10,5 |
| Gyarados | 41,2 | 4,4 | 10,2 | 10,9 |
| Tyranitar | 38,2 | 3 | 7,3 | 7,5 |
| Articuno | 32,4 | 3,4 | 8,7 | 8,8 |
| Zapdos | 38,3 | 4 | 9,3 | 10 |
| Moltres | 38,3 | 4 | 9,8 | 9,9 |
| Raikou | 50,1 | 4,4 | 10 | 11 |
| Entei | 44,2 | 3,8 | 9,1 | 9,5 |
| Suicune | 36,8 | 3,2 | 7,5 | 8,3 |
| Lugia | 26,5 | 2,8 | 6,6 | 7 |
| Ho-Oh | 38,3 | 4 | 9,8 | 10 |
| Celebi | 33,8 | 3,2 | 7,3 | 8 |
| Kyogre | 48,6 | 4,4 | 9,8 | 10,9 |
| Groudon | 30,9 | 2,6 | 5,6 | 6,5 |
| Rayquaza | 36,8 | 4 | 9,3 | 10 |
| Zangoose | 57,5 | 5 | 11,8 | 13 |
| Cubone | 36,8 | 3,4 | 7,1 | 8,4 |
| Dragonite | 30,9 | 3,4 | 8 | 8,4 |
| Sneasel | 57,5 | 5 | 12,4 | 13 |
| Garchomp | 57,5 | 5 | 11,1 | 13 |
| Absol | 57,5 | 5 | 11,8 | 13 |
| Alakazam | 61,9 | 5,4 | 12,6 | 13,9 |
| Milotic | 57,5 | 5 | 11,8 | 13 |
| Gardevoir | 57,5 | 5 | 11,8 | 13 |
| Flygon | 57,5 | 5 | 11,1 | 13 |
| Arceus | 36,8 | 3,2 | 7,3 | 8 |
| Mimikyu | 57,5 | 4,2 | 11,8 | 11 |
| Tinkaton | 50,1 | 4 | 9,3 | 10,1 |
| Scizor | 36,8 | 3,2 | 7,8 | 8,3 |
| Darkrai | 39,8 | 3,6 | 8,4 | 9,1 |
| Aggron | 62 | 4,4 | 11,1 | 11,7 |
| Ampharos | 44,2 | 3,8 | 8,7 | 9,5 |
| Haxorus | 57,5 | 5 | 11,8 | 13 |
| Skarmory | 50,2 | 4,6 | 11,7 | 12,3 |
| Steelix | 59,1 | 4,6 | 10,6 | 12,3 |
| Zygarde | 57,5 | 5 | 11,1 | 13 |
| Giratina | 57,5 | 4,2 | 11,8 | 11 |
| Weavile | 57,5 | 5 | 12,4 | 13 |
| Blaziken | 48,6 | 4,2 | 9,3 | 10,5 |
| Braixen | 59,1 | 5 | 12,4 | 13 |
| **Mediana de DPS** | 50,1 | 4,2 | 10,3 | 11 |

## Tyranitar

Tipos: **Rock / Dark** · HP 175 · Atk 154 · Def 130 · SpA 115 · SpD 120 · Vel 81

| Rival | Básica: Triturar<br>Dark · Fís · Pot 50 · CD 0,85 s | Habilidad 1: Avalancha<br>Rock · Fís · Pot 55 · CD 5 s | Habilidad 2: Terremoto<br>Ground · Fís · Pot 18/s · CD 9 s | Definitiva: Roca Afilada<br>Rock · Fís · Pot 90 · CD 12 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 49,5 | 8,6 | 3 | 5,9 |
| Charmander | 57,7 | 11 | 4,1 | 7,7 |
| Squirtle | 42,4 | 7,8 | 3 | 5,4 |
| Pikachu | 55,4 | 10,2 | 4,1 | 6,9 |
| Gengar | 51,9 | 8,6 | 3,6 | 5,9 |
| Voltorb | 47,2 | 9 | 3,6 | 6,1 |
| Eevee | 56,6 | 10,4 | 4,1 | 7,2 |
| Donphan | 29,4 | 4,8 | 1,9 | 3,3 |
| Lucario | 38,9 | 6,8 | 3 | 4,7 |
| Greninja | 40 | 7,8 | 3 | 5,4 |
| Mewtwo | 36,5 | 6,6 | 2,4 | 4,5 |
| Mew | 35,3 | 6,4 | 2,4 | 4,3 |
| Onix | 20 | 3,6 | 1,3 | 2,4 |
| Scyther | 38,9 | 8 | 2,3 | 5,4 |
| Gyarados | 41,2 | 7,8 | 2,3 | 5,5 |
| Articuno | 33 | 6,8 | 1,9 | 4,6 |
| Zapdos | 37,7 | 7,2 | 1,9 | 4,9 |
| Moltres | 36,5 | 7,6 | 1,9 | 5,1 |
| Raikou | 41,2 | 7,6 | 3 | 5,3 |
| Entei | 35,3 | 6,8 | 2,4 | 4,7 |
| Suicune | 30,6 | 5,8 | 1,9 | 4 |
| Lugia | 28,3 | 5,2 | 1,3 | 3,3 |
| Ho-Oh | 37,7 | 7,6 | 1,9 | 5,2 |
| Celebi | 31,8 | 5,6 | 1,3 | 3,8 |
| Kyogre | 41,2 | 7,6 | 3 | 5,3 |
| Groudon | 25,9 | 4,4 | 1,3 | 3 |
| Rayquaza | 37,7 | 7,2 | 1,9 | 4,9 |
| Zangoose | 49,5 | 9,2 | 3,6 | 6,3 |
| Cubone | 31,8 | 5,4 | 1,9 | 3,8 |
| Dragonite | 31,8 | 6 | 1,3 | 4,2 |
| Sneasel | 46 | 9,6 | 3,6 | 6,5 |
| Garchomp | 49,5 | 8,6 | 3,6 | 5,9 |
| Absol | 46 | 9,2 | 3,6 | 6,3 |
| Alakazam | 55,4 | 9,8 | 4,1 | 6,6 |
| Milotic | 49,5 | 9,2 | 3,6 | 6,3 |
| Gardevoir | 48,3 | 9,2 | 3,6 | 6,3 |
| Flygon | 49,5 | 8,6 | 3,6 | 5,9 |
| Arceus | 30,6 | 5,6 | 1,9 | 3,8 |
| Mimikyu | 48,3 | 9,2 | 3,6 | 6,3 |
| Tinkaton | 37,7 | 7,2 | 3 | 4,8 |
| Scizor | 33 | 6 | 1,9 | 4,1 |
| Darkrai | 31,8 | 6,4 | 2,4 | 4,3 |
| Aggron | 49,5 | 8,6 | 3,6 | 5,9 |
| Ampharos | 35,3 | 6,6 | 2,4 | 4,5 |
| Haxorus | 49,5 | 9,2 | 3,6 | 6,3 |
| Skarmory | 49,5 | 9 | 3 | 6,2 |
| Steelix | 49,5 | 8,2 | 3,6 | 5,6 |
| Zygarde | 49,5 | 8,6 | 3,6 | 5,9 |
| Giratina | 51,9 | 9,2 | 3,6 | 6,3 |
| Weavile | 46 | 9,6 | 3,6 | 6,5 |
| Blaziken | 36,5 | 7,2 | 3 | 4,8 |
| Braixen | 49,5 | 9,6 | 3,6 | 6,5 |
| **Mediana de DPS** | 41,2 | 7,8 | 3 | 5,4 |

## Onix

Tipos: **Rock / Ground** · HP 135 · Atk 75 · Def 195 · SpA 54 · SpD 80 · Vel 90

| Rival | Básica: Atadura<br>Rock · Fís · Pot 84 · CD 0,7 s | Habilidad 1: Lanzarrocas<br>Rock · Fís · Pot 112 · CD 3,5 s | Habilidad 2: Excavar<br>Ground · Fís · Pot 95 · CD 5,5 s | Definitiva: Fisura<br>Ground · Fís · Pot 180 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 45,8 | 12,3 | 6,7 | 6,6 |
| Charmander | 57,4 | 15,7 | 8,7 | 8,2 |
| Squirtle | 42,9 | 11,2 | 6,2 | 5,8 |
| Pikachu | 54,3 | 14,6 | 8,2 | 7,7 |
| Gengar | 45,8 | 12,3 | 7,1 | 6,9 |
| Voltorb | 47,2 | 12,9 | 7,1 | 6,7 |
| Eevee | 54,4 | 14,6 | 8 | 7,5 |
| Donphan | 25,8 | 6,9 | 4,2 | 3,8 |
| Lucario | 35,8 | 9,7 | 6 | 5,7 |
| Greninja | 42,9 | 11,2 | 6,2 | 5,8 |
| Mewtwo | 35,8 | 9,4 | 5,1 | 4,8 |
| Mew | 35,7 | 9,2 | 4,9 | 4,6 |
| Scyther | 41,5 | 11,2 | 4,5 | 4,2 |
| Gyarados | 41,5 | 11,2 | 4,9 | 4,6 |
| Tyranitar | 31,5 | 8 | 4,7 | 4,3 |
| Articuno | 37,2 | 9,4 | 4 | 3,7 |
| Zapdos | 38,6 | 10,3 | 4,6 | 4,5 |
| Moltres | 40,1 | 10,6 | 4,6 | 4,5 |
| Raikou | 41,5 | 10,9 | 6,2 | 5,8 |
| Entei | 37,2 | 9,7 | 5,3 | 5 |
| Suicune | 31,5 | 8,3 | 4,5 | 4,2 |
| Lugia | 25,8 | 7,4 | 3,1 | 2,9 |
| Ho-Oh | 40,1 | 10,9 | 4,6 | 4,5 |
| Celebi | 31,5 | 8 | 4,2 | 3,8 |
| Kyogre | 40,1 | 10,9 | 5,8 | 5,5 |
| Groudon | 22,9 | 6,3 | 3,5 | 3,4 |
| Rayquaza | 38,6 | 10,3 | 4,4 | 4,2 |
| Zangoose | 48,6 | 13,2 | 6,9 | 6,6 |
| Cubone | 30,1 | 7,7 | 4,6 | 4,3 |
| Dragonite | 34,3 | 8,6 | 3,8 | 3,6 |
| Sneasel | 50,1 | 13,7 | 6,9 | 6,6 |
| Garchomp | 45,8 | 12,3 | 6,9 | 6,6 |
| Absol | 48,6 | 13,2 | 6,9 | 6,6 |
| Alakazam | 51,5 | 14 | 7,3 | 7 |
| Milotic | 48,6 | 13,2 | 6,9 | 6,6 |
| Gardevoir | 48,6 | 13,2 | 6,9 | 6,6 |
| Flygon | 45,8 | 12,3 | 6,9 | 6,6 |
| Arceus | 31,5 | 8 | 4,5 | 4,1 |
| Mimikyu | 48,6 | 13,2 | 6,9 | 6,6 |
| Tinkaton | 37,2 | 10,3 | 6 | 5,7 |
| Scizor | 32,9 | 8,3 | 4,6 | 4,4 |
| Darkrai | 35,7 | 9,2 | 4,9 | 4,6 |
| Aggron | 45,8 | 12,3 | 7,5 | 7,3 |
| Ampharos | 35,8 | 9,4 | 5,3 | 5 |
| Haxorus | 48,6 | 13,2 | 6,9 | 6,6 |
| Skarmory | 47,2 | 12,9 | 6 | 5,9 |
| Steelix | 42,9 | 11,7 | 7,1 | 6,9 |
| Zygarde | 45,8 | 12,3 | 6,9 | 6,6 |
| Giratina | 48,6 | 13,2 | 6,9 | 6,6 |
| Weavile | 50,1 | 13,7 | 6,9 | 6,6 |
| Blaziken | 37,2 | 10 | 5,8 | 5,5 |
| Braixen | 50,1 | 13,7 | 7,1 | 6,9 |
| **Mediana de DPS** | 41,5 | 11,2 | 6 | 5,8 |

## Groudon

Tipos: **Ground** · HP 175 · Atk 170 · Def 160 · SpA 120 · SpD 110 · Vel 110

| Rival | Básica: Cuchillada<br>Normal · Fís · Pot 45 · CD 0,6 s | Habilidad 1: Terremoto<br>Ground · Fís · Pot 18/s · CD 9 s | Habilidad 2: Avalancha<br>Rock · Fís · Pot 55 · CD 5 s | Definitiva: Filo del Abismo<br>Ground · Fís · Pot 92 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 66,8 | 3,6 | 9,2 | 5,6 |
| Charmander | 78,5 | 4,7 | 11,8 | 6,9 |
| Squirtle | 58,4 | 3,6 | 8,4 | 4,9 |
| Pikachu | 73,5 | 4,7 | 10,8 | 6,5 |
| Gengar | 56,7 | 4,1 | 9,2 | 5,9 |
| Voltorb | 65,1 | 4,1 | 9,6 | 5,7 |
| Eevee | 76,8 | 4,7 | 11 | 6,4 |
| Donphan | 40 | 1,9 | 5,2 | 3,3 |
| Lucario | 53,4 | 3,6 | 7,2 | 4,9 |
| Greninja | 58,4 | 3,6 | 8,4 | 4,9 |
| Mewtwo | 48,4 | 3 | 7,2 | 4,1 |
| Mew | 46,7 | 2,4 | 6,8 | 3,9 |
| Onix | 26,7 | 1,3 | 3,8 | 2,4 |
| Scyther | 53,4 | 2,3 | 8,4 | 3,6 |
| Gyarados | 56,7 | 2,9 | 8,4 | 3,9 |
| Tyranitar | 36,7 | 2,4 | 6 | 3,5 |
| Articuno | 45,1 | 1,9 | 7,2 | 3,1 |
| Zapdos | 51,7 | 2,4 | 7,6 | 3,8 |
| Moltres | 50,1 | 2,4 | 8 | 3,8 |
| Raikou | 56,7 | 3,6 | 8,2 | 4,9 |
| Entei | 48,4 | 3 | 7,4 | 4,3 |
| Suicune | 41,7 | 2,4 | 6,2 | 3,5 |
| Lugia | 36,7 | 1,3 | 5,4 | 2,5 |
| Ho-Oh | 51,7 | 2,4 | 8 | 3,8 |
| Celebi | 40,1 | 1,9 | 6 | 3,2 |
| Kyogre | 56,7 | 3,6 | 8 | 4,7 |
| Rayquaza | 51,7 | 2,3 | 7,6 | 3,6 |
| Zangoose | 66,8 | 4,1 | 9,8 | 5,7 |
| Cubone | 41,7 | 2,4 | 5,8 | 3,6 |
| Dragonite | 41,7 | 1,9 | 6,4 | 3 |
| Sneasel | 66,8 | 4,1 | 10,2 | 5,7 |
| Garchomp | 66,8 | 4,1 | 9,2 | 5,7 |
| Absol | 66,8 | 4,1 | 9,8 | 5,7 |
| Alakazam | 70,1 | 4,1 | 10,2 | 6 |
| Milotic | 66,8 | 4,1 | 9,8 | 5,7 |
| Gardevoir | 66,8 | 4,1 | 9,8 | 5,7 |
| Flygon | 66,8 | 4,1 | 9,2 | 5,7 |
| Arceus | 40,1 | 2,4 | 6 | 3,4 |
| Mimikyu | 56,7 | 4,1 | 9,8 | 5,7 |
| Tinkaton | 51,7 | 3 | 7,6 | 4,8 |
| Scizor | 41,7 | 1,9 | 6,4 | 3,7 |
| Darkrai | 46,7 | 2,4 | 6,8 | 3,9 |
| Aggron | 60,1 | 4,1 | 9,2 | 6,2 |
| Ampharos | 48,4 | 3 | 7,2 | 4,3 |
| Haxorus | 66,8 | 4,1 | 9,8 | 5,7 |
| Skarmory | 63,4 | 3,6 | 9,6 | 5 |
| Steelix | 63,4 | 4,1 | 8,8 | 5,9 |
| Zygarde | 66,8 | 4,1 | 9,2 | 5,7 |
| Giratina | 56,7 | 4,1 | 9,8 | 5,7 |
| Weavile | 66,8 | 4,1 | 10,2 | 5,7 |
| Blaziken | 53,4 | 3 | 7,6 | 4,7 |
| Braixen | 66,8 | 4,1 | 10,2 | 5,9 |
| **Mediana de DPS** | 56,7 | 3,6 | 8,4 | 4,9 |

## Celebi

Tipos: **Psychic / Grass** · HP 191 · Atk 128 · Def 130 · SpA 135 · SpD 132 · Vel 120

| Rival | Básica: Hoja Mágica<br>Grass · Esp · Pot 52 · CD 0,7 s | Habilidad 1: Rayo Solar<br>Grass · Esp · Pot 105 · CD 7 s | Habilidad 2: Deseo<br>Psychic · Esp · Pot 0 · CD 11 s | Definitiva: Futuro Siniestro<br>Psychic · Esp · Pot 125 · CD 13 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 42,9 | 8,7 | Estado | 6,5 |
| Charmander | 54,4 | 11 | Estado | 7,6 |
| Squirtle | 52,9 | 10,9 | Estado | 6,7 |
| Pikachu | 55,9 | 11,5 | Estado | 7,3 |
| Gengar | 42,9 | 8,6 | Estado | 6,2 |
| Voltorb | 50,1 | 9,9 | Estado | 6,3 |
| Eevee | 51,5 | 10,3 | Estado | 6,6 |
| Donphan | 55,8 | 11,3 | Estado | 6,9 |
| Lucario | 45,8 | 9,2 | Estado | 6,1 |
| Greninja | 47,2 | 9,6 | Estado | 4,9 |
| Mewtwo | 40,1 | 7,9 | Estado | 4,8 |
| Mew | 37,2 | 7,6 | Estado | 4,6 |
| Onix | 58,6 | 11,9 | Estado | 6,9 |
| Scyther | 38,6 | 7,9 | Estado | 5,6 |
| Gyarados | 34,3 | 7,1 | Estado | 4,6 |
| Tyranitar | 37,2 | 7,6 | Estado | 3,9 |
| Articuno | 28,6 | 5,7 | Estado | 3,9 |
| Zapdos | 37,2 | 7,4 | Estado | 5,1 |
| Moltres | 37,2 | 7,4 | Estado | 5,3 |
| Raikou | 37,2 | 7,6 | Estado | 4,9 |
| Entei | 40,1 | 8,2 | Estado | 5,6 |
| Suicune | 38,6 | 7,9 | Estado | 4,9 |
| Lugia | 22,9 | 4,7 | Estado | 3 |
| Ho-Oh | 22,9 | 4,7 | Estado | 3,5 |
| Kyogre | 37,2 | 7,6 | Estado | 4,6 |
| Groudon | 41,5 | 8,2 | Estado | 5,1 |
| Rayquaza | 37,2 | 7,4 | Estado | 5,3 |
| Zangoose | 54,3 | 10,9 | Estado | 6,9 |
| Cubone | 55,9 | 11,5 | Estado | 7,2 |
| Dragonite | 31,5 | 6,6 | Estado | 4,6 |
| Sneasel | 42,9 | 8,7 | Estado | 4,8 |
| Garchomp | 52,9 | 10,7 | Estado | 6,9 |
| Absol | 54,3 | 10,9 | Estado | 5,9 |
| Alakazam | 37,2 | 7,6 | Estado | 4,6 |
| Milotic | 55,8 | 11,3 | Estado | 6,9 |
| Gardevoir | 54,3 | 10,9 | Estado | 6,6 |
| Flygon | 52,9 | 10,7 | Estado | 6,9 |
| Arceus | 34,3 | 6,7 | Estado | 4,3 |
| Mimikyu | 54,3 | 10,9 | Estado | 6,9 |
| Tinkaton | 32,9 | 6,6 | Estado | 4,2 |
| Scizor | 38,6 | 7,9 | Estado | 5,3 |
| Darkrai | 37,2 | 7,6 | Estado | 4,2 |
| Aggron | 52,9 | 10,7 | Estado | 6,6 |
| Ampharos | 35,8 | 7,3 | Estado | 4,6 |
| Haxorus | 51,5 | 10,3 | Estado | 6,9 |
| Skarmory | 48,6 | 9,7 | Estado | 6,6 |
| Steelix | 52,9 | 10,7 | Estado | 6,6 |
| Zygarde | 52,9 | 10,7 | Estado | 6,9 |
| Giratina | 51,5 | 10,3 | Estado | 6,9 |
| Weavile | 54,3 | 10,9 | Estado | 5,9 |
| Blaziken | 40,1 | 8,2 | Estado | 5,9 |
| Braixen | 51,5 | 10,3 | Estado | 6,9 |
| **Mediana de DPS** | 42,9 | 8,7 | — | 5,9 |

## Blaziken

Tipos: **Fire / Fighting** · HP 165 · Atk 140 · Def 100 · SpA 80 · SpD 100 · Vel 120

| Rival | Básica: Patada Ígnea<br>Fire · Fís · Pot 56 · CD 0,65 s | Habilidad 1: Nitrocarga<br>Fire · Fís · Pot 58 · CD 5,5 s | Habilidad 2: Gancho Cielo<br>Fighting · Fís · Pot 85 · CD 6,5 s | Definitiva: Envite Ígneo<br>Fire · Fís · Pot 125 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 69,4 | 8,4 | 9,3 | 7 |
| Charmander | 72,4 | 8,7 | 11,7 | 7,5 |
| Squirtle | 53,9 | 6,6 | 8,5 | 5,4 |
| Pikachu | 72,4 | 8,9 | 10,9 | 7,4 |
| Gengar | 66,3 | 8 | 7,9 | 6,7 |
| Voltorb | 64,7 | 7,8 | 9,7 | 6,5 |
| Eevee | 75,5 | 9,3 | 11,7 | 7,7 |
| Donphan | 38,5 | 4,6 | 5,7 | 3,9 |
| Lucario | 55,4 | 6,9 | 8,5 | 5,8 |
| Greninja | 53,9 | 6,6 | 8,8 | 5,4 |
| Mewtwo | 47,8 | 5,8 | 6,8 | 4,9 |
| Mew | 44,7 | 5,6 | 6,5 | 4,7 |
| Onix | 24,6 | 3,1 | 4,2 | 2,6 |
| Scyther | 53,9 | 6,6 | 7,1 | 5,6 |
| Gyarados | 50,8 | 6,4 | 7,7 | 5,3 |
| Tyranitar | 37 | 4,6 | 6,5 | 3,9 |
| Articuno | 44,7 | 5,5 | 6,5 | 4,8 |
| Zapdos | 49,3 | 6,2 | 7,1 | 5,2 |
| Moltres | 46,2 | 5,6 | 7,1 | 4,8 |
| Raikou | 55,4 | 6,7 | 8,3 | 5,7 |
| Entei | 44,7 | 5,5 | 7,2 | 4,7 |
| Suicune | 38,5 | 4,7 | 6,2 | 4 |
| Lugia | 35,4 | 4,4 | 4,6 | 3,6 |
| Ho-Oh | 46,2 | 5,8 | 7,1 | 4,9 |
| Celebi | 41,6 | 5,1 | 5,7 | 4,3 |
| Kyogre | 50,8 | 6,4 | 8,2 | 5,3 |
| Groudon | 33,9 | 4,2 | 4,9 | 3,4 |
| Rayquaza | 46,2 | 5,8 | 7,1 | 4,9 |
| Zangoose | 66,3 | 8 | 10,3 | 6,7 |
| Cubone | 41,6 | 5,1 | 6,2 | 4,3 |
| Dragonite | 38,5 | 4,7 | 5,9 | 4,1 |
| Sneasel | 69,4 | 8,4 | 10,8 | 7 |
| Garchomp | 61,7 | 7,5 | 9,9 | 6,4 |
| Absol | 66,3 | 8 | 10,3 | 6,7 |
| Alakazam | 69,4 | 8,6 | 9,9 | 7,2 |
| Milotic | 61,7 | 7,5 | 9,9 | 6,4 |
| Gardevoir | 66,3 | 8 | 8,8 | 6,7 |
| Flygon | 61,7 | 7,5 | 9,9 | 6,4 |
| Arceus | 40,1 | 4,9 | 6,2 | 4,2 |
| Mimikyu | 66,3 | 8 | 7,9 | 6,7 |
| Tinkaton | 55,4 | 6,7 | 7,9 | 5,7 |
| Scizor | 46,2 | 5,7 | 6,5 | 5 |
| Darkrai | 44,7 | 5,6 | 7,2 | 4,7 |
| Aggron | 64,7 | 7,8 | 10,8 | 6,7 |
| Ampharos | 47,8 | 5,8 | 7,2 | 4,9 |
| Haxorus | 61,7 | 7,5 | 9,9 | 6,4 |
| Skarmory | 69,4 | 8,4 | 9,7 | 7 |
| Steelix | 69,4 | 8,4 | 10,3 | 7 |
| Zygarde | 61,7 | 7,5 | 9,9 | 6,4 |
| Giratina | 61,7 | 7,5 | 8,3 | 6,4 |
| Weavile | 69,4 | 8,4 | 10,8 | 7 |
| Braixen | 61,7 | 7,5 | 9,9 | 6,4 |
| **Mediana de DPS** | 54,7 | 6,6 | 8 | 5,7 |

## Lugia

Tipos: **Psychic / Flying** · HP 181 · Atk 110 · Def 150 · SpA 110 · SpD 174 · Vel 130

| Rival | Básica: Onda Mental<br>Psychic · Esp · Pot 50 · CD 0,8 s | Habilidad 1: Marea<br>Water · Esp · Pot 30/s · CD 9 s | Habilidad 2: Ciclón<br>Flying · Esp · Pot 45/s · CD 4 s | Definitiva: Aerochorro<br>Flying · Esp · Pot 120 · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 33,8 | 3,6 | 14 | 4,2 |
| Charmander | 40,1 | 4,7 | 15,5 | 4,8 |
| Squirtle | 35,1 | 3,6 | 14 | 4,3 |
| Pikachu | 38,8 | 4,7 | 14,3 | 4,4 |
| Gengar | 32,6 | 3,6 | 13 | 3,8 |
| Voltorb | 33,8 | 4,1 | 12,8 | 3,8 |
| Eevee | 35,1 | 4,1 | 14 | 4,2 |
| Donphan | 37,6 | 4,7 | 15,3 | 4,4 |
| Lucario | 31,3 | 4,1 | 12,8 | 3,9 |
| Greninja | 26,3 | 3 | 13 | 3,7 |
| Mewtwo | 26,3 | 3 | 10,5 | 3,2 |
| Mew | 25,1 | 3 | 10,5 | 3,1 |
| Onix | 37,6 | 4,8 | 14 | 4,2 |
| Scyther | 31,3 | 3,6 | 11,8 | 3,7 |
| Gyarados | 26,3 | 2,4 | 10,5 | 3 |
| Tyranitar | 21,3 | 3 | 9,3 | 2,8 |
| Articuno | 20 | 2,4 | 8 | 2,4 |
| Zapdos | 28,8 | 3 | 9,3 | 3 |
| Moltres | 30,1 | 3 | 11,8 | 3,4 |
| Raikou | 27,6 | 3 | 9,3 | 2,9 |
| Entei | 31,3 | 3,6 | 11,8 | 3,6 |
| Suicune | 27,6 | 2,4 | 10,5 | 3,1 |
| Ho-Oh | 17,5 | 1,9 | 6,8 | 2,2 |
| Celebi | 21,3 | 1,9 | 9,3 | 2,9 |
| Kyogre | 26,3 | 2,4 | 10,5 | 3 |
| Groudon | 28,8 | 3 | 10,5 | 3,2 |
| Rayquaza | 30,1 | 2,4 | 11,8 | 3,4 |
| Zangoose | 37,6 | 4,7 | 15,3 | 4,4 |
| Cubone | 38,8 | 4,7 | 15,3 | 4,6 |
| Dragonite | 26,3 | 2,4 | 10,5 | 3 |
| Sneasel | 26,3 | 3,6 | 11,8 | 3,6 |
| Garchomp | 37,6 | 4,1 | 15,3 | 4,4 |
| Absol | 31,3 | 4,7 | 15,3 | 4,4 |
| Alakazam | 25,1 | 3 | 10,5 | 3,1 |
| Milotic | 37,6 | 4,1 | 15,3 | 4,4 |
| Gardevoir | 35,1 | 4,7 | 15,3 | 4,4 |
| Flygon | 37,6 | 4,1 | 15,3 | 4,4 |
| Arceus | 22,6 | 2,4 | 9,3 | 2,8 |
| Mimikyu | 37,6 | 4,7 | 15,3 | 4,4 |
| Tinkaton | 22,6 | 2,4 | 8 | 2,7 |
| Scizor | 28,8 | 3,6 | 10,5 | 3,5 |
| Darkrai | 22,6 | 3 | 10,5 | 3,1 |
| Aggron | 35,1 | 4,7 | 12,8 | 4 |
| Ampharos | 26,3 | 3 | 9,3 | 2,8 |
| Haxorus | 37,6 | 4,1 | 15,3 | 4,4 |
| Skarmory | 35,1 | 4,7 | 14 | 4,2 |
| Steelix | 35,1 | 4,7 | 14 | 4,2 |
| Zygarde | 37,6 | 4,1 | 15,3 | 4,4 |
| Giratina | 37,6 | 4,1 | 15,3 | 4,4 |
| Weavile | 31,3 | 4,7 | 15,3 | 4,4 |
| Blaziken | 32,5 | 3,6 | 11,8 | 3,7 |
| Braixen | 37,6 | 4,7 | 15,3 | 4,4 |
| **Mediana de DPS** | 31,3 | 3,6 | 12,8 | 3,7 |

## Ho-Oh

Tipos: **Fire / Flying** · HP 169 · Atk 150 · Def 105 · SpA 130 · SpD 165 · Vel 110

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 55 · CD 0,55 s | Habilidad 1: Pájaro Osado<br>Flying · Fís · Pot 100 · CD 6 s | Habilidad 2: Recuperación<br>Fire · Esp · Pot 0 · CD 13 s | Definitiva: Fuego Sagrado<br>Fire · Fís · Pot 50/s · CD 3 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 85,6 | 14 | Estado | 19,4 |
| Charmander | 94,7 | 15,9 | Estado | 21,7 |
| Squirtle | 69,2 | 11,7 | Estado | 14,7 |
| Pikachu | 85,5 | 14,2 | Estado | 21,7 |
| Gengar | 82 | 13,4 | Estado | 19 |
| Voltorb | 74,7 | 12,4 | Estado | 19 |
| Eevee | 92,8 | 15,4 | Estado | 22,7 |
| Donphan | 45,5 | 7,8 | Estado | 10,7 |
| Lucario | 65,5 | 11 | Estado | 15,7 |
| Greninja | 69,2 | 11,7 | Estado | 14,7 |
| Mewtwo | 60,1 | 9,9 | Estado | 13,7 |
| Mew | 56,4 | 9,3 | Estado | 12,7 |
| Onix | 31 | 5,2 | Estado | 6,7 |
| Scyther | 67,3 | 11,4 | Estado | 14,7 |
| Gyarados | 67,3 | 11,2 | Estado | 14,7 |
| Tyranitar | 45,5 | 7,8 | Estado | 10,3 |
| Articuno | 54,6 | 9 | Estado | 12,3 |
| Zapdos | 58,3 | 9,5 | Estado | 13,7 |
| Moltres | 61,9 | 10,2 | Estado | 12,7 |
| Raikou | 65,5 | 10,7 | Estado | 15,7 |
| Entei | 60,1 | 9,9 | Estado | 12,7 |
| Suicune | 51 | 8,5 | Estado | 10,3 |
| Lugia | 45,5 | 7,3 | Estado | 10,7 |
| Celebi | 51 | 8,7 | Estado | 11,3 |
| Kyogre | 67,3 | 11,2 | Estado | 14,7 |
| Groudon | 41,9 | 6,7 | Estado | 9,7 |
| Rayquaza | 61,9 | 10,2 | Estado | 12,7 |
| Zangoose | 82 | 13,4 | Estado | 19 |
| Cubone | 52,8 | 8,5 | Estado | 12,3 |
| Dragonite | 52,8 | 8,5 | Estado | 11,3 |
| Sneasel | 82 | 13,4 | Estado | 19,4 |
| Garchomp | 82 | 13,4 | Estado | 17,7 |
| Absol | 82 | 13,4 | Estado | 19 |
| Alakazam | 87,4 | 14,5 | Estado | 21,7 |
| Milotic | 82 | 13,4 | Estado | 17,7 |
| Gardevoir | 82 | 13,4 | Estado | 19 |
| Flygon | 82 | 13,4 | Estado | 17,7 |
| Arceus | 49,2 | 8,3 | Estado | 11,3 |
| Mimikyu | 82 | 13,4 | Estado | 19 |
| Tinkaton | 63,7 | 10,5 | Estado | 15,7 |
| Scizor | 52,8 | 8,8 | Estado | 13,3 |
| Darkrai | 56,4 | 9,3 | Estado | 12,7 |
| Aggron | 72,9 | 12 | Estado | 18 |
| Ampharos | 56,4 | 9,4 | Estado | 13,7 |
| Haxorus | 82 | 13,4 | Estado | 17,7 |
| Skarmory | 76,5 | 12,7 | Estado | 19,4 |
| Steelix | 76,5 | 12,7 | Estado | 19,4 |
| Zygarde | 82 | 13,4 | Estado | 17,7 |
| Giratina | 82 | 13,4 | Estado | 17,7 |
| Weavile | 82 | 13,4 | Estado | 19,4 |
| Blaziken | 67,3 | 11,4 | Estado | 13,7 |
| Braixen | 82 | 13,4 | Estado | 17,7 |
| **Mediana de DPS** | 67,3 | 11,4 | — | 15,2 |

## Gyarados

Tipos: **Water / Flying** · HP 165 · Atk 145 · Def 96 · SpA 80 · SpD 120 · Vel 101

| Rival | Básica: Acua Cola<br>Water · Fís · Pot 55 · CD 0,7 s | Habilidad 1: Cascada<br>Water · Fís · Pot 70 · CD 5,5 s | Habilidad 2: Triturar<br>Dark · Fís · Pot 85 · CD 6 s | Definitiva: Dragoaliento<br>Dragon · Fís · Pot 140 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 57,3 | 9,3 | 10,5 | 6,9 |
| Charmander | 75,8 | 12,2 | 12,4 | 8,2 |
| Squirtle | 51,5 | 8,2 | 9,2 | 6,1 |
| Pikachu | 68,7 | 11,1 | 11,9 | 7,8 |
| Gengar | 61,5 | 9,8 | 11 | 6,9 |
| Voltorb | 60,1 | 9,7 | 10,4 | 6,7 |
| Eevee | 71,5 | 11,5 | 12,2 | 7,9 |
| Donphan | 37,2 | 5,8 | 6,2 | 4 |
| Lucario | 51,5 | 8,4 | 8,3 | 5,5 |
| Greninja | 51,5 | 8,2 | 8,7 | 6,1 |
| Mewtwo | 44,3 | 7,1 | 8,2 | 5,1 |
| Mew | 42,9 | 6,9 | 7,8 | 4,9 |
| Onix | 25,7 | 4,6 | 4,3 | 2,9 |
| Scyther | 50,1 | 8 | 8,5 | 5,6 |
| Tyranitar | 38,6 | 6,4 | 6,2 | 4,3 |
| Articuno | 41,5 | 6,7 | 7,2 | 4,7 |
| Zapdos | 47,2 | 7,7 | 8,2 | 5,3 |
| Moltres | 48,6 | 8 | 8,2 | 5,3 |
| Raikou | 51,5 | 8,6 | 9 | 5,9 |
| Entei | 45,8 | 7,3 | 7,8 | 5,1 |
| Suicune | 35,8 | 6 | 6,7 | 4,4 |
| Lugia | 34,3 | 5,3 | 6 | 3,7 |
| Ho-Oh | 48,6 | 8 | 8,2 | 5,3 |
| Celebi | 34,3 | 5,8 | 6,7 | 4,3 |
| Kyogre | 48,6 | 7,8 | 8,8 | 5,8 |
| Groudon | 32,9 | 5,1 | 5,3 | 3,5 |
| Rayquaza | 44,3 | 7,1 | 8,2 | 5,6 |
| Zangoose | 61,5 | 9,8 | 10,5 | 6,9 |
| Cubone | 41,5 | 6,6 | 6,8 | 4,5 |
| Dragonite | 37,2 | 6 | 6,8 | 4,7 |
| Sneasel | 61,5 | 9,8 | 9,9 | 6,9 |
| Garchomp | 60,1 | 9,7 | 10,5 | 7,3 |
| Absol | 61,5 | 9,8 | 9,9 | 6,9 |
| Alakazam | 65,8 | 10,6 | 11,9 | 7,4 |
| Milotic | 57,3 | 9,3 | 10,5 | 6,9 |
| Gardevoir | 61,5 | 9,8 | 10,4 | 5,9 |
| Flygon | 60,1 | 9,7 | 10,5 | 7,3 |
| Arceus | 37,2 | 6,2 | 6,5 | 4,3 |
| Mimikyu | 61,5 | 9,8 | 10,4 | 5,9 |
| Tinkaton | 51,5 | 8,4 | 8,2 | 4,6 |
| Scizor | 41,5 | 6,7 | 7,2 | 4,4 |
| Darkrai | 42,9 | 6,9 | 7 | 4,9 |
| Aggron | 64,4 | 10,2 | 10,5 | 6,5 |
| Ampharos | 44,3 | 7,1 | 7,8 | 5,1 |
| Haxorus | 57,3 | 9,3 | 10,5 | 7,3 |
| Skarmory | 61,5 | 9,8 | 10,5 | 6,5 |
| Steelix | 64,4 | 10,2 | 10,5 | 6,5 |
| Zygarde | 60,1 | 9,7 | 10,5 | 7,3 |
| Giratina | 57,3 | 9,3 | 11 | 7,3 |
| Weavile | 61,5 | 9,8 | 9,9 | 6,9 |
| Blaziken | 51,5 | 8,4 | 8 | 5,6 |
| Braixen | 64,4 | 10,2 | 10,5 | 6,9 |
| **Mediana de DPS** | 51,5 | 8,4 | 8,8 | 5,8 |

## Raikou

Tipos: **Electric** · HP 165 · Atk 100 · Def 95 · SpA 140 · SpD 115 · Vel 140

| Rival | Básica: Colmillo Rayo<br>Electric · Fís · Pot 60 · CD 0,6 s | Habilidad 1: Voltiocambio<br>Electric · Esp · Pot 60 · CD 5 s | Habilidad 2: Alarido<br>Dark · Esp · Pot 72 · CD 7 s | Definitiva: Tormenta Eléctrica<br>Electric · Esp · Pot 50/s · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 51,7 | 7,6 | 6,7 | 7,4 |
| Charmander | 63,4 | 9,8 | 8 | 9,6 |
| Squirtle | 48,4 | 9,2 | 7 | 8,2 |
| Pikachu | 56,7 | 9 | 7,9 | 8,9 |
| Gengar | 55,1 | 7,6 | 6,6 | 7,4 |
| Voltorb | 50,1 | 7,8 | 6,9 | 7,6 |
| Eevee | 61,7 | 8,6 | 7 | 8,2 |
| Donphan | 25,1 | 7,8 | 7,4 | 7,4 |
| Lucario | 45,1 | 8 | 6,3 | 8,1 |
| Greninja | 48,4 | 7,8 | 5,9 | 7,4 |
| Mewtwo | 41,7 | 6,6 | 5,6 | 6,9 |
| Mew | 38,4 | 6,4 | 5,4 | 6,2 |
| Onix | 18,3 | 7,8 | 7,4 | 7,4 |
| Scyther | 45,1 | 7,4 | 6 | 7,4 |
| Gyarados | 48,4 | 6,6 | 5 | 6,3 |
| Tyranitar | 35,1 | 6 | 4,7 | 6,2 |
| Articuno | 40,1 | 5,2 | 4,1 | 4,9 |
| Zapdos | 40,1 | 6,4 | 5,4 | 6,2 |
| Moltres | 43,3 | 7,2 | 5,7 | 6,9 |
| Entei | 41,7 | 7,2 | 6 | 7,4 |
| Suicune | 36,7 | 6,6 | 5,3 | 6,2 |
| Lugia | 28,3 | 4,6 | 3,6 | 4,2 |
| Ho-Oh | 43,4 | 4,8 | 3,6 | 4,2 |
| Celebi | 31,7 | 5,2 | 4,7 | 4,9 |
| Kyogre | 46,7 | 6,2 | 5 | 6,2 |
| Groudon | 21,7 | 5,6 | 5,4 | 5,6 |
| Rayquaza | 40,1 | 6,8 | 5,7 | 6,2 |
| Zangoose | 55,1 | 9,2 | 7,4 | 8,9 |
| Cubone | 30,1 | 7,8 | 7,6 | 7,4 |
| Dragonite | 35,1 | 5,8 | 5 | 5,6 |
| Sneasel | 55,1 | 7,2 | 5,6 | 7,4 |
| Garchomp | 43,4 | 7,4 | 7,4 | 6,9 |
| Absol | 55,1 | 9,2 | 7 | 8,9 |
| Alakazam | 58,4 | 6,4 | 5,4 | 6,2 |
| Milotic | 56,7 | 9,6 | 7,4 | 8,9 |
| Gardevoir | 55,1 | 9,2 | 7,3 | 8,9 |
| Flygon | 43,4 | 7,4 | 7,4 | 6,9 |
| Arceus | 35,1 | 5,6 | 4,7 | 5,6 |
| Mimikyu | 55,1 | 9,2 | 7,3 | 8,9 |
| Tinkaton | 45,1 | 5,8 | 4,6 | 5,6 |
| Scizor | 38,4 | 7,2 | 6 | 7,4 |
| Darkrai | 38,4 | 6,4 | 5 | 6,2 |
| Aggron | 55,1 | 9,2 | 7,4 | 8,9 |
| Ampharos | 38,3 | 5,6 | 5 | 5,6 |
| Haxorus | 51,7 | 8,6 | 7,4 | 8,2 |
| Skarmory | 56,7 | 9,6 | 7,4 | 8,9 |
| Steelix | 46,7 | 7,8 | 7,4 | 7,4 |
| Zygarde | 43,4 | 7,4 | 7,4 | 6,9 |
| Giratina | 51,7 | 8,6 | 7,7 | 8,2 |
| Weavile | 55,1 | 9,2 | 7 | 8,9 |
| Blaziken | 43,4 | 7,2 | 5,6 | 7,4 |
| Braixen | 55,1 | 9,2 | 7,4 | 8,9 |
| **Mediana de DPS** | 45,1 | 7,4 | 6,2 | 7,4 |

## Entei

Tipos: **Fire** · HP 175 · Atk 135 · Def 110 · SpA 105 · SpD 100 · Vel 115

| Rival | Básica: Colmillo Ígneo<br>Fire · Fís · Pot 60 · CD 0,65 s | Habilidad 1: Envite Volcánico<br>Fire · Fís · Pot 68 · CD 5,5 s | Habilidad 2: Aliento Ígneo<br>Fire · Esp · Pot 60 · CD 6,5 s | Definitiva: Erupción Volcánica<br>Fire · Fís · Pot 120 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 70,9 | 9,5 | 4,8 | 6,6 |
| Charmander | 74 | 10 | 5,4 | 6,9 |
| Squirtle | 55,4 | 7,3 | 4,8 | 5,1 |
| Pikachu | 75,5 | 10 | 5,5 | 6,9 |
| Gengar | 67,8 | 9,1 | 4,5 | 6,3 |
| Voltorb | 66,3 | 8,9 | 4,8 | 6,1 |
| Eevee | 77 | 10,2 | 4,9 | 7,1 |
| Donphan | 38,5 | 5,1 | 5,2 | 3,6 |
| Lucario | 58,5 | 8 | 4,8 | 5,4 |
| Greninja | 55,4 | 7,3 | 4 | 5,1 |
| Mewtwo | 49,3 | 6,6 | 3,9 | 4,6 |
| Mew | 46,2 | 6,4 | 3,8 | 4,3 |
| Onix | 26,2 | 3,5 | 4,9 | 2,4 |
| Scyther | 55,4 | 7,3 | 4,3 | 5,2 |
| Gyarados | 53,9 | 7,1 | 3,4 | 4,9 |
| Tyranitar | 38,5 | 5,3 | 3,4 | 3,6 |
| Articuno | 46,2 | 6,2 | 2,9 | 4,3 |
| Zapdos | 50,8 | 6,9 | 3,9 | 4,7 |
| Moltres | 47,8 | 6,6 | 3,7 | 4,4 |
| Raikou | 57 | 7,7 | 3,8 | 5,3 |
| Suicune | 40,1 | 5,3 | 3,5 | 3,7 |
| Lugia | 37 | 4,7 | 2,3 | 3,4 |
| Ho-Oh | 47,8 | 6,6 | 2,3 | 4,4 |
| Celebi | 43,1 | 5,8 | 3,5 | 3,9 |
| Kyogre | 53,9 | 7,1 | 3,2 | 4,9 |
| Groudon | 35,4 | 4,6 | 3,9 | 3,1 |
| Rayquaza | 47,8 | 6,6 | 3,7 | 4,4 |
| Zangoose | 67,8 | 9,1 | 5,2 | 6,3 |
| Cubone | 43,1 | 5,8 | 5,4 | 4 |
| Dragonite | 40,1 | 5,5 | 3,4 | 3,8 |
| Sneasel | 70,9 | 9,5 | 4,3 | 6,6 |
| Garchomp | 63,2 | 8,6 | 4,9 | 5,9 |
| Absol | 67,8 | 9,1 | 5,2 | 6,3 |
| Alakazam | 72,4 | 9,5 | 3,8 | 6,7 |
| Milotic | 63,2 | 8,6 | 4,9 | 5,9 |
| Gardevoir | 67,8 | 9,1 | 5,2 | 6,3 |
| Flygon | 63,2 | 8,6 | 4,9 | 5,9 |
| Arceus | 41,6 | 5,6 | 3,4 | 3,8 |
| Mimikyu | 67,8 | 9,1 | 5,2 | 6,3 |
| Tinkaton | 57 | 7,7 | 3,7 | 5,4 |
| Scizor | 47,8 | 6,6 | 4,5 | 4,5 |
| Darkrai | 46,2 | 6,4 | 3,8 | 4,3 |
| Aggron | 66,3 | 8,9 | 5,1 | 6,2 |
| Ampharos | 49,3 | 6,6 | 3,7 | 4,6 |
| Haxorus | 63,2 | 8,6 | 4,9 | 5,9 |
| Skarmory | 70,9 | 9,5 | 5,4 | 6,6 |
| Steelix | 70,9 | 9,5 | 5,4 | 6,6 |
| Zygarde | 63,2 | 8,6 | 4,9 | 5,9 |
| Giratina | 63,2 | 8,6 | 4,9 | 5,9 |
| Weavile | 70,9 | 9,5 | 5,4 | 6,6 |
| Blaziken | 50,8 | 6,7 | 3,9 | 4,7 |
| Braixen | 63,2 | 8,6 | 4,9 | 5,9 |
| **Mediana de DPS** | 56,2 | 7,5 | 4,5 | 5,3 |

## Suicune

Tipos: **Water** · HP 157 · Atk 95 · Def 127 · SpA 110 · SpD 115 · Vel 105

| Rival | Básica: Golpe Cuerpo<br>Normal · Fís · Pot 76 · CD 0,8 s | Habilidad 1: Chorro de Agua<br>Water · Esp · Pot 63 · CD 1,2 s | Habilidad 2: Rayo Hielo<br>Ice · Esp · Pot 82 · CD 7 s | Definitiva: Frío Polar<br>Ice · Esp · Pot 108 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 46,4 | 25,9 | 6,3 | 7,1 |
| Charmander | 55,1 | 35,1 | 6,7 | 7,8 |
| Squirtle | 41,3 | 28,4 | 6 | 7 |
| Pikachu | 52,6 | 32,6 | 7 | 8 |
| Gengar | 38,9 | 26,7 | 5,6 | 6,5 |
| Voltorb | 46,3 | 28,4 | 6,2 | 7 |
| Eevee | 53,9 | 29,2 | 6,3 | 7,3 |
| Donphan | 27,6 | 32,5 | 7 | 8 |
| Lucario | 37,6 | 27,5 | 5,6 | 6,5 |
| Greninja | 41,3 | 24,2 | 5,3 | 6 |
| Mewtwo | 33,8 | 22,5 | 5 | 5,6 |
| Mew | 32,6 | 21,7 | 4,7 | 5,4 |
| Onix | 18,8 | 34,2 | 7 | 8 |
| Scyther | 37,6 | 25 | 5,4 | 6,4 |
| Gyarados | 40,1 | 19,2 | 4,4 | 5 |
| Tyranitar | 27,5 | 21,7 | 4,6 | 5,1 |
| Articuno | 31,3 | 18,4 | 3,6 | 4,3 |
| Zapdos | 36,3 | 22,5 | 5,1 | 5,9 |
| Moltres | 35,1 | 25 | 5 | 5,8 |
| Raikou | 40,1 | 21,7 | 4,7 | 5,4 |
| Entei | 33,8 | 25,9 | 5 | 5,8 |
| Lugia | 26,3 | 14,2 | 3,3 | 3,8 |
| Ho-Oh | 36,3 | 15 | 3,3 | 3,6 |
| Celebi | 30 | 18,4 | 4,3 | 4,8 |
| Kyogre | 40,1 | 19,2 | 4,1 | 4,8 |
| Groudon | 23,8 | 23,4 | 5,1 | 5,9 |
| Rayquaza | 36,3 | 22,5 | 5,6 | 6,4 |
| Zangoose | 46,4 | 31,7 | 6,7 | 7,6 |
| Cubone | 30,1 | 32,6 | 7,1 | 8,3 |
| Dragonite | 30,1 | 19,2 | 5 | 5,6 |
| Sneasel | 46,4 | 25 | 5 | 5,8 |
| Garchomp | 46,4 | 30,9 | 7,3 | 8,4 |
| Absol | 46,4 | 31,7 | 6,7 | 7,6 |
| Alakazam | 50,1 | 21,7 | 4,7 | 5,4 |
| Milotic | 46,4 | 30 | 6,3 | 7,1 |
| Gardevoir | 46,4 | 31,7 | 6,7 | 7,6 |
| Flygon | 46,4 | 30,9 | 7,3 | 8,4 |
| Arceus | 30 | 20 | 4,1 | 4,8 |
| Mimikyu | 38,9 | 31,7 | 6,7 | 7,6 |
| Tinkaton | 36,3 | 20,8 | 4 | 4,6 |
| Scizor | 28,8 | 25 | 5 | 5,8 |
| Darkrai | 32,6 | 21,7 | 4,7 | 5,4 |
| Aggron | 41,4 | 32,5 | 6,3 | 7,1 |
| Ampharos | 33,8 | 20,9 | 4,6 | 5,1 |
| Haxorus | 46,4 | 30 | 7 | 8 |
| Skarmory | 43,9 | 31,7 | 6,6 | 7,5 |
| Steelix | 43,9 | 32,5 | 6,6 | 7,5 |
| Zygarde | 46,4 | 30,9 | 7,3 | 8,4 |
| Giratina | 38,9 | 30 | 7 | 8 |
| Weavile | 46,4 | 31,7 | 6,3 | 7,1 |
| Blaziken | 37,6 | 25,9 | 5 | 5,8 |
| Braixen | 46,4 | 32,5 | 6,3 | 7,1 |
| **Mediana de DPS** | 38,9 | 25,9 | 5,6 | 6,5 |

## Kyogre

Tipos: **Water** · HP 147 · Atk 118 · Def 96 · SpA 156 · SpD 121 · Vel 110

| Rival | Básica: Ráfaga Marina<br>Water · Esp · Pot 38 · CD 0,85 s | Habilidad 1: Remolino Marino<br>Water · Esp · Pot 27/s · CD 8 s | Habilidad 2: Aguas Curativas<br>Water · Esp · Pot 0 · CD 12 s | Definitiva: Pulso Primigenio<br>Water · Esp · Pot 106/s · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 30,6 | 5,3 | Estado | 4,6 |
| Charmander | 42,4 | 7 | Estado | 6,3 |
| Squirtle | 34,2 | 5,9 | Estado | 4,9 |
| Pikachu | 40 | 7 | Estado | 5,8 |
| Gengar | 31,8 | 5,3 | Estado | 4,6 |
| Voltorb | 34,2 | 5,9 | Estado | 4,9 |
| Eevee | 35,3 | 5,9 | Estado | 5,1 |
| Donphan | 38,9 | 6,5 | Estado | 5,8 |
| Lucario | 33 | 5,9 | Estado | 4,8 |
| Greninja | 29,5 | 4,6 | Estado | 4,3 |
| Mewtwo | 28,3 | 4,6 | Estado | 4 |
| Mew | 27,1 | 4,6 | Estado | 3,8 |
| Onix | 41,2 | 7,1 | Estado | 6 |
| Scyther | 30,6 | 5,3 | Estado | 4,4 |
| Gyarados | 23,6 | 3,4 | Estado | 3,4 |
| Tyranitar | 27,1 | 4 | Estado | 3,8 |
| Articuno | 20 | 3,4 | Estado | 3,1 |
| Zapdos | 28,3 | 4,6 | Estado | 4 |
| Moltres | 30,6 | 4,6 | Estado | 4,3 |
| Raikou | 27,1 | 4,6 | Estado | 3,8 |
| Entei | 31,8 | 5,3 | Estado | 4,5 |
| Suicune | 24,8 | 4 | Estado | 3,5 |
| Lugia | 16,5 | 2,8 | Estado | 2,4 |
| Ho-Oh | 17,6 | 2,8 | Estado | 2,9 |
| Celebi | 21,2 | 3,4 | Estado | 3 |
| Groudon | 29,5 | 4,6 | Estado | 4,1 |
| Rayquaza | 27,1 | 4 | Estado | 3,9 |
| Zangoose | 37,7 | 6,5 | Estado | 5,5 |
| Cubone | 40 | 6,5 | Estado | 5,9 |
| Dragonite | 23,6 | 3,4 | Estado | 3,4 |
| Sneasel | 30,6 | 5,3 | Estado | 4,4 |
| Garchomp | 36,5 | 5,9 | Estado | 5,4 |
| Absol | 37,7 | 6,5 | Estado | 5,5 |
| Alakazam | 27,1 | 4,6 | Estado | 3,8 |
| Milotic | 35,3 | 5,9 | Estado | 5,1 |
| Gardevoir | 37,7 | 6,5 | Estado | 5,5 |
| Flygon | 36,5 | 5,9 | Estado | 5,4 |
| Arceus | 24,8 | 4 | Estado | 3,3 |
| Mimikyu | 37,7 | 6,5 | Estado | 5,5 |
| Tinkaton | 24,8 | 4 | Estado | 3,5 |
| Scizor | 30,6 | 5,3 | Estado | 4,4 |
| Darkrai | 27,1 | 4,6 | Estado | 3,8 |
| Aggron | 38,9 | 6,5 | Estado | 5,8 |
| Ampharos | 25,9 | 4 | Estado | 3,6 |
| Haxorus | 35,3 | 5,9 | Estado | 5,1 |
| Skarmory | 37,7 | 6,5 | Estado | 5,5 |
| Steelix | 38,9 | 6,5 | Estado | 5,8 |
| Zygarde | 36,5 | 5,9 | Estado | 5,4 |
| Giratina | 35,3 | 5,9 | Estado | 5,1 |
| Weavile | 37,7 | 6,5 | Estado | 5,5 |
| Blaziken | 31,8 | 5,3 | Estado | 4,5 |
| Braixen | 38,9 | 6,5 | Estado | 5,8 |
| **Mediana de DPS** | 31,8 | 5,3 | — | 4,5 |

## Rayquaza

Tipos: **Dragon / Flying** · HP 173 · Atk 165 · Def 105 · SpA 165 · SpD 105 · Vel 115

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 50 · CD 0,7 s | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 70 · CD 6 s | Habilidad 2: Furia Dragón<br>Dragon · Esp · Pot 80 · CD 9 s | Definitiva: Ascenso Draco<br>Flying · Fís · Pot 120 · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 64,4 | 11 | 7,1 | 7 |
| Charmander | 74,4 | 12,2 | 8,6 | 7,9 |
| Squirtle | 54,4 | 9 | 7,6 | 5,8 |
| Pikachu | 71,5 | 10,9 | 8,3 | 7 |
| Gengar | 64,4 | 10,5 | 6,7 | 6,6 |
| Voltorb | 63 | 9,5 | 7,2 | 6,1 |
| Eevee | 72,9 | 11,9 | 7,5 | 7,6 |
| Donphan | 35,8 | 6 | 7,9 | 3,8 |
| Lucario | 50,1 | 8,3 | 6,7 | 5,5 |
| Greninja | 54,4 | 9 | 6,6 | 5,8 |
| Mewtwo | 47,2 | 7,7 | 5,7 | 4,8 |
| Mew | 44,3 | 7,3 | 5,6 | 4,6 |
| Onix | 25,8 | 4 | 7,9 | 2,6 |
| Scyther | 51,5 | 8,7 | 6,3 | 5,6 |
| Gyarados | 52,9 | 8,5 | 5,3 | 5,6 |
| Tyranitar | 38,6 | 6 | 5,3 | 3,9 |
| Articuno | 42,9 | 7 | 4,3 | 4,4 |
| Zapdos | 48,6 | 7,5 | 5,7 | 4,8 |
| Moltres | 48,6 | 7,8 | 6 | 5 |
| Raikou | 54,3 | 8,2 | 5,6 | 5,3 |
| Entei | 47,2 | 7,7 | 6,3 | 4,8 |
| Suicune | 40,1 | 6,5 | 5,6 | 4,2 |
| Lugia | 35,7 | 5,5 | 3,7 | 3,6 |
| Ho-Oh | 48,6 | 8 | 3,9 | 5 |
| Celebi | 38,6 | 6,5 | 4,9 | 4,3 |
| Kyogre | 52,9 | 8,5 | 5,3 | 5,6 |
| Groudon | 32,9 | 5,2 | 5,7 | 3,3 |
| Zangoose | 64,4 | 10,5 | 7,9 | 6,6 |
| Cubone | 41,5 | 6,5 | 8,1 | 4,3 |
| Dragonite | 42,9 | 6,5 | 5,6 | 4,3 |
| Sneasel | 64,4 | 10,5 | 6,3 | 6,6 |
| Garchomp | 67,3 | 10,5 | 8,2 | 6,6 |
| Absol | 64,4 | 10,5 | 7,9 | 6,6 |
| Alakazam | 68,7 | 11 | 5,6 | 7,1 |
| Milotic | 64,4 | 10,5 | 7,9 | 6,6 |
| Gardevoir | 54,3 | 10,5 | 6,7 | 6,6 |
| Flygon | 67,3 | 10,5 | 8,2 | 6,6 |
| Arceus | 38,6 | 6,3 | 4,9 | 4,1 |
| Mimikyu | 54,3 | 10,5 | 6,7 | 6,6 |
| Tinkaton | 41,5 | 8 | 4,1 | 5,2 |
| Scizor | 40,1 | 6,8 | 6 | 4,4 |
| Darkrai | 44,3 | 7,3 | 5,6 | 4,6 |
| Aggron | 60,1 | 9,3 | 7,5 | 6 |
| Ampharos | 47,2 | 7,2 | 5,3 | 4,6 |
| Haxorus | 67,3 | 10,5 | 8,2 | 6,6 |
| Skarmory | 60,1 | 9,8 | 7,5 | 6,3 |
| Steelix | 60,1 | 9,8 | 7,5 | 6,3 |
| Zygarde | 67,3 | 10,5 | 8,2 | 6,6 |
| Giratina | 67,3 | 10,5 | 8,2 | 6,6 |
| Weavile | 64,4 | 10,5 | 7,9 | 6,6 |
| Blaziken | 51,5 | 8,7 | 6,3 | 5,6 |
| Braixen | 64,4 | 10,5 | 7,9 | 6,6 |
| **Mediana de DPS** | 53,6 | 8,7 | 6,6 | 5,6 |

## Arceus

Tipos: **Normal** · HP 195 · Atk 140 · Def 130 · SpA 140 · SpD 130 · Vel 120

| Rival | Básica: Golpe Divino<br>Normal · Fís · Pot 50 · CD 0,7 s | Habilidad 1: Tierra Viva<br>Ground · Esp · Pot 70 · CD 7 s | Habilidad 2: Barrera Divina<br>Normal · Estado · Pot — · CD 11 s | Definitiva: Sentencia<br>Normal · Esp · Pot 120 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 54,3 | 6,3 | Estado | 8,9 |
| Charmander | 64,4 | 8,2 | Estado | 10,8 |
| Squirtle | 47,2 | 7 | Estado | 9,7 |
| Pikachu | 60,1 | 7,9 | Estado | 10,6 |
| Gengar | 45,8 | 6,4 | Estado | 7,1 |
| Voltorb | 52,9 | 7 | Estado | 9,1 |
| Eevee | 63 | 6,9 | Estado | 9,5 |
| Donphan | 32,9 | 7,2 | Estado | 10 |
| Lucario | 42,9 | 6,7 | Estado | 8,5 |
| Greninja | 47,2 | 6 | Estado | 8,5 |
| Mewtwo | 40,1 | 5,3 | Estado | 7,3 |
| Mew | 37,2 | 5,1 | Estado | 7,1 |
| Onix | 20 | 7,4 | Estado | 9,5 |
| Scyther | 42,9 | 4,7 | Estado | 8 |
| Gyarados | 45,8 | 4 | Estado | 6,7 |
| Tyranitar | 31,5 | 5 | Estado | 6,3 |
| Articuno | 35,8 | 3,3 | Estado | 5,6 |
| Zapdos | 41,5 | 4,7 | Estado | 7,3 |
| Moltres | 41,5 | 4,9 | Estado | 7,7 |
| Raikou | 45,8 | 5,3 | Estado | 7,1 |
| Entei | 40,1 | 6,2 | Estado | 8 |
| Suicune | 35,7 | 5,1 | Estado | 7,1 |
| Lugia | 30,1 | 2,9 | Estado | 4,7 |
| Ho-Oh | 41,5 | 3,1 | Estado | 4,9 |
| Celebi | 34,3 | 4,1 | Estado | 6,1 |
| Kyogre | 45,8 | 4,9 | Estado | 6,7 |
| Groudon | 27,3 | 5,3 | Estado | 7,3 |
| Rayquaza | 41,5 | 4,7 | Estado | 7,7 |
| Zangoose | 54,3 | 7,2 | Estado | 10 |
| Cubone | 35,7 | 7,4 | Estado | 10,2 |
| Dragonite | 35,7 | 4 | Estado | 6,7 |
| Sneasel | 54,3 | 5,9 | Estado | 8 |
| Garchomp | 54,3 | 7,2 | Estado | 10 |
| Absol | 54,3 | 7,2 | Estado | 10 |
| Alakazam | 57,3 | 5,1 | Estado | 7,1 |
| Milotic | 54,3 | 7,2 | Estado | 10 |
| Gardevoir | 54,3 | 7,2 | Estado | 10 |
| Flygon | 54,3 | 7,2 | Estado | 10 |
| Mimikyu | 45,8 | 7,2 | Estado | 8,5 |
| Tinkaton | 41,5 | 4,9 | Estado | 6,1 |
| Scizor | 32,9 | 5,7 | Estado | 7,6 |
| Darkrai | 37,2 | 5,1 | Estado | 7,1 |
| Aggron | 48,6 | 7,9 | Estado | 9 |
| Ampharos | 40,1 | 5 | Estado | 6,7 |
| Haxorus | 54,3 | 7,2 | Estado | 10 |
| Skarmory | 51,5 | 6,3 | Estado | 9,5 |
| Steelix | 51,5 | 7,4 | Estado | 9,5 |
| Zygarde | 54,3 | 7,2 | Estado | 10 |
| Giratina | 45,8 | 7,2 | Estado | 8,5 |
| Weavile | 54,3 | 7,2 | Estado | 10 |
| Blaziken | 42,9 | 6,2 | Estado | 8 |
| Braixen | 54,3 | 7,4 | Estado | 10 |
| **Mediana de DPS** | 45,8 | 6,2 | — | 8,2 |

## Darkrai

Tipos: **Dark** · HP 155 · Atk 90 · Def 115 · SpA 155 · SpD 115 · Vel 145

| Rival | Básica: Pulso Umbrío<br>Dark · Esp · Pot 48 · CD 0,62 s | Habilidad 1: Foso Oscuro<br>Dark · Esp · Pot 0 · CD 10 s | Habilidad 2: Come Sueños<br>Dark · Esp · Pot 82 · CD 7,5 s | Definitiva: Pesadilla Eterna<br>Dark · Esp · Pot 115 · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 58,1 | Estado | 8,2 | 5,4 |
| Charmander | 71,1 | Estado | 9,9 | 6,4 |
| Squirtle | 61,4 | Estado | 8,7 | 5,7 |
| Pikachu | 69,5 | Estado | 9,6 | 6,3 |
| Gengar | 56,5 | Estado | 7,9 | 5,3 |
| Voltorb | 59,7 | Estado | 8,4 | 5,5 |
| Eevee | 61,4 | Estado | 8,6 | 5,6 |
| Donphan | 63,1 | Estado | 9,1 | 6 |
| Lucario | 54,9 | Estado | 7,6 | 5,1 |
| Greninja | 51,7 | Estado | 7,2 | 4,7 |
| Mewtwo | 48,5 | Estado | 6,9 | 4,6 |
| Mew | 46,8 | Estado | 6,7 | 4,4 |
| Onix | 63,1 | Estado | 9,1 | 6 |
| Scyther | 51,7 | Estado | 7,2 | 4,8 |
| Gyarados | 43,6 | Estado | 6,1 | 4 |
| Tyranitar | 40,4 | Estado | 5,7 | 3,8 |
| Articuno | 37,2 | Estado | 5,1 | 3,3 |
| Zapdos | 46,8 | Estado | 6,7 | 4,4 |
| Moltres | 50,1 | Estado | 6,9 | 4,6 |
| Raikou | 45,2 | Estado | 6,4 | 4,2 |
| Entei | 51,7 | Estado | 7,2 | 4,8 |
| Suicune | 45,2 | Estado | 6,4 | 4,2 |
| Lugia | 29,1 | Estado | 4,4 | 2,9 |
| Ho-Oh | 30,8 | Estado | 4,4 | 2,9 |
| Celebi | 41,9 | Estado | 5,9 | 3,8 |
| Kyogre | 43,6 | Estado | 6,1 | 4 |
| Groudon | 46,8 | Estado | 6,7 | 4,4 |
| Rayquaza | 50,1 | Estado | 6,9 | 4,6 |
| Zangoose | 63,1 | Estado | 9,1 | 6 |
| Cubone | 64,7 | Estado | 9,4 | 6,1 |
| Dragonite | 43,6 | Estado | 6,1 | 4 |
| Sneasel | 48,5 | Estado | 6,8 | 4,6 |
| Garchomp | 63,1 | Estado | 9,1 | 6 |
| Absol | 59,8 | Estado | 8,6 | 5,7 |
| Alakazam | 46,8 | Estado | 6,7 | 4,4 |
| Milotic | 63,1 | Estado | 9,1 | 6 |
| Gardevoir | 61,5 | Estado | 9 | 6 |
| Flygon | 63,1 | Estado | 9,1 | 6 |
| Arceus | 40,4 | Estado | 5,7 | 3,7 |
| Mimikyu | 61,5 | Estado | 9 | 6 |
| Tinkaton | 38,8 | Estado | 5,5 | 3,6 |
| Scizor | 51,7 | Estado | 7,2 | 4,8 |
| Aggron | 63,1 | Estado | 9,1 | 6 |
| Ampharos | 43,6 | Estado | 6,1 | 4 |
| Haxorus | 63,1 | Estado | 9,1 | 6 |
| Skarmory | 63,1 | Estado | 9,1 | 6 |
| Steelix | 63,1 | Estado | 9,1 | 6 |
| Zygarde | 63,1 | Estado | 9,1 | 6 |
| Giratina | 64,8 | Estado | 9,5 | 6,3 |
| Weavile | 59,8 | Estado | 8,6 | 5,7 |
| Blaziken | 48,5 | Estado | 6,8 | 4,6 |
| Braixen | 63,1 | Estado | 9,1 | 6 |
| **Mediana de DPS** | 53,3 | — | 7,4 | 4,9 |

## Tinkaton

Tipos: **Fairy / Steel** · HP 160 · Atk 115 · Def 97 · SpA 70 · SpD 125 · Vel 114

| Rival | Básica: Martillazo<br>Steel · Fís · Pot 55 · CD 0,7 s | Habilidad 1: Carantoña<br>Fairy · Fís · Pot 60 · CD 5,5 s | Habilidad 2: Giro Vil<br>Dark · Fís · Pot 50 · CD 5 s | Definitiva: Martillo Gigatón<br>Steel · Fís · Pot 165 · CD 10 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 48,6 | 6,4 | 6 | 10,2 |
| Charmander | 53 | 7,5 | 7,2 | 11,3 |
| Squirtle | 40,1 | 6 | 5,2 | 8,4 |
| Pikachu | 51,5 | 7,7 | 6,8 | 10,7 |
| Gengar | 48,6 | 6,4 | 6,2 | 10,2 |
| Voltorb | 44,3 | 6,7 | 5,8 | 9,4 |
| Eevee | 54,4 | 7,8 | 7 | 11,6 |
| Donphan | 27,3 | 4 | 3,6 | 5,8 |
| Lucario | 37,2 | 5,5 | 4,6 | 8 |
| Greninja | 40,1 | 6,2 | 4,8 | 8,4 |
| Mewtwo | 35,8 | 4,9 | 4,8 | 7,4 |
| Mew | 35,7 | 4,7 | 4,6 | 7,1 |
| Onix | 20 | 2,7 | 2,4 | 4,4 |
| Scyther | 38,6 | 5,5 | 4,8 | 8,1 |
| Gyarados | 37,2 | 5,6 | 5 | 8 |
| Tyranitar | 32,9 | 4,6 | 3,6 | 6,7 |
| Articuno | 35,8 | 4,6 | 4,2 | 7,1 |
| Zapdos | 34,3 | 5,1 | 4,8 | 7,3 |
| Moltres | 34,3 | 4,7 | 4,6 | 7,3 |
| Raikou | 38,6 | 5,6 | 5 | 8,1 |
| Entei | 32,9 | 4,6 | 4,6 | 7 |
| Suicune | 28,6 | 4,4 | 3,8 | 6 |
| Lugia | 25,8 | 3,8 | 3,2 | 5,4 |
| Ho-Oh | 34,3 | 4,7 | 4,8 | 7,3 |
| Celebi | 31,5 | 4,4 | 3,8 | 6,4 |
| Kyogre | 37,2 | 5,6 | 5 | 8 |
| Groudon | 24,3 | 3,3 | 3 | 5,1 |
| Rayquaza | 37,2 | 5,3 | 4,8 | 7,7 |
| Zangoose | 48,6 | 6,7 | 6 | 10,2 |
| Cubone | 32,9 | 4,5 | 4 | 6,5 |
| Dragonite | 32,9 | 4,7 | 4 | 6,5 |
| Sneasel | 50,1 | 6,9 | 5,6 | 10,7 |
| Garchomp | 48,6 | 6,9 | 6 | 10,2 |
| Absol | 48,6 | 6,9 | 5,6 | 10,2 |
| Alakazam | 52,9 | 7,1 | 6,6 | 10,9 |
| Milotic | 45,8 | 6,7 | 6 | 9,6 |
| Gardevoir | 50,1 | 6,7 | 5,8 | 10,7 |
| Flygon | 48,6 | 6,9 | 6 | 10,2 |
| Arceus | 31,5 | 4,4 | 3,8 | 6,4 |
| Mimikyu | 50,1 | 6,7 | 5,8 | 10,7 |
| Scizor | 31,5 | 4,2 | 4,2 | 6,4 |
| Darkrai | 35,7 | 4,9 | 4 | 7,1 |
| Aggron | 47,2 | 6,4 | 6 | 10,1 |
| Ampharos | 32,9 | 4,9 | 4,6 | 7 |
| Haxorus | 48,6 | 6,9 | 6 | 10,2 |
| Skarmory | 45,8 | 6,4 | 6 | 9,6 |
| Steelix | 45,8 | 6,4 | 6 | 9,6 |
| Zygarde | 48,6 | 6,9 | 6 | 10,2 |
| Giratina | 48,6 | 6,9 | 6,2 | 10,2 |
| Weavile | 50,1 | 6,9 | 5,6 | 10,7 |
| Blaziken | 35,8 | 5,3 | 4,4 | 7,6 |
| Braixen | 45,8 | 6,4 | 6 | 9,6 |
| **Mediana de DPS** | 38,6 | 5,6 | 5 | 8,1 |

## DPS por habilidad contra un objetivo neutro

Objetivo sin tipos y con 100 en todas las estadísticas: sirve para comparar la potencia bruta de cada habilidad sin que el matchup de tipos distorsione el resultado. STAB incluido.

| Pokémon | Básica | Habilidad 1 | Habilidad 2 | Definitiva | DPS sostenido |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pikachu | Chispazo 72,2 | Ataque Rápido 5,3 | Impactrueno 35,4 | Rayo 7,3 | 120,1 |
| Alakazam | Psicorrayo 50,1 | Hipnosis — | Onda Vasta 9,1 | Premonición 5,3 | 64,5 |
| Voltorb | Chispa 48,2 | Rollout 6 | Onda Trueno — | Explosión 6,6 | 60,7 |
| Cubone | Hueso Palo 51,7 | Huesomerang 3,8 | Golpe Cabeza 5,6 | Terremoto 4,2 | 65,3 |
| Gengar | Lengüetazo 21,4 | Bola Sombra 5,7 | Bomba Lodo 3 | Come Sueños 4,2 | 34,3 |
| Bulbasaur | Látigo Cepa 96,2 | Drenadoras — | Hoja Afilada 13,7 | Lluevehojas 7,2 | 117,1 |
| Charmander | Ascuas 100 | Giro Fuego 5,3 | Lanzallamas 7,3 | Anillo Ígneo 4,5 | 117,1 |
| Squirtle | Pistola Agua 88,2 | Refugio — | Rayo Burbuja 14,5 | Hidrobomba 6,3 | 108,9 |
| Lucario | Garra Metal 64,1 | Velocidad Extrema 5,5 | Esfera Aura 10 | Combate Cercano 7,3 | 86,9 |
| Greninja | Shuriken de Agua 35,4 | Tajo Umbrío 22,9 | Sombra Vil 3,6 | Pulso Umbrío 4,6 | 66,5 |
| Articuno | Golpe Ala 45,5 | Rayo Hielo 5,7 | Viento Gélido 3,4 | Ventisca 3,3 | 58 |
| Zapdos | Pico Taladro 48,4 | Onda Trueno 3 | Descarga 5,9 | Trueno 10 | 67,3 |
| Moltres | Ataque Aéreo 52,8 | Tajo Aéreo 10,9 | Onda Ígnea 4,1 | Ataque Celeste 3,6 | 71,4 |
| Dragonite | Garra Dragón 45,8 | Vuelo Dragón 7,8 | Pulso Dragón 4,1 | Enfado 8,3 | 66,1 |
| Ampharos | Impactrueno 29,5 | Onda Trueno — | Pantalla de Luz — | Electrocañón 8,5 | 37,9 |
| Scizor | Puño Bala 55,1 | Ida y Vuelta 6 | Respiro — | Tijera X 6 | 67,1 |
| Sneasel | Garra Umbría 56,6 | Canto Helado 7,2 | Golpe Bajo 6,2 | Tajo Gélido 5 | 74,9 |
| Mewtwo | Telequinesis 50,1 | Barrera Psíquica — | Psíquico 8,6 | Psicoataque 9,4 | 68,1 |
| Mew | Golpe Psíquico 80,1 | Agilidad — | Premonición 4,2 | Recuperación — | 84,3 |
| Scyther | Golpe Furia 72,6 | Corte Aéreo 5,2 | Danza Espada — | Tijera X 5,6 | 83,4 |
| Donphan | Cornada 47,1 | Giro Rápido 4,2 | Rodada 9,5 | Giga Impacto 10,5 | 71,3 |
| Tyranitar | Triturar 38,9 | Avalancha 7,4 | Terremoto 3 | Roca Afilada 4,9 | 54,2 |
| Onix | Atadura 38,6 | Lanzarrocas 10,3 | Excavar 5,6 | Fisura 5,3 | 59,9 |
| Groudon | Cuchillada 53,4 | Terremoto 3 | Avalancha 7,8 | Filo del Abismo 4,5 | 68,7 |
| Celebi | Hoja Mágica 42,9 | Rayo Solar 8,7 | Deseo — | Futuro Siniestro 5,6 | 57,3 |
| Blaziken | Patada Ígnea 52,4 | Nitrocarga 6,4 | Gancho Cielo 7,9 | Envite Ígneo 5,4 | 72 |
| Lugia | Onda Mental 31,3 | Marea 3,6 | Ciclón 11,8 | Aerochorro 3,6 | 50,1 |
| Ho-Oh | Golpe Ala 65,5 | Pájaro Osado 10,9 | Recuperación — | Fuego Sagrado 14,7 | 91,1 |
| Gyarados | Acua Cola 50,1 | Cascada 8 | Triturar 8,5 | Dragoaliento 5,6 | 72,2 |
| Raikou | Colmillo Rayo 43,4 | Voltiocambio 7,2 | Alarido 6 | Tormenta Eléctrica 7,4 | 64,1 |
| Entei | Colmillo Ígneo 53,9 | Envite Volcánico 7,1 | Aliento Ígneo 4,2 | Erupción Volcánica 5 | 70,2 |
| Suicune | Golpe Cuerpo 37,6 | Chorro de Agua 25 | Rayo Hielo 5,3 | Frío Polar 6,1 | 74 |
| Kyogre | Ráfaga Marina 30,6 | Remolino Marino 5,3 | Aguas Curativas — | Pulso Primigenio 4,4 | 40,3 |
| Rayquaza | Garra Dragón 51,5 | Vuelo Dragón 8,3 | Furia Dragón 6,3 | Ascenso Draco 5,4 | 71,6 |
| Arceus | Golpe Divino 42,9 | Tierra Viva 5,9 | Barrera Divina — | Sentencia 8 | 56,8 |
| Darkrai | Pulso Umbrío 51,7 | Foso Oscuro — | Come Sueños 7,2 | Pesadilla Eterna 4,8 | 63,7 |
| Tinkaton | Martillazo 38,6 | Carantoña 5,5 | Giro Vil 4,8 | Martillo Gigatón 8,1 | 57 |

**DPS sostenido** es la suma del DPS de las cuatro habilidades contra el objetivo neutro. Supone que se pueden encadenar sin solaparse; el bloqueo global de casteo hace que el valor real sea algo menor.

Atacantes con moveset asignado: **37** de 53 especies del roster.
