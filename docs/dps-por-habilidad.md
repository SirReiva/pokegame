# Daño por segundo por Pokémon y habilidad

> Generado automáticamente por `node scripts/generate-damage-matrix.mjs` a partir de `abilities.ts`, `pokedex.ts`, `combat.ts`, `typeChart.ts` y el manifiesto de sprites. No editar a mano.

## Cómo leer las tablas

- **Agrupación**: una sección por Pokémon atacante y una fila por rival. Cada columna es uno de sus cuatro ataques.
- **Celda**: daño esperado por segundo (`daño de un lanzamiento / cooldown`). La efectividad de cada celda está en [`tabla-danos-por-ataque.md`](tabla-danos-por-ataque.md).
- **Cooldown**: es el valor de la definición de la habilidad y empieza al iniciar el lanzamiento. El DPS no descuenta el `startup`, el `active`, el `recovery` ni el tiempo de movimiento entre ataques, así que es una **cota superior**.
- **Daño esperado**: nivel 50, IV 31, EV 0, naturaleza neutra, sin buffs, random medio 0,925. STAB ×1,05 incluido.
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
- [Gardevoir](#gardevoir)

## Pikachu

Tipos: **Electric** · HP 137 · Atk 81 · Def 72 · SpA 78 · SpD 76 · Vel 110

| Rival | Básica: Chispazo<br>Electric · Esp · Pot 59 · CD 0,25 s | Habilidad 1: Ataque Rápido<br>Normal · Fís · Pot 65 · CD 4 s | Habilidad 2: Impactrueno<br>Electric · Esp · Pot 101 · CD 0,82 s | Definitiva: Rayo<br>Electric · Esp · Pot 172 · CD 7 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 84 | 6,8 | 43,9 | 8,6 |
| Charmander | 108 | 7,8 | 56,1 | 11 |
| Squirtle | 104 | 6 | 51,2 | 10,3 |
| Gengar | 88 | 5,5 | 43,9 | 8,7 |
| Voltorb | 88 | 6 | 43,9 | 8,9 |
| Eevee | 96 | 8 | 47,6 | 9,7 |
| Donphan | 84 | 4 | 43,9 | 8,7 |
| Lucario | 92 | 5,5 | 46,3 | 9,1 |
| Greninja | 92 | 6 | 45,1 | 9 |
| Mewtwo | 72 | 5,3 | 37,8 | 7,4 |
| Mew | 68 | 5 | 36,6 | 7,3 |
| Onix | 84 | 2,8 | 43,9 | 8,7 |
| Scyther | 88 | 5,5 | 42,7 | 8,6 |
| Gyarados | 68 | 6 | 36,6 | 7,7 |
| Tyranitar | 64 | 4 | 34,1 | 7 |
| Articuno | 52 | 4,8 | 30,5 | 5,7 |
| Zapdos | 68 | 5,5 | 36,6 | 7,3 |
| Moltres | 76 | 5,3 | 41,5 | 8,1 |
| Raikou | 64 | 6 | 34,1 | 6,9 |
| Entei | 84 | 5,3 | 41,5 | 8,3 |
| Suicune | 68 | 4,5 | 37,8 | 7,6 |
| Lugia | 48 | 3,8 | 23,2 | 4,9 |
| Ho-Oh | 48 | 5,5 | 28 | 5,1 |
| Celebi | 56 | 4,3 | 29,3 | 5,9 |
| Kyogre | 64 | 6 | 35,4 | 7,1 |
| Groudon | 60 | 3,5 | 31,7 | 6,3 |
| Rayquaza | 72 | 5,5 | 39 | 7,7 |
| Zangoose | 100 | 6,8 | 52,4 | 10,3 |
| Cubone | 84 | 4,5 | 45,1 | 8,9 |
| Dragonite | 60 | 4,5 | 32,9 | 6,9 |
| Sneasel | 84 | 6,8 | 41,5 | 8,3 |
| Garchomp | 80 | 6,8 | 41,5 | 8,3 |
| Absol | 100 | 6,8 | 52,4 | 10,3 |
| Alakazam | 68 | 6,3 | 36,6 | 7,3 |
| Milotic | 104 | 6,8 | 54,9 | 10,7 |
| Gardevoir | 56 | 6 | 30,5 | 6,1 |
| Flygon | 80 | 6,8 | 41,5 | 8,3 |
| Arceus | 60 | 4,3 | 31,7 | 6,4 |
| Mimikyu | 100 | 5,5 | 52,4 | 10,3 |
| Tinkaton | 64 | 5,3 | 32,9 | 6,7 |
| Scizor | 84 | 4,5 | 41,5 | 8,3 |
| Darkrai | 68 | 5 | 36,6 | 7,3 |
| Aggron | 100 | 6 | 52,4 | 10,3 |
| Ampharos | 60 | 5,3 | 31,7 | 6,6 |
| Haxorus | 92 | 6,8 | 48,8 | 9,7 |
| Skarmory | 104 | 6,3 | 54,9 | 10,7 |
| Steelix | 84 | 6,3 | 43,9 | 8,7 |
| Giratina | 92 | 5,5 | 48,8 | 9,7 |
| Weavile | 76 | 6,5 | 40,2 | 7,9 |
| Blaziken | 84 | 5,8 | 41,5 | 8,3 |
| Braixen | 100 | 6,8 | 52,4 | 10,3 |
| **Mediana de DPS** | 84 | 5,5 | 41,5 | 8,3 |

## Alakazam

Tipos: **Psychic** · HP 153 · Atk 70 · Def 86 · SpA 145 · SpD 115 · Vel 130

| Rival | Básica: Psicorrayo<br>Psychic · Esp · Pot 60 · CD 0,62 s | Habilidad 1: Hipnosis<br>Psychic · Esp · Pot 0 · CD 8 s | Habilidad 2: Onda Vasta<br>Fighting · Esp · Pot 112 · CD 6,5 s | Definitiva: Premonición<br>Psychic · Esp · Pot 140 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 71 | Estado | 10,8 | 6,7 |
| Charmander | 82,3 | Estado | 13,8 | 7,8 |
| Squirtle | 72,6 | Estado | 12,3 | 6,9 |
| Pikachu | 80,6 | Estado | 13,5 | 7,7 |
| Gengar | 64,5 | Estado | 8,8 | 6,4 |
| Voltorb | 69,4 | Estado | 11,7 | 6,6 |
| Eevee | 72,6 | Estado | 12,6 | 6,8 |
| Donphan | 75,8 | Estado | 12,9 | 7,3 |
| Lucario | 66,1 | Estado | 11,8 | 6,4 |
| Greninja | 51,6 | Estado | 11,2 | 5,1 |
| Mewtwo | 51,6 | Estado | 8,8 | 5 |
| Mew | 50 | Estado | 8,6 | 4,8 |
| Onix | 75,8 | Estado | 13,5 | 7,3 |
| Scyther | 61,3 | Estado | 9,2 | 5,9 |
| Gyarados | 50 | Estado | 8,2 | 4,9 |
| Tyranitar | 41,9 | Estado | 9,4 | 4,1 |
| Articuno | 41,9 | Estado | 7,1 | 4 |
| Zapdos | 54,8 | Estado | 8,8 | 5,3 |
| Moltres | 58,1 | Estado | 9,2 | 5,6 |
| Raikou | 53,2 | Estado | 9,1 | 5,1 |
| Entei | 61,3 | Estado | 10,3 | 5,9 |
| Suicune | 53,2 | Estado | 9,1 | 5,1 |
| Lugia | 33,9 | Estado | 5,4 | 3,2 |
| Ho-Oh | 38,7 | Estado | 5,8 | 3,5 |
| Celebi | 43,5 | Estado | 7,4 | 4,1 |
| Kyogre | 50 | Estado | 8,6 | 4,8 |
| Groudon | 54,8 | Estado | 9,4 | 5,3 |
| Rayquaza | 58,1 | Estado | 9,2 | 5,6 |
| Zangoose | 75,8 | Estado | 13,5 | 7,3 |
| Cubone | 79 | Estado | 13,2 | 7,5 |
| Dragonite | 50 | Estado | 8,2 | 4,9 |
| Sneasel | 51,6 | Estado | 11,2 | 4,9 |
| Garchomp | 75,8 | Estado | 12,9 | 7,3 |
| Absol | 62,9 | Estado | 13,5 | 6,1 |
| Milotic | 75,8 | Estado | 12,9 | 7,3 |
| Gardevoir | 41,9 | Estado | 6,8 | 4,1 |
| Flygon | 75,8 | Estado | 12,9 | 7,3 |
| Arceus | 46,8 | Estado | 8,2 | 4,5 |
| Mimikyu | 75,8 | Estado | 10,3 | 7,3 |
| Tinkaton | 45,2 | Estado | 8,2 | 4,4 |
| Scizor | 58,1 | Estado | 10,2 | 5,5 |
| Darkrai | 45,2 | Estado | 9,4 | 4,3 |
| Aggron | 71 | Estado | 14,2 | 6,9 |
| Ampharos | 50 | Estado | 8,6 | 4,9 |
| Haxorus | 75,8 | Estado | 12,9 | 7,3 |
| Skarmory | 71 | Estado | 12,8 | 6,9 |
| Steelix | 71 | Estado | 13,5 | 6,9 |
| Giratina | 75,8 | Estado | 10,9 | 7,3 |
| Weavile | 48,4 | Estado | 10,8 | 4,7 |
| Blaziken | 62,9 | Estado | 10,3 | 6,1 |
| Braixen | 75,8 | Estado | 12,9 | 7,3 |
| **Mediana de DPS** | 61,3 | — | 10,3 | 5,9 |

## Voltorb

Tipos: **Electric** · HP 151 · Atk 56 · Def 92 · SpA 85 · SpD 88 · Vel 120

| Rival | Básica: Chispa<br>Electric · Fís · Pot 120 · CD 0,52 s | Habilidad 1: Rollout<br>Normal · Fís · Pot 132 · CD 4,5 s | Habilidad 2: Onda Trueno<br>Electric · Esp · Pot 0 · CD 4 s | Definitiva: Explosión<br>Electric · Esp · Pot 244 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 65,4 | 8,4 | Estado | 8,5 |
| Charmander | 76,9 | 9,6 | Estado | 10,9 |
| Squirtle | 63,5 | 7,6 | Estado | 10,1 |
| Pikachu | 73,1 | 9,6 | Estado | 10,1 |
| Gengar | 69,2 | 7,1 | Estado | 8,5 |
| Eevee | 80,8 | 9,8 | Estado | 9,5 |
| Donphan | 34,6 | 5,1 | Estado | 8,6 |
| Lucario | 57,7 | 6,7 | Estado | 9 |
| Greninja | 63,5 | 7,6 | Estado | 8,8 |
| Mewtwo | 50 | 6,2 | Estado | 7,3 |
| Mew | 48,1 | 6 | Estado | 7 |
| Onix | 23,1 | 3,3 | Estado | 8,6 |
| Scyther | 55,8 | 6,7 | Estado | 8,5 |
| Gyarados | 63,5 | 7,1 | Estado | 7,5 |
| Tyranitar | 44,2 | 4,9 | Estado | 6,8 |
| Articuno | 50 | 5,8 | Estado | 5,8 |
| Zapdos | 51,9 | 6,4 | Estado | 7,2 |
| Moltres | 53,8 | 6,4 | Estado | 8,1 |
| Raikou | 55,8 | 7,3 | Estado | 6,6 |
| Entei | 50 | 6,2 | Estado | 8,2 |
| Suicune | 48,1 | 5,3 | Estado | 7,3 |
| Lugia | 36,5 | 4,7 | Estado | 4,8 |
| Ho-Oh | 55,8 | 6,4 | Estado | 5,1 |
| Celebi | 40,4 | 5,3 | Estado | 5,8 |
| Kyogre | 59,6 | 7,1 | Estado | 7 |
| Groudon | 28,8 | 4,4 | Estado | 6,2 |
| Rayquaza | 51,9 | 6,4 | Estado | 7,6 |
| Zangoose | 69,2 | 8,4 | Estado | 10,2 |
| Cubone | 38,5 | 5,6 | Estado | 8,7 |
| Dragonite | 44,2 | 5,6 | Estado | 6,7 |
| Sneasel | 69,2 | 8,4 | Estado | 8,2 |
| Garchomp | 55,8 | 8,4 | Estado | 8,2 |
| Absol | 69,2 | 8,4 | Estado | 10,2 |
| Alakazam | 65,4 | 8 | Estado | 7 |
| Milotic | 71,2 | 8,4 | Estado | 10,6 |
| Gardevoir | 61,5 | 7,8 | Estado | 6 |
| Flygon | 55,8 | 8,4 | Estado | 8,2 |
| Arceus | 44,2 | 5,3 | Estado | 6,3 |
| Mimikyu | 69,2 | 7,1 | Estado | 10,2 |
| Tinkaton | 57,7 | 6,7 | Estado | 6,5 |
| Scizor | 48,1 | 5,3 | Estado | 8,2 |
| Darkrai | 48,1 | 6 | Estado | 7 |
| Aggron | 69,2 | 7,6 | Estado | 10,2 |
| Ampharos | 46,2 | 6,2 | Estado | 6,5 |
| Haxorus | 65,4 | 8,4 | Estado | 9,6 |
| Skarmory | 71,2 | 8 | Estado | 10,6 |
| Steelix | 57,7 | 8 | Estado | 8,6 |
| Giratina | 65,4 | 7,1 | Estado | 9,6 |
| Weavile | 65,4 | 8,2 | Estado | 7,7 |
| Blaziken | 55,8 | 6,9 | Estado | 8,2 |
| Braixen | 69,2 | 8,4 | Estado | 10,2 |
| **Mediana de DPS** | 55,8 | 7,1 | — | 8,2 |

## Cubone

Tipos: **Ground** · HP 149 · Atk 100 · Def 125 · SpA 55 · SpD 78 · Vel 55

| Rival | Básica: Hueso Palo<br>Ground · Fís · Pot 98 · CD 0,62 s | Habilidad 1: Huesomerang<br>Ground · Fís · Pot 62 · CD 4,8 s | Habilidad 2: Golpe Cabeza<br>Normal · Fís · Pot 101 · CD 5,5 s | Definitiva: Terremoto<br>Ground · Fís · Pot 136 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 82,3 | 6,9 | 9,5 | 6,5 |
| Charmander | 96,8 | 7,9 | 10,5 | 7,7 |
| Squirtle | 74,2 | 6 | 8,4 | 5,8 |
| Pikachu | 96,8 | 7,9 | 10,5 | 7,7 |
| Gengar | 87,1 | 7,3 | 8 | 6,9 |
| Voltorb | 77,4 | 6,3 | 8,4 | 6,1 |
| Eevee | 96,8 | 7,9 | 10,9 | 7,6 |
| Donphan | 48,4 | 4 | 5,5 | 3,8 |
| Lucario | 74,2 | 6 | 7,5 | 5,8 |
| Greninja | 74,2 | 6 | 8,4 | 5,8 |
| Mewtwo | 61,3 | 5,2 | 6,9 | 4,8 |
| Mew | 59,7 | 5 | 6,7 | 4,6 |
| Onix | 38,7 | 2,7 | 3,6 | 2,8 |
| Scyther | 51,6 | 4,2 | 7,3 | 4,1 |
| Gyarados | 59,7 | 4,8 | 8 | 4,6 |
| Tyranitar | 54,8 | 4,6 | 5,6 | 4,4 |
| Articuno | 46,8 | 4 | 6,5 | 3,7 |
| Zapdos | 56,5 | 4,6 | 7,3 | 4,5 |
| Moltres | 54,8 | 4,6 | 7,1 | 4,5 |
| Raikou | 75,8 | 6 | 8 | 5,8 |
| Entei | 62,9 | 5,4 | 6,9 | 5 |
| Suicune | 53,2 | 4,6 | 6 | 4,3 |
| Lugia | 37,1 | 3,1 | 5,1 | 2,9 |
| Ho-Oh | 56,5 | 4,6 | 7,3 | 4,5 |
| Celebi | 50 | 4 | 6 | 3,9 |
| Kyogre | 71 | 5,8 | 8 | 5,5 |
| Groudon | 41,9 | 3,5 | 4,7 | 3,4 |
| Rayquaza | 54,8 | 4,4 | 7,3 | 4,2 |
| Zangoose | 83,9 | 7,1 | 9,5 | 6,6 |
| Dragonite | 45,2 | 3,8 | 6,2 | 3,5 |
| Sneasel | 83,9 | 7,1 | 9,5 | 6,6 |
| Garchomp | 83,9 | 7,1 | 9,5 | 6,6 |
| Absol | 83,9 | 7,1 | 9,5 | 6,6 |
| Alakazam | 80,6 | 6,5 | 8,9 | 6,2 |
| Milotic | 83,9 | 7,1 | 9,5 | 6,6 |
| Gardevoir | 75,8 | 6,3 | 8,5 | 5,9 |
| Flygon | 83,9 | 7,1 | 9,5 | 6,6 |
| Arceus | 53,2 | 4,4 | 6 | 4,2 |
| Mimikyu | 83,9 | 7,1 | 8 | 6,6 |
| Tinkaton | 74,2 | 6 | 7,3 | 5,7 |
| Scizor | 54,8 | 4,6 | 6,2 | 4,4 |
| Darkrai | 59,7 | 5 | 6,7 | 4,6 |
| Aggron | 91,9 | 7,7 | 8,4 | 7,3 |
| Ampharos | 62,9 | 5,4 | 6,9 | 5 |
| Haxorus | 83,9 | 7,1 | 9,5 | 6,6 |
| Skarmory | 74,2 | 6,3 | 8,9 | 5,9 |
| Steelix | 87,1 | 7,3 | 8,9 | 6,9 |
| Giratina | 83,9 | 7,1 | 8 | 6,6 |
| Weavile | 80,6 | 6,7 | 8,9 | 6,3 |
| Blaziken | 72,6 | 5,8 | 7,6 | 5,5 |
| Braixen | 87,1 | 7,3 | 9,5 | 6,9 |
| **Mediana de DPS** | 74,2 | 6 | 8 | 5,8 |

## Gengar

Tipos: **Ghost / Poison** · HP 131 · Atk 85 · Def 80 · SpA 142 · SpD 95 · Vel 130

| Rival | Básica: Lengüetazo<br>Ghost · Fís · Pot 42 · CD 0,7 s | Habilidad 1: Bola Sombra<br>Ghost · Esp · Pot 56 · CD 6 s | Habilidad 2: Bomba Lodo<br>Poison · Esp · Pot 20/s · CD 9 s | Definitiva: Come Sueños<br>Ghost · Esp · Pot 74 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 27,1 | 6,3 | 2,4 | 4,6 |
| Charmander | 31,4 | 7,8 | 4,1 | 5,5 |
| Squirtle | 24,3 | 6,7 | 3,6 | 4,9 |
| Pikachu | 31,4 | 7,7 | 4,1 | 5,4 |
| Voltorb | 24,3 | 6,3 | 3,6 | 4,6 |
| Eevee | 27,1 | 5,7 | 3,6 | 4,1 |
| Donphan | 17,1 | 7,2 | 3 | 5,1 |
| Lucario | 22,9 | 6,3 | 2,3 | 4,6 |
| Greninja | 22,9 | 5,7 | 3 | 4,1 |
| Mewtwo | 20 | 5,3 | 2,4 | 4 |
| Mew | 18,6 | 5,2 | 2,4 | 3,6 |
| Onix | 12,9 | 7,2 | 3 | 5,1 |
| Scyther | 21,4 | 5,7 | 3 | 4,2 |
| Gyarados | 22,9 | 4,8 | 2,4 | 3,5 |
| Tyranitar | 15,7 | 4,5 | 1,9 | 3,3 |
| Articuno | 18,6 | 4,2 | 1,9 | 2,8 |
| Zapdos | 20 | 5,2 | 2,4 | 3,8 |
| Moltres | 20 | 5,5 | 2,4 | 4 |
| Raikou | 22,9 | 5 | 2,4 | 3,5 |
| Entei | 20 | 5,7 | 3 | 4,2 |
| Suicune | 17,1 | 5 | 2,4 | 3,5 |
| Lugia | 15,7 | 3,7 | 1,3 | 2,5 |
| Ho-Oh | 20 | 3,7 | 1,3 | 2,5 |
| Celebi | 17,1 | 4,5 | 1,9 | 3,3 |
| Kyogre | 22,9 | 4,7 | 2,4 | 3,5 |
| Groudon | 14,3 | 5,2 | 1,9 | 3,8 |
| Rayquaza | 20 | 5,5 | 2,4 | 4 |
| Zangoose | 22,9 | 6 | 3,6 | 4,3 |
| Cubone | 17,1 | 7,3 | 3,6 | 5,3 |
| Dragonite | 17,1 | 4,8 | 2,4 | 3,5 |
| Sneasel | 25,7 | 5,3 | 3 | 3,9 |
| Garchomp | 27,1 | 7,2 | 3 | 5,1 |
| Absol | 25,7 | 6,7 | 3,6 | 4,8 |
| Alakazam | 25,7 | 5,2 | 2,4 | 3,6 |
| Milotic | 27,1 | 7,2 | 3,6 | 5,1 |
| Gardevoir | 24,3 | 4,3 | 1,9 | 3,2 |
| Flygon | 27,1 | 7,2 | 3 | 5,1 |
| Arceus | 14,3 | 3,7 | 1,9 | 2,6 |
| Mimikyu | 27,1 | 7,5 | 3 | 5,3 |
| Tinkaton | 22,9 | 4,5 | 1,3 | 3,3 |
| Scizor | 18,6 | 5,7 | 2,3 | 4,2 |
| Darkrai | 17,1 | 4,7 | 2,4 | 3,4 |
| Aggron | 27,1 | 7,2 | 2,4 | 5,1 |
| Ampharos | 20 | 4,8 | 2,4 | 3,5 |
| Haxorus | 27,1 | 7,2 | 3,6 | 5,1 |
| Skarmory | 27,1 | 7,2 | 2,9 | 5,1 |
| Steelix | 27,1 | 7,2 | 2,4 | 5,1 |
| Giratina | 27,1 | 7,5 | 3 | 5,3 |
| Weavile | 24,3 | 5,2 | 2,4 | 3,7 |
| Blaziken | 21,4 | 5,7 | 3 | 4,2 |
| Braixen | 27,1 | 7,2 | 3,6 | 5,1 |
| **Mediana de DPS** | 22,9 | 5,7 | 2,4 | 4,1 |

## Bulbasaur

Tipos: **Grass / Poison** · HP 141 · Atk 73 · Def 80 · SpA 98 · SpD 90 · Vel 65

| Rival | Básica: Látigo Cepa<br>Grass · Esp · Pot 55 · CD 0,25 s | Habilidad 1: Drenadoras<br>Grass · Fís · Pot 0 · CD 5 s | Habilidad 2: Hoja Afilada<br>Grass · Esp · Pot 135 · CD 3,8 s | Definitiva: Lluevehojas<br>Grass · Esp · Pot 202 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Charmander | 120 | Estado | 19,2 | 9,9 |
| Squirtle | 116 | Estado | 18,7 | 9,6 |
| Pikachu | 124 | Estado | 19,7 | 10,2 |
| Gengar | 92 | Estado | 15 | 7,7 |
| Voltorb | 104 | Estado | 17,1 | 8,7 |
| Eevee | 108 | Estado | 17,6 | 9,1 |
| Donphan | 120 | Estado | 19,5 | 10,1 |
| Lucario | 96 | Estado | 15,8 | 8,1 |
| Greninja | 104 | Estado | 16,1 | 8,5 |
| Mewtwo | 88 | Estado | 13,4 | 7 |
| Mew | 84 | Estado | 13,2 | 6,7 |
| Onix | 124 | Estado | 20,5 | 10,5 |
| Scyther | 84 | Estado | 13,4 | 7 |
| Gyarados | 72 | Estado | 12,4 | 6,4 |
| Tyranitar | 76 | Estado | 13,2 | 6,7 |
| Articuno | 60 | Estado | 9,7 | 5,1 |
| Zapdos | 80 | Estado | 12,6 | 6,6 |
| Moltres | 80 | Estado | 12,6 | 6,5 |
| Raikou | 84 | Estado | 13,2 | 6,7 |
| Entei | 88 | Estado | 14,2 | 7,4 |
| Suicune | 88 | Estado | 13,7 | 7 |
| Lugia | 48 | Estado | 8,2 | 4,3 |
| Ho-Oh | 48 | Estado | 8,2 | 4,2 |
| Celebi | 64 | Estado | 10,8 | 5,5 |
| Kyogre | 76 | Estado | 13,2 | 6,6 |
| Groudon | 92 | Estado | 13,9 | 7,3 |
| Rayquaza | 80 | Estado | 12,6 | 6,5 |
| Zangoose | 116 | Estado | 18,7 | 9,6 |
| Cubone | 124 | Estado | 20 | 10,4 |
| Dragonite | 68 | Estado | 11,3 | 5,8 |
| Sneasel | 96 | Estado | 15 | 7,8 |
| Garchomp | 112 | Estado | 18,4 | 9,5 |
| Absol | 116 | Estado | 18,7 | 9,6 |
| Alakazam | 84 | Estado | 13,2 | 6,7 |
| Milotic | 120 | Estado | 19,5 | 10,1 |
| Gardevoir | 68 | Estado | 11,3 | 5,8 |
| Flygon | 112 | Estado | 18,4 | 9,5 |
| Arceus | 72 | Estado | 11,6 | 6 |
| Mimikyu | 116 | Estado | 18,7 | 9,6 |
| Tinkaton | 68 | Estado | 11,3 | 5,8 |
| Scizor | 84 | Estado | 13,4 | 7 |
| Darkrai | 84 | Estado | 13,2 | 6,7 |
| Aggron | 112 | Estado | 18,4 | 9,5 |
| Ampharos | 76 | Estado | 12,6 | 6,5 |
| Haxorus | 108 | Estado | 17,6 | 9,1 |
| Skarmory | 104 | Estado | 16,8 | 8,6 |
| Steelix | 112 | Estado | 18,4 | 9,5 |
| Giratina | 108 | Estado | 17,6 | 9,1 |
| Weavile | 92 | Estado | 14,2 | 7,3 |
| Blaziken | 88 | Estado | 14,2 | 7,4 |
| Braixen | 108 | Estado | 17,6 | 9,1 |
| **Mediana de DPS** | 92 | — | 14,2 | 7,4 |

## Charmander

Tipos: **Fire** · HP 127 · Atk 76 · Def 72 · SpA 87 · SpD 74 · Vel 85

| Rival | Básica: Ascuas<br>Fire · Esp · Pot 70 · CD 0,25 s | Habilidad 1: Giro Fuego<br>Fire · Esp · Pot 43/s · CD 6 s | Habilidad 2: Lanzallamas<br>Fire · Esp · Pot 120 · CD 5,8 s | Definitiva: Anillo Ígneo<br>Fire · Esp · Pot 155 · CD 12 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 120 | 6,3 | 9,1 | 5,6 |
| Squirtle | 116 | 5,3 | 8,6 | 5,4 |
| Pikachu | 140 | 7,3 | 10,2 | 6,4 |
| Gengar | 112 | 5,3 | 8,3 | 5,1 |
| Voltorb | 120 | 6,3 | 8,8 | 5,5 |
| Eevee | 124 | 6,3 | 9,1 | 5,7 |
| Donphan | 132 | 7,3 | 9,7 | 6,1 |
| Lucario | 120 | 6,3 | 9,1 | 5,6 |
| Greninja | 100 | 4,3 | 7,6 | 4,8 |
| Mewtwo | 100 | 4,3 | 6,9 | 4,3 |
| Mew | 96 | 4,3 | 6,6 | 4,3 |
| Onix | 124 | 6,3 | 9,1 | 5,8 |
| Scyther | 108 | 5,3 | 8,1 | 5 |
| Gyarados | 84 | 3,3 | 6,2 | 3,8 |
| Tyranitar | 84 | 3,3 | 6,2 | 3,8 |
| Articuno | 72 | 3,3 | 5,5 | 3,3 |
| Zapdos | 100 | 4,3 | 6,9 | 4,3 |
| Moltres | 92 | 4,3 | 6,9 | 4,3 |
| Raikou | 96 | 4,3 | 6,6 | 4,3 |
| Entei | 96 | 4,3 | 7,2 | 4,6 |
| Suicune | 88 | 3,3 | 6,2 | 4 |
| Lugia | 60 | 2,3 | 4,5 | 2,8 |
| Ho-Oh | 60 | 1,3 | 4,3 | 2,8 |
| Celebi | 88 | 3,3 | 6 | 3,8 |
| Kyogre | 84 | 3,3 | 6 | 3,8 |
| Groudon | 100 | 4,3 | 6,9 | 4,3 |
| Rayquaza | 92 | 4,3 | 6,9 | 4,3 |
| Zangoose | 132 | 7,3 | 9,7 | 6,1 |
| Cubone | 136 | 7,3 | 9,8 | 6,3 |
| Dragonite | 84 | 3,3 | 6,2 | 3,8 |
| Sneasel | 108 | 5,3 | 8,1 | 5 |
| Garchomp | 124 | 6,3 | 9,1 | 5,8 |
| Absol | 132 | 7,3 | 9,7 | 6,1 |
| Alakazam | 96 | 4,3 | 6,6 | 4,3 |
| Milotic | 124 | 6,3 | 9,1 | 5,8 |
| Gardevoir | 76 | 3,3 | 5,9 | 3,6 |
| Flygon | 124 | 6,3 | 9,1 | 5,8 |
| Arceus | 84 | 4,3 | 6 | 3,8 |
| Mimikyu | 132 | 7,3 | 9,7 | 6,1 |
| Tinkaton | 92 | 4,3 | 6,4 | 4,1 |
| Scizor | 112 | 5,3 | 8,4 | 5,3 |
| Darkrai | 96 | 4,3 | 6,6 | 4,3 |
| Aggron | 128 | 6,3 | 9,5 | 6 |
| Ampharos | 92 | 4,3 | 6,6 | 4,1 |
| Haxorus | 124 | 6,3 | 9,1 | 5,8 |
| Skarmory | 136 | 7,3 | 10 | 6,3 |
| Steelix | 136 | 7,3 | 10 | 6,3 |
| Giratina | 124 | 6,3 | 9,1 | 5,8 |
| Weavile | 104 | 5,3 | 7,8 | 4,8 |
| Blaziken | 96 | 4,3 | 7,2 | 4,6 |
| Braixen | 124 | 6,3 | 9,1 | 5,8 |
| **Mediana de DPS** | 104 | 5,3 | 7,8 | 4,8 |

## Squirtle

Tipos: **Water** · HP 126 · Atk 72 · Def 92 · SpA 76 · SpD 84 · Vel 63

| Rival | Básica: Pistola Agua<br>Water · Esp · Pot 65 · CD 0,25 s | Habilidad 1: Refugio<br>Water · Estado · Pot — · CD 9 s | Habilidad 2: Rayo Burbuja<br>Water · Esp · Pot 88 · CD 2 s | Definitiva: Hidrobomba<br>Water · Esp · Pot 150 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 92 | Estado | 15 | 6,4 |
| Charmander | 120 | Estado | 19,5 | 8,6 |
| Pikachu | 112 | Estado | 19 | 8,1 |
| Gengar | 92 | Estado | 15 | 6,4 |
| Voltorb | 100 | Estado | 16,5 | 7 |
| Eevee | 100 | Estado | 17 | 7,3 |
| Donphan | 112 | Estado | 18,5 | 8 |
| Lucario | 100 | Estado | 16 | 6,8 |
| Greninja | 84 | Estado | 14 | 6 |
| Mewtwo | 76 | Estado | 13 | 5,6 |
| Mew | 72 | Estado | 12,5 | 5,4 |
| Onix | 116 | Estado | 19,5 | 8,4 |
| Scyther | 88 | Estado | 14,5 | 6,3 |
| Gyarados | 68 | Estado | 11,5 | 4,8 |
| Tyranitar | 72 | Estado | 13 | 5,3 |
| Articuno | 56 | Estado | 10,5 | 4,3 |
| Zapdos | 76 | Estado | 13 | 5,6 |
| Moltres | 88 | Estado | 14,5 | 6,1 |
| Raikou | 72 | Estado | 12,5 | 5,4 |
| Entei | 92 | Estado | 15 | 6,5 |
| Suicune | 68 | Estado | 11,5 | 5 |
| Lugia | 48 | Estado | 8 | 3,5 |
| Ho-Oh | 52 | Estado | 8,5 | 3,9 |
| Celebi | 60 | Estado | 10,5 | 4,5 |
| Kyogre | 64 | Estado | 11,5 | 4,8 |
| Groudon | 76 | Estado | 13,5 | 5,9 |
| Rayquaza | 76 | Estado | 13 | 5,5 |
| Zangoose | 108 | Estado | 18 | 7,6 |
| Cubone | 112 | Estado | 19 | 8,4 |
| Dragonite | 68 | Estado | 11,5 | 4,8 |
| Sneasel | 88 | Estado | 14,5 | 6,3 |
| Garchomp | 104 | Estado | 17,5 | 7,5 |
| Absol | 108 | Estado | 18 | 7,6 |
| Alakazam | 72 | Estado | 12,5 | 5,4 |
| Milotic | 100 | Estado | 17 | 7,1 |
| Gardevoir | 64 | Estado | 11 | 4,6 |
| Flygon | 104 | Estado | 17,5 | 7,5 |
| Arceus | 64 | Estado | 11,5 | 4,8 |
| Mimikyu | 108 | Estado | 18 | 7,6 |
| Tinkaton | 68 | Estado | 12 | 4,9 |
| Scizor | 88 | Estado | 14,5 | 6,3 |
| Darkrai | 72 | Estado | 12,5 | 5,4 |
| Aggron | 112 | Estado | 18,5 | 8 |
| Ampharos | 72 | Estado | 12,5 | 5 |
| Haxorus | 100 | Estado | 17 | 7,1 |
| Skarmory | 108 | Estado | 18 | 7,6 |
| Steelix | 112 | Estado | 18,5 | 8 |
| Giratina | 100 | Estado | 17 | 7,1 |
| Weavile | 84 | Estado | 14 | 5,9 |
| Blaziken | 92 | Estado | 15 | 6,5 |
| Braixen | 112 | Estado | 18,5 | 8 |
| **Mediana de DPS** | 88 | — | 14,5 | 6,3 |

## Lucario

Tipos: **Fighting / Steel** · HP 157 · Atk 141 · Def 96 · SpA 147 · SpD 90 · Vel 110

| Rival | Básica: Garra Metal<br>Steel · Fís · Pot 56 · CD 0,5 s | Habilidad 1: Velocidad Extrema<br>Normal · Fís · Pot 60 · CD 6 s | Habilidad 2: Esfera Aura<br>Fighting · Esp · Pot 73 · CD 4,3 s | Definitiva: Combate Cercano<br>Fighting · Fís · Pot 148 · CD 11,5 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 86 | 7,3 | 11,2 | 9,2 |
| Charmander | 90 | 8,2 | 14,7 | 10,8 |
| Squirtle | 70 | 6,3 | 12,8 | 8,4 |
| Pikachu | 90 | 8,2 | 14,2 | 10,8 |
| Gengar | 86 | 6,2 | 9,1 | 7,8 |
| Voltorb | 70 | 6,3 | 12,1 | 8,4 |
| Eevee | 98 | 8,3 | 13 | 11,7 |
| Donphan | 50 | 4,2 | 13,5 | 5,6 |
| Greninja | 70 | 6,3 | 11,9 | 8,8 |
| Mewtwo | 62 | 5,3 | 9,1 | 6,6 |
| Mew | 60 | 5,2 | 8,8 | 6,3 |
| Onix | 34 | 3 | 14 | 4,3 |
| Scyther | 66 | 5,7 | 9,8 | 6,8 |
| Gyarados | 68 | 6,2 | 8,4 | 7,7 |
| Tyranitar | 54 | 4,2 | 9,5 | 6,6 |
| Articuno | 58 | 5 | 7,2 | 6,4 |
| Zapdos | 62 | 5,7 | 9,1 | 7 |
| Moltres | 60 | 5,7 | 9,5 | 7 |
| Raikou | 68 | 6,2 | 9,3 | 8,2 |
| Entei | 58 | 5,3 | 10,9 | 7 |
| Suicune | 50 | 4,7 | 9,3 | 6,2 |
| Lugia | 48 | 4 | 5,6 | 4,7 |
| Ho-Oh | 62 | 5,7 | 6 | 7 |
| Celebi | 52 | 4,5 | 7,7 | 5,7 |
| Kyogre | 68 | 6,2 | 8,8 | 8,1 |
| Groudon | 44 | 3,8 | 9,8 | 4,9 |
| Rayquaza | 66 | 5,7 | 9,5 | 7 |
| Zangoose | 86 | 7,3 | 14 | 10,2 |
| Cubone | 54 | 4,7 | 13,7 | 6,3 |
| Dragonite | 54 | 4,7 | 8,4 | 5,9 |
| Sneasel | 90 | 7,3 | 11,9 | 10,7 |
| Garchomp | 86 | 7,3 | 13,5 | 9,7 |
| Absol | 86 | 7,3 | 14 | 10,2 |
| Alakazam | 78 | 6,8 | 8,8 | 8,4 |
| Milotic | 80 | 7,3 | 13,5 | 9,7 |
| Gardevoir | 78 | 6,5 | 7 | 7,8 |
| Flygon | 86 | 7,3 | 13,5 | 9,7 |
| Arceus | 52 | 4,5 | 8,6 | 6,3 |
| Mimikyu | 90 | 6,2 | 10,7 | 7,8 |
| Tinkaton | 68 | 5,8 | 8,4 | 7,9 |
| Scizor | 52 | 4,7 | 10,7 | 6,4 |
| Darkrai | 60 | 5,2 | 9,8 | 7 |
| Aggron | 84 | 6,5 | 14,7 | 10,7 |
| Ampharos | 58 | 5,3 | 8,8 | 7 |
| Haxorus | 86 | 7,3 | 13,5 | 9,7 |
| Skarmory | 80 | 6,8 | 13,3 | 9,7 |
| Steelix | 80 | 6,8 | 14 | 10,2 |
| Giratina | 86 | 6,2 | 11,4 | 8,3 |
| Weavile | 80 | 6,8 | 11,2 | 10,1 |
| Blaziken | 64 | 6 | 10,9 | 7,8 |
| Braixen | 80 | 7,3 | 13,5 | 9,7 |
| **Mediana de DPS** | 68 | 6,2 | 10,7 | 7,8 |

## Greninja

Tipos: **Water / Dark** · HP 153 · Atk 115 · Def 92 · SpA 123 · SpD 96 · Vel 142

| Rival | Básica: Shuriken de Agua<br>Water · Esp · Pot 42 · CD 0,65 s | Habilidad 1: Tajo Umbrío<br>Dark · Fís · Pot 65 · CD 1,4 s | Habilidad 2: Sombra Vil<br>Dark · Fís · Pot 50 · CD 7 s | Definitiva: Pulso Umbrío<br>Dark · Esp · Pot 85 · CD 10 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 35,4 | 28,6 | 4,4 | 5,1 |
| Charmander | 47,7 | 32,1 | 5 | 6,1 |
| Squirtle | 38,5 | 25 | 3,9 | 5,3 |
| Pikachu | 44,6 | 32,1 | 5 | 5,9 |
| Gengar | 36,9 | 30 | 4,6 | 5 |
| Voltorb | 38,5 | 25 | 3,9 | 5,1 |
| Eevee | 40 | 32,9 | 5,1 | 5,3 |
| Donphan | 44,6 | 17,1 | 2,6 | 5,6 |
| Lucario | 38,5 | 22,9 | 3,4 | 4,8 |
| Mewtwo | 32,3 | 21,4 | 3,6 | 4,2 |
| Mew | 29,2 | 20,7 | 3,4 | 4 |
| Onix | 46,2 | 11,4 | 1,7 | 5,6 |
| Scyther | 35,4 | 22,1 | 3,6 | 4,6 |
| Gyarados | 26,2 | 24,3 | 3,7 | 3,8 |
| Tyranitar | 27,7 | 16,4 | 2,6 | 3,6 |
| Articuno | 23,1 | 19,3 | 3,1 | 3,1 |
| Zapdos | 32,3 | 22,1 | 3,6 | 4 |
| Moltres | 35,4 | 22,1 | 3,4 | 4,3 |
| Raikou | 29,2 | 24,3 | 3,7 | 3,9 |
| Entei | 36,9 | 20,7 | 3,4 | 4,6 |
| Suicune | 27,7 | 17,9 | 2,7 | 3,9 |
| Lugia | 20 | 16,4 | 2,3 | 2,7 |
| Ho-Oh | 20 | 22,1 | 3,6 | 2,7 |
| Celebi | 24,6 | 18,6 | 2,7 | 3,5 |
| Kyogre | 26,2 | 24,3 | 3,7 | 3,8 |
| Groudon | 33,8 | 15 | 2,1 | 4 |
| Rayquaza | 30,8 | 22,1 | 3,6 | 4,3 |
| Zangoose | 43,1 | 28,6 | 4,4 | 5,6 |
| Cubone | 46,2 | 18,6 | 3 | 5,7 |
| Dragonite | 26,2 | 18,6 | 3 | 3,8 |
| Sneasel | 35,4 | 27,1 | 4,1 | 4,3 |
| Garchomp | 41,5 | 28,6 | 4,4 | 5,6 |
| Absol | 43,1 | 27,1 | 4,1 | 5,3 |
| Alakazam | 29,2 | 27,9 | 4,3 | 4 |
| Milotic | 40 | 28,6 | 4,4 | 5,6 |
| Gardevoir | 24,6 | 25 | 3,9 | 3,3 |
| Flygon | 41,5 | 28,6 | 4,4 | 5,6 |
| Arceus | 26,2 | 17,9 | 2,7 | 3,5 |
| Mimikyu | 43,1 | 27,9 | 4,3 | 5,5 |
| Tinkaton | 27,7 | 22,1 | 3,4 | 3,4 |
| Scizor | 35,4 | 19,3 | 3,1 | 4,6 |
| Darkrai | 29,2 | 18,6 | 3 | 3,7 |
| Aggron | 44,6 | 28,6 | 4,4 | 5,6 |
| Ampharos | 27,7 | 20,7 | 3,4 | 3,8 |
| Haxorus | 40 | 28,6 | 4,4 | 5,6 |
| Skarmory | 43,1 | 28,6 | 4,4 | 5,6 |
| Steelix | 44,6 | 28,6 | 4,4 | 5,6 |
| Giratina | 40 | 30 | 4,6 | 5,8 |
| Weavile | 33,8 | 25,7 | 3,9 | 4 |
| Blaziken | 36,9 | 21,4 | 3,3 | 4,3 |
| Braixen | 44,6 | 28,6 | 4,4 | 5,6 |
| **Mediana de DPS** | 35,4 | 24,3 | 3,7 | 4,6 |

## Articuno

Tipos: **Ice / Flying** · HP 165 · Atk 105 · Def 120 · SpA 115 · SpD 145 · Vel 105

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 51 · CD 0,55 s | Habilidad 1: Rayo Hielo<br>Ice · Esp · Pot 76 · CD 8 s | Habilidad 2: Viento Gélido<br>Ice · Esp · Pot 51 · CD 9 s | Definitiva: Ventisca<br>Ice · Esp · Pot 92 · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 54,5 | 5,5 | 3,2 | 3,3 |
| Charmander | 58,2 | 6 | 3,6 | 3,6 |
| Squirtle | 45,5 | 5,3 | 3,1 | 3,2 |
| Pikachu | 54,5 | 6,3 | 3,7 | 3,8 |
| Gengar | 52,7 | 4,9 | 3 | 3,1 |
| Voltorb | 41,8 | 5,4 | 3,2 | 3,2 |
| Eevee | 60 | 5,6 | 3,3 | 3,3 |
| Donphan | 29,1 | 6,3 | 3,7 | 3,7 |
| Lucario | 43,6 | 4,9 | 2,9 | 3 |
| Greninja | 45,5 | 4,6 | 2,7 | 2,8 |
| Mewtwo | 40 | 4,3 | 2,7 | 2,6 |
| Mew | 38,2 | 4,1 | 2,6 | 2,4 |
| Onix | 20 | 6,3 | 3,7 | 3,7 |
| Scyther | 43,6 | 4,9 | 2,9 | 3 |
| Gyarados | 45,5 | 3,9 | 2,3 | 2,3 |
| Tyranitar | 30,9 | 4 | 2,4 | 2,4 |
| Zapdos | 38,2 | 4,4 | 2,8 | 2,8 |
| Moltres | 41,8 | 4,4 | 2,7 | 2,7 |
| Raikou | 41,8 | 4,1 | 2,6 | 2,4 |
| Entei | 40 | 4,5 | 2,6 | 2,7 |
| Suicune | 32,7 | 3,9 | 2,3 | 2,3 |
| Lugia | 27,3 | 3 | 1,6 | 1,7 |
| Ho-Oh | 41,8 | 2,9 | 1,6 | 1,7 |
| Celebi | 32,7 | 3,8 | 2,1 | 2,3 |
| Kyogre | 45,5 | 3,6 | 2,2 | 2,3 |
| Groudon | 25,5 | 4,4 | 2,8 | 2,8 |
| Rayquaza | 41,8 | 4,9 | 3 | 3 |
| Zangoose | 52,7 | 6 | 3,6 | 3,6 |
| Cubone | 32,7 | 6,4 | 3,8 | 3,8 |
| Dragonite | 32,7 | 4,4 | 2,7 | 2,6 |
| Sneasel | 52,7 | 4,5 | 2,6 | 2,7 |
| Garchomp | 52,7 | 6,5 | 3,9 | 3,9 |
| Absol | 52,7 | 6 | 3,6 | 3,6 |
| Alakazam | 49,1 | 4,1 | 2,6 | 2,4 |
| Milotic | 52,7 | 5,6 | 3,3 | 3,4 |
| Gardevoir | 47,3 | 3,5 | 2,1 | 2,1 |
| Flygon | 52,7 | 6,5 | 3,9 | 3,9 |
| Arceus | 32,7 | 3,6 | 2,1 | 2,2 |
| Mimikyu | 52,7 | 6 | 3,6 | 3,6 |
| Tinkaton | 41,8 | 3,5 | 2,1 | 2,2 |
| Scizor | 32,7 | 4,5 | 2,6 | 2,7 |
| Darkrai | 38,2 | 4,1 | 2,6 | 2,4 |
| Aggron | 47,3 | 5,6 | 3,3 | 3,4 |
| Ampharos | 36,4 | 4 | 2,4 | 2,4 |
| Haxorus | 52,7 | 6,3 | 3,7 | 3,7 |
| Skarmory | 49,1 | 5,9 | 3,4 | 3,5 |
| Steelix | 49,1 | 5,9 | 3,4 | 3,5 |
| Giratina | 52,7 | 6,3 | 3,7 | 3,7 |
| Weavile | 49,1 | 4,3 | 2,6 | 2,6 |
| Blaziken | 45,5 | 4,5 | 2,6 | 2,7 |
| Braixen | 52,7 | 5,6 | 3,3 | 3,4 |
| **Mediana de DPS** | 45,5 | 4,6 | 2,8 | 2,8 |

## Zapdos

Tipos: **Electric / Flying** · HP 165 · Atk 110 · Def 105 · SpA 145 · SpD 110 · Vel 120

| Rival | Básica: Pico Taladro<br>Flying · Fís · Pot 56 · CD 0,6 s | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 18 · CD 4 s | Habilidad 2: Descarga<br>Electric · Esp · Pot 69 · CD 8 s | Definitiva: Trueno<br>Electric · Esp · Pot 134 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 56,7 | 2,8 | 5,6 | 9,7 |
| Charmander | 61,7 | 3,8 | 7,3 | 12,6 |
| Squirtle | 48,3 | 3,3 | 6,6 | 11,4 |
| Pikachu | 58,3 | 3,5 | 6,6 | 11,6 |
| Gengar | 55 | 3 | 5,8 | 9,8 |
| Voltorb | 45 | 3 | 5,9 | 10 |
| Eevee | 63,3 | 3,3 | 6,4 | 10,9 |
| Donphan | 31,7 | 2,8 | 5,6 | 9,7 |
| Lucario | 45 | 3 | 6 | 10,2 |
| Greninja | 48,3 | 3 | 5,9 | 10,2 |
| Mewtwo | 41,7 | 2,8 | 4,9 | 8,4 |
| Mew | 40 | 2,5 | 4,8 | 8,1 |
| Onix | 20 | 2,8 | 5,6 | 9,7 |
| Scyther | 45 | 3 | 5,8 | 9,8 |
| Gyarados | 46,7 | 2,8 | 4,9 | 8,6 |
| Tyranitar | 31,7 | 2,5 | 4,5 | 7,8 |
| Articuno | 38,3 | 2 | 3,9 | 6,6 |
| Moltres | 41,7 | 2,8 | 5,3 | 9,1 |
| Raikou | 43,3 | 2,3 | 4,5 | 7,7 |
| Entei | 41,7 | 3 | 5,5 | 9,3 |
| Suicune | 36,7 | 2,5 | 4,9 | 8,4 |
| Lugia | 30 | 1,8 | 3,3 | 5,7 |
| Ho-Oh | 41,7 | 1,8 | 3,4 | 5,9 |
| Celebi | 36,7 | 2 | 3,9 | 6,7 |
| Kyogre | 46,7 | 2,5 | 4,6 | 8 |
| Groudon | 26,7 | 2,3 | 4,1 | 7,1 |
| Rayquaza | 41,7 | 2,5 | 4,9 | 8,7 |
| Zangoose | 55 | 3,5 | 6,8 | 11,4 |
| Cubone | 36,7 | 2,8 | 5,8 | 10 |
| Dragonite | 36,7 | 2,3 | 4,4 | 7,7 |
| Sneasel | 55 | 3 | 5,5 | 9,3 |
| Garchomp | 55 | 2,8 | 5,4 | 9,2 |
| Absol | 55 | 3,5 | 6,8 | 11,4 |
| Alakazam | 51,7 | 2,5 | 4,8 | 8,1 |
| Milotic | 55 | 3,5 | 7 | 12 |
| Gardevoir | 50 | 2,3 | 4 | 7 |
| Flygon | 55 | 2,8 | 5,4 | 9,2 |
| Arceus | 35 | 2,3 | 4,1 | 7,1 |
| Mimikyu | 55 | 3,5 | 6,8 | 11,4 |
| Tinkaton | 41,7 | 2,5 | 4,4 | 7,4 |
| Scizor | 36,7 | 3 | 5,5 | 9,3 |
| Darkrai | 40 | 2,5 | 4,8 | 8,1 |
| Aggron | 48,3 | 3,5 | 6,8 | 11,4 |
| Ampharos | 38,3 | 2,3 | 4,3 | 7,3 |
| Haxorus | 55 | 3,3 | 6,4 | 10,8 |
| Skarmory | 51,7 | 3,5 | 7 | 12 |
| Steelix | 51,7 | 2,8 | 5,6 | 9,7 |
| Giratina | 55 | 3,3 | 6,4 | 10,8 |
| Weavile | 51,7 | 2,8 | 5 | 8,8 |
| Blaziken | 46,7 | 3 | 5,5 | 9,3 |
| Braixen | 55 | 3,5 | 6,8 | 11,4 |
| **Mediana de DPS** | 46,7 | 2,8 | 5,5 | 9,3 |

## Moltres

Tipos: **Fire / Flying** · HP 165 · Atk 120 · Def 106 · SpA 137 · SpD 105 · Vel 110

| Rival | Básica: Ataque Aéreo<br>Flying · Fís · Pot 51 · CD 0,55 s | Habilidad 1: Tajo Aéreo<br>Flying · Esp · Pot 60 · CD 3,5 s | Habilidad 2: Onda Ígnea<br>Fire · Esp · Pot 51 · CD 8 s | Definitiva: Ataque Celeste<br>Flying · Fís · Pot 97 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 61,8 | 11,4 | 4,4 | 4,5 |
| Charmander | 67,3 | 13,7 | 4,8 | 4,7 |
| Squirtle | 52,7 | 12,3 | 4,3 | 3,6 |
| Pikachu | 63,6 | 12,6 | 4,9 | 4,4 |
| Gengar | 60 | 10,9 | 4 | 4,3 |
| Voltorb | 49,1 | 10,9 | 4,3 | 3,4 |
| Eevee | 69,1 | 12 | 4,5 | 4,8 |
| Donphan | 34,5 | 12,9 | 4,8 | 2,4 |
| Lucario | 49,1 | 10,9 | 4,4 | 3,4 |
| Greninja | 52,7 | 10,6 | 3,8 | 3,6 |
| Mewtwo | 45,5 | 9,1 | 3,4 | 3,1 |
| Mew | 43,6 | 8,9 | 3,3 | 2,9 |
| Onix | 21,8 | 12 | 4,5 | 1,6 |
| Scyther | 47,3 | 10,6 | 3,9 | 3,4 |
| Gyarados | 50,9 | 8,6 | 2,9 | 3,5 |
| Tyranitar | 34,5 | 8 | 2,9 | 2,4 |
| Articuno | 41,8 | 7,1 | 2,9 | 2,8 |
| Zapdos | 41,8 | 8,6 | 3,4 | 3 |
| Raikou | 47,3 | 8,3 | 3,3 | 3,3 |
| Entei | 45,5 | 10,3 | 3,5 | 3,1 |
| Suicune | 40 | 8,9 | 3 | 2,6 |
| Lugia | 30,9 | 6 | 2,1 | 2,3 |
| Ho-Oh | 45,5 | 6,3 | 2,1 | 3,2 |
| Celebi | 40 | 8 | 3,1 | 2,6 |
| Kyogre | 50,9 | 8,3 | 2,9 | 3,5 |
| Groudon | 29,1 | 9,1 | 3,4 | 2,1 |
| Rayquaza | 45,5 | 9,7 | 3,4 | 3,2 |
| Zangoose | 60 | 12,9 | 4,8 | 4,3 |
| Cubone | 40 | 13,1 | 4,8 | 2,6 |
| Dragonite | 40 | 8,6 | 2,9 | 2,6 |
| Sneasel | 60 | 10,3 | 3,9 | 4,3 |
| Garchomp | 60 | 12,9 | 4,5 | 4,3 |
| Absol | 60 | 12,9 | 4,8 | 4,3 |
| Alakazam | 56,4 | 8,9 | 3,3 | 3,9 |
| Milotic | 60 | 12,9 | 4,5 | 4,3 |
| Gardevoir | 52,7 | 7,4 | 2,9 | 3,7 |
| Flygon | 60 | 12,9 | 4,5 | 4,3 |
| Arceus | 38,2 | 7,7 | 3 | 2,5 |
| Mimikyu | 60 | 12,9 | 4,8 | 4,3 |
| Tinkaton | 45,5 | 7,4 | 3,3 | 3,2 |
| Scizor | 40 | 10 | 4,1 | 2,7 |
| Darkrai | 43,6 | 8,9 | 3,3 | 2,9 |
| Aggron | 52,7 | 11,4 | 4,6 | 3,8 |
| Ampharos | 41,8 | 8 | 3,1 | 2,9 |
| Haxorus | 60 | 12,9 | 4,5 | 4,3 |
| Skarmory | 56,4 | 12 | 4,9 | 4 |
| Steelix | 56,4 | 12 | 4,9 | 4 |
| Giratina | 60 | 12,9 | 4,5 | 4,3 |
| Weavile | 56,4 | 9,7 | 3,8 | 3,9 |
| Blaziken | 49,1 | 10,6 | 3,5 | 3,5 |
| Braixen | 60 | 12,9 | 4,5 | 4,3 |
| **Mediana de DPS** | 49,1 | 10,6 | 3,9 | 3,5 |

## Dragonite

Tipos: **Dragon / Flying** · HP 175 · Atk 152 · Def 125 · SpA 110 · SpD 120 · Vel 93

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 48 · CD 0,7 s | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 65 · CD 5,5 s | Habilidad 2: Pulso Dragón<br>Dragon · Esp · Pot 60 · CD 7 s | Definitiva: Enfado<br>Dragon · Fís · Pot 115 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 55,7 | 10 | 4,6 | 10,4 |
| Charmander | 62,9 | 10,7 | 5,4 | 11,4 |
| Squirtle | 48,6 | 8,5 | 4,9 | 9 |
| Pikachu | 62,9 | 10,2 | 5,4 | 11,4 |
| Gengar | 55,7 | 9,6 | 4,3 | 10,4 |
| Voltorb | 48,6 | 8 | 4,7 | 9 |
| Eevee | 64,3 | 11,1 | 4,9 | 11,9 |
| Donphan | 32,9 | 5,6 | 5,1 | 5,9 |
| Lucario | 44,3 | 8 | 4,3 | 8,2 |
| Greninja | 48,6 | 8,5 | 4,3 | 9 |
| Mewtwo | 41,4 | 6,9 | 3,7 | 7,6 |
| Mew | 38,6 | 6,7 | 3,6 | 7,2 |
| Onix | 22,9 | 3,8 | 5,1 | 4,2 |
| Scyther | 42,9 | 7,6 | 4,1 | 8 |
| Gyarados | 47,1 | 8,2 | 3,6 | 8,7 |
| Tyranitar | 35,7 | 5,6 | 3,6 | 6,4 |
| Articuno | 37,1 | 6,5 | 3 | 7,1 |
| Zapdos | 42,9 | 6,9 | 3,7 | 8 |
| Moltres | 42,9 | 7,3 | 3,9 | 7,9 |
| Raikou | 47,1 | 7,6 | 3,6 | 8,7 |
| Entei | 41,4 | 6,9 | 4,1 | 7,6 |
| Suicune | 35,7 | 6,2 | 3,6 | 6,6 |
| Lugia | 31,4 | 5,1 | 2,3 | 5,7 |
| Ho-Oh | 42,9 | 7,3 | 2,4 | 8 |
| Celebi | 35,7 | 6,2 | 3,3 | 6,4 |
| Kyogre | 47,1 | 8,2 | 3,6 | 8,7 |
| Groudon | 30 | 4,9 | 3,7 | 5,3 |
| Rayquaza | 44,3 | 7,3 | 4 | 8,3 |
| Zangoose | 55,7 | 9,6 | 5,1 | 10,4 |
| Cubone | 35,7 | 6,2 | 5,3 | 6,7 |
| Sneasel | 55,7 | 9,6 | 4,1 | 10,4 |
| Garchomp | 57,1 | 9,6 | 5,3 | 10,9 |
| Absol | 55,7 | 9,6 | 5,1 | 10,4 |
| Alakazam | 52,9 | 9,1 | 3,6 | 9,8 |
| Milotic | 55,7 | 9,6 | 5,1 | 10,4 |
| Gardevoir | 41,4 | 8,7 | 2,6 | 7,9 |
| Flygon | 57,1 | 9,6 | 5,3 | 10,9 |
| Arceus | 35,7 | 6 | 3,3 | 6,4 |
| Mimikyu | 47,1 | 9,6 | 4,3 | 8,8 |
| Tinkaton | 37,1 | 7,5 | 2,7 | 6,9 |
| Scizor | 34,3 | 6,4 | 3,9 | 6,7 |
| Darkrai | 38,6 | 6,7 | 3,6 | 7,2 |
| Aggron | 52,9 | 8,5 | 4,9 | 9,9 |
| Ampharos | 41,4 | 6,5 | 3,6 | 7,6 |
| Haxorus | 57,1 | 9,6 | 5,3 | 10,9 |
| Skarmory | 52,9 | 9,1 | 4,9 | 9,9 |
| Steelix | 52,9 | 9,1 | 4,9 | 9,9 |
| Giratina | 57,1 | 9,6 | 5,3 | 10,9 |
| Weavile | 52,9 | 9,3 | 3,9 | 9,9 |
| Blaziken | 45,7 | 8,2 | 4,1 | 8,3 |
| Braixen | 55,7 | 9,6 | 5,1 | 10,4 |
| **Mediana de DPS** | 47,1 | 8,2 | 4,1 | 8,7 |

## Ampharos

Tipos: **Electric** · HP 165 · Atk 90 · Def 110 · SpA 130 · SpD 120 · Vel 70

| Rival | Básica: Impactrueno<br>Electric · Esp · Pot 45 · CD 0,85 s | Habilidad 1: Onda Trueno<br>Electric · Esp · Pot 0 · CD 7 s | Habilidad 2: Pantalla de Luz<br>Psychic · Esp · Pot 0 · CD 12 s | Definitiva: Electrocañón<br>Electric · Esp · Pot 135 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 30,6 | Estado | Estado | 8,8 |
| Charmander | 40 | Estado | Estado | 11,3 |
| Squirtle | 36,5 | Estado | Estado | 10,4 |
| Pikachu | 36,5 | Estado | Estado | 10,4 |
| Gengar | 31,8 | Estado | Estado | 8,8 |
| Voltorb | 31,8 | Estado | Estado | 9 |
| Eevee | 35,3 | Estado | Estado | 9,9 |
| Donphan | 31,8 | Estado | Estado | 8,8 |
| Lucario | 32,9 | Estado | Estado | 9,3 |
| Greninja | 31,8 | Estado | Estado | 9 |
| Mewtwo | 28,2 | Estado | Estado | 7,7 |
| Mew | 27,1 | Estado | Estado | 7,3 |
| Onix | 31,8 | Estado | Estado | 8,8 |
| Scyther | 30,6 | Estado | Estado | 8,8 |
| Gyarados | 28,2 | Estado | Estado | 7,8 |
| Tyranitar | 25,9 | Estado | Estado | 7,1 |
| Articuno | 20 | Estado | Estado | 6 |
| Zapdos | 27,1 | Estado | Estado | 7,6 |
| Moltres | 30,6 | Estado | Estado | 8,3 |
| Raikou | 24,7 | Estado | Estado | 6,9 |
| Entei | 29,4 | Estado | Estado | 8,4 |
| Suicune | 28,2 | Estado | Estado | 7,7 |
| Lugia | 16,5 | Estado | Estado | 5,1 |
| Ho-Oh | 17,6 | Estado | Estado | 5,3 |
| Celebi | 21,2 | Estado | Estado | 6 |
| Kyogre | 27,1 | Estado | Estado | 7,3 |
| Groudon | 23,5 | Estado | Estado | 6,4 |
| Rayquaza | 28,2 | Estado | Estado | 7,9 |
| Zangoose | 37,6 | Estado | Estado | 10,4 |
| Cubone | 32,9 | Estado | Estado | 9,1 |
| Dragonite | 24,7 | Estado | Estado | 7 |
| Sneasel | 29,4 | Estado | Estado | 8,4 |
| Garchomp | 29,4 | Estado | Estado | 8,3 |
| Absol | 37,6 | Estado | Estado | 10,4 |
| Alakazam | 27,1 | Estado | Estado | 7,3 |
| Milotic | 38,8 | Estado | Estado | 10,9 |
| Gardevoir | 22,4 | Estado | Estado | 6,2 |
| Flygon | 29,4 | Estado | Estado | 8,3 |
| Arceus | 22,4 | Estado | Estado | 6,4 |
| Mimikyu | 37,6 | Estado | Estado | 10,4 |
| Tinkaton | 24,7 | Estado | Estado | 6,7 |
| Scizor | 29,4 | Estado | Estado | 8,4 |
| Darkrai | 27,1 | Estado | Estado | 7,3 |
| Aggron | 37,6 | Estado | Estado | 10,4 |
| Haxorus | 35,3 | Estado | Estado | 9,9 |
| Skarmory | 38,8 | Estado | Estado | 10,9 |
| Steelix | 31,8 | Estado | Estado | 8,8 |
| Giratina | 35,3 | Estado | Estado | 9,9 |
| Weavile | 29,4 | Estado | Estado | 8 |
| Blaziken | 29,4 | Estado | Estado | 8,4 |
| Braixen | 37,6 | Estado | Estado | 10,4 |
| **Mediana de DPS** | 29,4 | — | — | 8,4 |

## Scizor

Tipos: **Bug / Steel** · HP 145 · Atk 150 · Def 120 · SpA 75 · SpD 100 · Vel 85

| Rival | Básica: Puño Bala<br>Steel · Fís · Pot 50 · CD 0,6 s | Habilidad 1: Ida y Vuelta<br>Bug · Fís · Pot 62 · CD 6,5 s | Habilidad 2: Respiro<br>Flying · Estado · Pot — · CD 13 s | Definitiva: Tijera X<br>Bug · Fís · Pot 140 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 66,7 | 7,7 | Estado | 7,5 |
| Charmander | 70 | 8 | Estado | 7,9 |
| Squirtle | 55 | 6,8 | Estado | 6,5 |
| Pikachu | 70 | 8,5 | Estado | 8,4 |
| Gengar | 66,7 | 7,1 | Estado | 6,7 |
| Voltorb | 55 | 6,8 | Estado | 6,5 |
| Eevee | 78,3 | 8,8 | Estado | 8,6 |
| Donphan | 40 | 4,5 | Estado | 4,3 |
| Lucario | 53,3 | 5,7 | Estado | 5,6 |
| Greninja | 55 | 7,1 | Estado | 6,8 |
| Mewtwo | 50 | 5,8 | Estado | 5,7 |
| Mew | 46,7 | 5,5 | Estado | 5,4 |
| Onix | 26,7 | 3,2 | Estado | 3,1 |
| Scyther | 51,7 | 5,5 | Estado | 5,5 |
| Gyarados | 53,3 | 6 | Estado | 5,9 |
| Tyranitar | 43,3 | 4,9 | Estado | 4,9 |
| Articuno | 46,7 | 4,9 | Estado | 4,8 |
| Zapdos | 48,3 | 5,5 | Estado | 5,5 |
| Moltres | 48,3 | 5,2 | Estado | 5,1 |
| Raikou | 53,3 | 6,6 | Estado | 6,3 |
| Entei | 46,7 | 5,4 | Estado | 5,1 |
| Suicune | 38,3 | 4,9 | Estado | 4,7 |
| Lugia | 38,3 | 4 | Estado | 3,9 |
| Ho-Oh | 48,3 | 5,2 | Estado | 5,2 |
| Celebi | 41,7 | 5,2 | Estado | 5,1 |
| Kyogre | 53,3 | 6,5 | Estado | 6,3 |
| Groudon | 35 | 3,8 | Estado | 3,7 |
| Rayquaza | 51,7 | 5,5 | Estado | 5,5 |
| Zangoose | 66,7 | 7,8 | Estado | 7,5 |
| Cubone | 43,3 | 4,9 | Estado | 4,8 |
| Dragonite | 43,3 | 4,6 | Estado | 4,5 |
| Sneasel | 70 | 8,2 | Estado | 7,9 |
| Garchomp | 66,7 | 7,8 | Estado | 7,5 |
| Absol | 66,7 | 8,2 | Estado | 7,9 |
| Alakazam | 63,3 | 7,5 | Estado | 7,3 |
| Milotic | 63,3 | 7,8 | Estado | 7,5 |
| Gardevoir | 61,7 | 6,8 | Estado | 6,6 |
| Flygon | 66,7 | 7,8 | Estado | 7,5 |
| Arceus | 41,7 | 4,8 | Estado | 4,7 |
| Mimikyu | 70 | 7,1 | Estado | 6,7 |
| Tinkaton | 55 | 5,7 | Estado | 5,5 |
| Darkrai | 46,7 | 5,5 | Estado | 5,4 |
| Aggron | 65 | 7,4 | Estado | 7,1 |
| Ampharos | 46,7 | 5,7 | Estado | 5,5 |
| Haxorus | 66,7 | 7,8 | Estado | 7,5 |
| Skarmory | 63,3 | 7,1 | Estado | 6,7 |
| Steelix | 63,3 | 7,4 | Estado | 7,1 |
| Giratina | 66,7 | 7,4 | Estado | 7,1 |
| Weavile | 65 | 7,7 | Estado | 7,4 |
| Blaziken | 51,7 | 5,4 | Estado | 5,4 |
| Braixen | 63,3 | 7,4 | Estado | 7,1 |
| **Mediana de DPS** | 53,3 | 6,5 | — | 6,3 |

## Sneasel

Tipos: **Dark / Ice** · HP 145 · Atk 125 · Def 80 · SpA 60 · SpD 100 · Vel 145

| Rival | Básica: Garra Umbría<br>Dark · Fís · Pot 52 · CD 0,46 s | Habilidad 1: Canto Helado<br>Ice · Fís · Pot 60 · CD 4,2 s | Habilidad 2: Golpe Bajo<br>Dark · Fís · Pot 81 · CD 6,5 s | Definitiva: Tajo Gélido<br>Ice · Fís · Pot 140 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 76,1 | 10 | 8,3 | 7 |
| Charmander | 82,6 | 10 | 9,2 | 6,9 |
| Squirtle | 67,4 | 7,9 | 7,4 | 5,4 |
| Pikachu | 82,6 | 10,7 | 9,2 | 7,4 |
| Gengar | 78,3 | 9,5 | 8,6 | 6,7 |
| Voltorb | 67,4 | 8,3 | 7,4 | 5,8 |
| Eevee | 84,8 | 11,2 | 9,7 | 7,7 |
| Donphan | 45,7 | 6 | 4,8 | 4 |
| Lucario | 58,7 | 7,6 | 6,6 | 5,3 |
| Greninja | 63 | 7,9 | 6,9 | 5,4 |
| Mewtwo | 58,7 | 7,1 | 6,2 | 4,9 |
| Mew | 56,5 | 6,7 | 6 | 4,6 |
| Onix | 30,4 | 3,8 | 3,5 | 2,8 |
| Scyther | 58,7 | 7,6 | 6,5 | 5,4 |
| Gyarados | 63 | 7,9 | 7,1 | 5,5 |
| Tyranitar | 45,7 | 6 | 4,9 | 4,1 |
| Articuno | 52,2 | 6,2 | 5,7 | 4,5 |
| Zapdos | 58,7 | 7,6 | 6,5 | 5,4 |
| Moltres | 56,5 | 7,1 | 6,5 | 5 |
| Raikou | 65,2 | 8,1 | 7,1 | 5,6 |
| Entei | 56,5 | 6,7 | 6 | 4,6 |
| Suicune | 50 | 5,5 | 5,4 | 4 |
| Lugia | 41,3 | 5,7 | 4,6 | 3,8 |
| Ho-Oh | 58,7 | 7,1 | 6,5 | 5,1 |
| Celebi | 52,2 | 6,2 | 5,4 | 4,3 |
| Kyogre | 63 | 7,6 | 7,1 | 5,3 |
| Groudon | 37 | 5,2 | 4,2 | 3,6 |
| Rayquaza | 58,7 | 8,1 | 6,5 | 5,6 |
| Zangoose | 76,1 | 9,5 | 8,3 | 6,7 |
| Cubone | 50 | 6,4 | 5,4 | 4,5 |
| Dragonite | 50 | 6,7 | 5,4 | 4,7 |
| Garchomp | 76,1 | 10,5 | 8,3 | 7,4 |
| Absol | 71,7 | 9,5 | 7,8 | 6,7 |
| Alakazam | 73,9 | 9 | 8,2 | 6,3 |
| Milotic | 76,1 | 9 | 8,3 | 6,4 |
| Gardevoir | 65,2 | 8,6 | 7,4 | 6 |
| Flygon | 76,1 | 10,5 | 8,3 | 7,4 |
| Arceus | 50 | 6 | 5,2 | 4,1 |
| Mimikyu | 73,9 | 9,5 | 8,2 | 6,7 |
| Tinkaton | 58,7 | 7,6 | 6,5 | 5,2 |
| Scizor | 52,2 | 6 | 5,7 | 4,3 |
| Darkrai | 50 | 6,7 | 5,5 | 4,6 |
| Aggron | 76,1 | 9 | 8,3 | 6,4 |
| Ampharos | 56,5 | 7,1 | 6 | 4,9 |
| Haxorus | 76,1 | 10 | 8,3 | 7 |
| Skarmory | 76,1 | 9,3 | 8,3 | 6,6 |
| Steelix | 76,1 | 9,3 | 8,3 | 6,6 |
| Giratina | 78,3 | 10 | 8,6 | 7 |
| Weavile | 67,4 | 8,6 | 7,4 | 6 |
| Blaziken | 56,5 | 7,4 | 6,3 | 5,1 |
| Braixen | 76,1 | 9 | 8,3 | 6,4 |
| **Mediana de DPS** | 63 | 7,9 | 6,9 | 5,4 |

## Weavile

Tipos: **Dark / Ice** · HP 150 · Atk 145 · Def 85 · SpA 65 · SpD 105 · Vel 150

| Rival | Básica: Garra Umbría<br>Dark · Fís · Pot 50 · CD 0,48 s | Habilidad 1: Puño Hielo<br>Ice · Fís · Pot 68 · CD 4,5 s | Habilidad 2: Golpe Bajo<br>Dark · Fís · Pot 58 · CD 6,5 s | Definitiva: Cuchillada Nocturna<br>Dark · Fís · Pot 135 · CD 12 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 79,2 | 12,2 | 7,1 | 8,8 |
| Charmander | 91,7 | 12,4 | 7,8 | 9,7 |
| Squirtle | 70,8 | 9,8 | 6 | 7,6 |
| Pikachu | 91,7 | 13,1 | 7,8 | 9,7 |
| Gengar | 81,3 | 11,8 | 7,4 | 9,2 |
| Voltorb | 70,8 | 10,4 | 6 | 7,6 |
| Eevee | 93,8 | 13,3 | 7,8 | 10 |
| Donphan | 47,9 | 6,9 | 4 | 5 |
| Lucario | 64,6 | 9,3 | 5,5 | 6,9 |
| Greninja | 66,7 | 9,8 | 5,7 | 7,2 |
| Mewtwo | 62,5 | 8,4 | 5,2 | 6,7 |
| Mew | 58,3 | 8,2 | 5,1 | 6,3 |
| Onix | 33,3 | 5,3 | 2,8 | 3,7 |
| Scyther | 62,5 | 9,3 | 5,4 | 6,7 |
| Gyarados | 68,8 | 9,8 | 5,8 | 7,3 |
| Tyranitar | 47,9 | 7,3 | 4 | 5,1 |
| Articuno | 54,2 | 7,8 | 4,6 | 5,8 |
| Zapdos | 62,5 | 9,3 | 5,4 | 6,7 |
| Moltres | 62,5 | 8,4 | 5,2 | 6,6 |
| Raikou | 68,8 | 10 | 5,8 | 7,4 |
| Entei | 60,4 | 8 | 5,1 | 6,4 |
| Suicune | 52,1 | 7,1 | 4,5 | 5,5 |
| Lugia | 47,9 | 6,4 | 4 | 4,8 |
| Ho-Oh | 62,5 | 8,7 | 5,4 | 6,7 |
| Celebi | 54,2 | 7,6 | 4,5 | 5,7 |
| Kyogre | 68,8 | 9,3 | 5,8 | 7,3 |
| Groudon | 39,6 | 6,2 | 3,7 | 4,3 |
| Rayquaza | 62,5 | 9,8 | 5,4 | 6,7 |
| Zangoose | 79,2 | 11,8 | 7,1 | 8,8 |
| Cubone | 52,1 | 7,8 | 4,5 | 5,6 |
| Dragonite | 52,1 | 8,2 | 4,5 | 5,6 |
| Sneasel | 75 | 11,1 | 6,6 | 8,3 |
| Garchomp | 79,2 | 12,9 | 7,1 | 8,8 |
| Absol | 75 | 11,8 | 6,6 | 8,3 |
| Alakazam | 79,2 | 11,1 | 6,9 | 8,5 |
| Milotic | 79,2 | 11,1 | 7,1 | 8,8 |
| Gardevoir | 70,8 | 10,7 | 6 | 7,7 |
| Flygon | 79,2 | 12,9 | 7,1 | 8,8 |
| Arceus | 52,1 | 7,3 | 4,3 | 5,4 |
| Mimikyu | 77,1 | 11,8 | 6,9 | 8,7 |
| Tinkaton | 62,5 | 9,1 | 5,5 | 6,8 |
| Scizor | 54,2 | 7,6 | 4,6 | 5,8 |
| Darkrai | 52,1 | 8,2 | 4,6 | 5,8 |
| Aggron | 79,2 | 11,1 | 7,1 | 8,8 |
| Ampharos | 60,4 | 8,4 | 5,1 | 6,4 |
| Haxorus | 79,2 | 12,2 | 7,1 | 8,8 |
| Skarmory | 79,2 | 11,6 | 7,1 | 8,8 |
| Steelix | 79,2 | 11,6 | 7,1 | 8,8 |
| Giratina | 81,3 | 12,2 | 7,4 | 9,2 |
| Blaziken | 60,4 | 8,9 | 5,4 | 6,7 |
| Braixen | 79,2 | 11,1 | 7,1 | 8,8 |
| **Mediana de DPS** | 66,7 | 9,8 | 5,7 | 7,2 |

## Mewtwo

Tipos: **Psychic** · HP 181 · Atk 130 · Def 110 · SpA 174 · SpD 110 · Vel 150

| Rival | Básica: Telequinesis<br>Psychic · Esp · Pot 38 · CD 0,6 s | Habilidad 1: Barrera Psíquica<br>Psychic · Estado · Pot — · CD 10 s | Habilidad 2: Psíquico<br>Psychic · Esp · Pot 75 · CD 7 s | Definitiva: Psicoataque<br>Psychic · Esp · Pot 94 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 55 | Estado | 9,4 | 10 |
| Charmander | 63,3 | Estado | 10,9 | 11,9 |
| Squirtle | 56,7 | Estado | 9,6 | 10,5 |
| Pikachu | 63,3 | Estado | 10,6 | 11,5 |
| Gengar | 51,7 | Estado | 8,7 | 9,6 |
| Voltorb | 55 | Estado | 9,1 | 9,9 |
| Eevee | 56,7 | Estado | 9,4 | 10,3 |
| Donphan | 60 | Estado | 10 | 11 |
| Lucario | 51,7 | Estado | 8,9 | 9,5 |
| Greninja | 41,7 | Estado | 7 | 7,8 |
| Mew | 38,3 | Estado | 6,6 | 7,1 |
| Onix | 60 | Estado | 10 | 11 |
| Scyther | 48,3 | Estado | 8 | 8,8 |
| Gyarados | 41,7 | Estado | 6,7 | 7,3 |
| Tyranitar | 35 | Estado | 5,6 | 6,1 |
| Articuno | 35 | Estado | 5,4 | 6,1 |
| Zapdos | 43,3 | Estado | 7,3 | 8 |
| Moltres | 45 | Estado | 7,6 | 8,4 |
| Raikou | 41,7 | Estado | 7 | 7,6 |
| Entei | 48,3 | Estado | 8 | 8,8 |
| Suicune | 41,7 | Estado | 7 | 7,6 |
| Lugia | 25 | Estado | 4,4 | 4,8 |
| Ho-Oh | 28,3 | Estado | 4,9 | 5,4 |
| Celebi | 35 | Estado | 5,7 | 6,3 |
| Kyogre | 41,7 | Estado | 6,7 | 7,3 |
| Groudon | 43,3 | Estado | 7,3 | 8 |
| Rayquaza | 45 | Estado | 7,6 | 8,4 |
| Zangoose | 60 | Estado | 10 | 11 |
| Cubone | 61,7 | Estado | 10,3 | 11,3 |
| Dragonite | 41,7 | Estado | 6,7 | 7,3 |
| Sneasel | 40 | Estado | 6,7 | 7,4 |
| Garchomp | 60 | Estado | 10 | 11 |
| Absol | 50 | Estado | 8,4 | 9,3 |
| Alakazam | 38,3 | Estado | 6,6 | 7,1 |
| Milotic | 60 | Estado | 10 | 11 |
| Gardevoir | 33,3 | Estado | 5,6 | 6,1 |
| Flygon | 60 | Estado | 10 | 11 |
| Arceus | 38,3 | Estado | 6,3 | 6,8 |
| Mimikyu | 60 | Estado | 10 | 11 |
| Tinkaton | 36,7 | Estado | 6 | 6,6 |
| Scizor | 45 | Estado | 7,6 | 8,3 |
| Darkrai | 35 | Estado | 5,9 | 6,4 |
| Aggron | 56,7 | Estado | 9,4 | 10,4 |
| Ampharos | 41,7 | Estado | 6,7 | 7,3 |
| Haxorus | 60 | Estado | 10 | 11 |
| Skarmory | 56,7 | Estado | 9,4 | 10,4 |
| Steelix | 56,7 | Estado | 9,4 | 10,4 |
| Giratina | 60 | Estado | 10 | 11 |
| Weavile | 36,7 | Estado | 6,4 | 7 |
| Blaziken | 50 | Estado | 8,3 | 9,1 |
| Braixen | 60 | Estado | 10 | 11 |
| **Mediana de DPS** | 48,3 | — | 8 | 8,8 |

## Mew

Tipos: **Psychic** · HP 169 · Atk 120 · Def 115 · SpA 120 · SpD 115 · Vel 120

| Rival | Básica: Golpe Psíquico<br>Psychic · Esp · Pot 45 · CD 0,3 s | Habilidad 1: Agilidad<br>Psychic · Fís · Pot 0 · CD 8 s | Habilidad 2: Premonición<br>Psychic · Esp · Pot 80 · CD 10 s | Definitiva: Recuperación<br>Psychic · Esp · Pot 0/s · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 90 | Estado | 4,8 | Estado |
| Charmander | 106,7 | Estado | 5,6 | Estado |
| Squirtle | 93,3 | Estado | 5 | Estado |
| Pikachu | 103,3 | Estado | 5,4 | Estado |
| Gengar | 86,7 | Estado | 4,6 | Estado |
| Voltorb | 90 | Estado | 4,8 | Estado |
| Eevee | 90 | Estado | 4,9 | Estado |
| Donphan | 96,7 | Estado | 5,1 | Estado |
| Lucario | 83,3 | Estado | 4,5 | Estado |
| Greninja | 70 | Estado | 3,7 | Estado |
| Mewtwo | 66,7 | Estado | 3,6 | Estado |
| Onix | 96,7 | Estado | 5,1 | Estado |
| Scyther | 80 | Estado | 4,2 | Estado |
| Gyarados | 63,3 | Estado | 3,5 | Estado |
| Tyranitar | 53,3 | Estado | 2,9 | Estado |
| Articuno | 53,3 | Estado | 2,9 | Estado |
| Zapdos | 73,3 | Estado | 3,8 | Estado |
| Moltres | 76,7 | Estado | 3,9 | Estado |
| Raikou | 70 | Estado | 3,6 | Estado |
| Entei | 80 | Estado | 4,2 | Estado |
| Suicune | 70 | Estado | 3,6 | Estado |
| Lugia | 40 | Estado | 2,3 | Estado |
| Ho-Oh | 46,7 | Estado | 2,5 | Estado |
| Celebi | 56,7 | Estado | 3 | Estado |
| Kyogre | 63,3 | Estado | 3,4 | Estado |
| Groudon | 73,3 | Estado | 3,8 | Estado |
| Rayquaza | 76,7 | Estado | 3,9 | Estado |
| Zangoose | 96,7 | Estado | 5,1 | Estado |
| Cubone | 100 | Estado | 5,3 | Estado |
| Dragonite | 63,3 | Estado | 3,5 | Estado |
| Sneasel | 66,7 | Estado | 3,5 | Estado |
| Garchomp | 96,7 | Estado | 5,1 | Estado |
| Absol | 80 | Estado | 4,3 | Estado |
| Alakazam | 63,3 | Estado | 3,4 | Estado |
| Milotic | 96,7 | Estado | 5,1 | Estado |
| Gardevoir | 53,3 | Estado | 2,9 | Estado |
| Flygon | 96,7 | Estado | 5,1 | Estado |
| Arceus | 60 | Estado | 3,2 | Estado |
| Mimikyu | 96,7 | Estado | 5,1 | Estado |
| Tinkaton | 60 | Estado | 3,1 | Estado |
| Scizor | 73,3 | Estado | 3,9 | Estado |
| Darkrai | 56,7 | Estado | 3 | Estado |
| Aggron | 90 | Estado | 4,8 | Estado |
| Ampharos | 63,3 | Estado | 3,5 | Estado |
| Haxorus | 96,7 | Estado | 5,1 | Estado |
| Skarmory | 90 | Estado | 4,8 | Estado |
| Steelix | 90 | Estado | 4,8 | Estado |
| Giratina | 96,7 | Estado | 5,1 | Estado |
| Weavile | 63,3 | Estado | 3,3 | Estado |
| Blaziken | 83,3 | Estado | 4,4 | Estado |
| Braixen | 96,7 | Estado | 5,1 | Estado |
| **Mediana de DPS** | 80 | — | 4,2 | — |

## Scyther

Tipos: **Bug / Flying** · HP 150 · Atk 130 · Def 104 · SpA 75 · SpD 100 · Vel 125

| Rival | Básica: Golpe Furia<br>Bug · Fís · Pot 56 · CD 0,4 s | Habilidad 1: Corte Aéreo<br>Flying · Fís · Pot 65 · CD 6,5 s | Habilidad 2: Danza Espada<br>Normal · Estado · Pot — · CD 12 s | Definitiva: Tijera X<br>Bug · Fís · Pot 150 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 95 | 7,4 | Estado | 7,4 |
| Charmander | 102,5 | 7,8 | Estado | 7,9 |
| Squirtle | 85 | 6 | Estado | 6,5 |
| Pikachu | 110 | 7,4 | Estado | 8,3 |
| Gengar | 87,5 | 7,1 | Estado | 6,7 |
| Voltorb | 85 | 5,7 | Estado | 6,5 |
| Eevee | 112,5 | 8 | Estado | 8,5 |
| Donphan | 57,5 | 4 | Estado | 4,3 |
| Lucario | 72,5 | 5,7 | Estado | 5,6 |
| Greninja | 87,5 | 6 | Estado | 6,8 |
| Mewtwo | 75 | 5,1 | Estado | 5,7 |
| Mew | 70 | 4,9 | Estado | 5,4 |
| Onix | 40 | 2,8 | Estado | 3,1 |
| Gyarados | 77,5 | 5,8 | Estado | 5,9 |
| Tyranitar | 65 | 4 | Estado | 4,9 |
| Articuno | 60 | 4,6 | Estado | 4,7 |
| Zapdos | 70 | 5,1 | Estado | 5,4 |
| Moltres | 67,5 | 5,4 | Estado | 5 |
| Raikou | 82,5 | 5,5 | Estado | 6,4 |
| Entei | 67,5 | 5,1 | Estado | 5,2 |
| Suicune | 62,5 | 4,5 | Estado | 4,7 |
| Lugia | 52,5 | 3,8 | Estado | 3,9 |
| Ho-Oh | 67,5 | 5,4 | Estado | 5,1 |
| Celebi | 67,5 | 4,5 | Estado | 5,1 |
| Kyogre | 82,5 | 5,8 | Estado | 6,3 |
| Groudon | 52,5 | 3,7 | Estado | 3,7 |
| Rayquaza | 70 | 5,4 | Estado | 5,4 |
| Zangoose | 97,5 | 7,1 | Estado | 7,5 |
| Cubone | 62,5 | 4,5 | Estado | 4,8 |
| Dragonite | 57,5 | 4,5 | Estado | 4,5 |
| Sneasel | 100 | 7,1 | Estado | 7,9 |
| Garchomp | 97,5 | 7,1 | Estado | 7,5 |
| Absol | 100 | 7,1 | Estado | 7,9 |
| Alakazam | 95 | 6,6 | Estado | 7,2 |
| Milotic | 97,5 | 7,1 | Estado | 7,5 |
| Gardevoir | 85 | 6,2 | Estado | 6,6 |
| Flygon | 97,5 | 7,1 | Estado | 7,5 |
| Arceus | 62,5 | 4,3 | Estado | 4,6 |
| Mimikyu | 87,5 | 7,1 | Estado | 6,7 |
| Tinkaton | 72,5 | 5,5 | Estado | 5,6 |
| Scizor | 60 | 4,5 | Estado | 4,7 |
| Darkrai | 70 | 4,9 | Estado | 5,4 |
| Aggron | 92,5 | 6,3 | Estado | 7,1 |
| Ampharos | 72,5 | 4,8 | Estado | 5,5 |
| Haxorus | 97,5 | 7,1 | Estado | 7,5 |
| Skarmory | 87,5 | 6,6 | Estado | 6,7 |
| Steelix | 92,5 | 6,6 | Estado | 7,1 |
| Giratina | 92,5 | 7,1 | Estado | 7,1 |
| Weavile | 95 | 6,6 | Estado | 7,3 |
| Blaziken | 70 | 5,8 | Estado | 5,4 |
| Braixen | 92,5 | 7,1 | Estado | 7,1 |
| **Mediana de DPS** | 82,5 | 5,8 | — | 6,3 |

## Donphan

Tipos: **Ground** · HP 165 · Atk 140 · Def 140 · SpA 80 · SpD 80 · Vel 70

| Rival | Básica: Cornada<br>Ground · Fís · Pot 52 · CD 0,68 s | Habilidad 1: Giro Rápido<br>Normal · Fís · Pot 35 · CD 5 s | Habilidad 2: Rodada<br>Rock · Fís · Pot 90 · CD 5,5 s | Definitiva: Giga Impacto<br>Normal · Fís · Pot 145 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 55,9 | 5 | 11,1 | 13 |
| Charmander | 67,6 | 5,6 | 13,8 | 14,5 |
| Squirtle | 50 | 4,6 | 10,4 | 11,4 |
| Pikachu | 67,6 | 5,6 | 13,3 | 14,5 |
| Gengar | 58,8 | 4,2 | 11,1 | 11 |
| Voltorb | 51,5 | 4,6 | 10,4 | 11,4 |
| Eevee | 66,2 | 5,8 | 13,5 | 14,9 |
| Lucario | 50 | 4 | 8,7 | 10,3 |
| Greninja | 50 | 4,6 | 10,4 | 11,4 |
| Mewtwo | 42,6 | 3,8 | 8,7 | 9,5 |
| Mew | 39,7 | 3,6 | 8,4 | 9,1 |
| Onix | 23,5 | 2,2 | 4,5 | 5 |
| Scyther | 35,3 | 4 | 10 | 10 |
| Gyarados | 41,2 | 4,4 | 10,2 | 10,9 |
| Tyranitar | 38,2 | 3 | 7,3 | 7,5 |
| Articuno | 32,4 | 3,4 | 8,7 | 8,8 |
| Zapdos | 38,2 | 4 | 9,3 | 10 |
| Moltres | 38,2 | 4 | 9,8 | 9,9 |
| Raikou | 50 | 4,4 | 10 | 11 |
| Entei | 44,1 | 3,8 | 9,1 | 9,5 |
| Suicune | 36,8 | 3,2 | 7,5 | 8,3 |
| Lugia | 26,5 | 2,8 | 6,5 | 7 |
| Ho-Oh | 38,2 | 4 | 9,8 | 10 |
| Celebi | 33,8 | 3,2 | 7,3 | 8 |
| Kyogre | 48,5 | 4,4 | 9,8 | 10,9 |
| Groudon | 30,9 | 2,6 | 5,6 | 6,5 |
| Rayquaza | 36,8 | 4 | 9,3 | 10 |
| Zangoose | 57,4 | 5 | 11,8 | 13 |
| Cubone | 36,8 | 3,4 | 7,1 | 8,4 |
| Dragonite | 30,9 | 3,4 | 8 | 8,4 |
| Sneasel | 57,4 | 5 | 12,4 | 13 |
| Garchomp | 57,4 | 5 | 11,1 | 13 |
| Absol | 57,4 | 5 | 11,8 | 13 |
| Alakazam | 54,4 | 4,8 | 11,1 | 12,1 |
| Milotic | 57,4 | 5 | 11,8 | 13 |
| Gardevoir | 51,5 | 4,6 | 10,5 | 11,6 |
| Flygon | 57,4 | 5 | 11,1 | 13 |
| Arceus | 36,8 | 3,2 | 7,3 | 8 |
| Mimikyu | 57,4 | 4,2 | 11,8 | 11 |
| Tinkaton | 50 | 4 | 9,3 | 10,1 |
| Scizor | 36,8 | 3,2 | 7,8 | 8,3 |
| Darkrai | 39,7 | 3,6 | 8,4 | 9,1 |
| Aggron | 61,8 | 4,4 | 11,1 | 11,6 |
| Ampharos | 44,1 | 3,8 | 8,7 | 9,5 |
| Haxorus | 57,4 | 5 | 11,8 | 13 |
| Skarmory | 50 | 4,6 | 11,6 | 12,3 |
| Steelix | 58,8 | 4,6 | 10,5 | 12,3 |
| Giratina | 57,4 | 4,2 | 11,8 | 11 |
| Weavile | 54,4 | 4,8 | 11,6 | 12,3 |
| Blaziken | 48,5 | 4,2 | 9,3 | 10,5 |
| Braixen | 58,8 | 5 | 12,4 | 13 |
| **Mediana de DPS** | 50 | 4,2 | 10 | 10,9 |

## Tyranitar

Tipos: **Rock / Dark** · HP 175 · Atk 154 · Def 130 · SpA 115 · SpD 120 · Vel 81

| Rival | Básica: Triturar<br>Dark · Fís · Pot 50 · CD 0,85 s | Habilidad 1: Avalancha<br>Rock · Fís · Pot 55 · CD 5 s | Habilidad 2: Terremoto<br>Ground · Fís · Pot 18/s · CD 9 s | Definitiva: Roca Afilada<br>Rock · Fís · Pot 90 · CD 12 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 49,4 | 8,6 | 3 | 5,9 |
| Charmander | 55,3 | 10,6 | 4,1 | 7,2 |
| Squirtle | 42,4 | 7,8 | 3 | 5,4 |
| Pikachu | 55,3 | 10,2 | 4,1 | 6,8 |
| Gengar | 51,8 | 8,6 | 3,6 | 5,9 |
| Voltorb | 42,4 | 7,8 | 3 | 5,4 |
| Eevee | 56,5 | 10,4 | 4,1 | 7,2 |
| Donphan | 29,4 | 4,8 | 1,9 | 3,3 |
| Lucario | 38,8 | 6,8 | 3 | 4,7 |
| Greninja | 40 | 7,8 | 3 | 5,4 |
| Mewtwo | 36,5 | 6,6 | 2,4 | 4,5 |
| Mew | 35,3 | 6,4 | 2,4 | 4,3 |
| Onix | 20 | 3,6 | 1,3 | 2,4 |
| Scyther | 37,6 | 7,6 | 1,8 | 5,2 |
| Gyarados | 41,2 | 7,8 | 2,3 | 5,5 |
| Articuno | 32,9 | 6,8 | 1,9 | 4,6 |
| Zapdos | 37,6 | 7,2 | 1,9 | 4,9 |
| Moltres | 36,5 | 7,6 | 1,9 | 5,1 |
| Raikou | 41,2 | 7,6 | 3 | 5,3 |
| Entei | 35,3 | 6,8 | 2,4 | 4,7 |
| Suicune | 30,6 | 5,8 | 1,9 | 4 |
| Lugia | 28,2 | 5,2 | 1,3 | 3,3 |
| Ho-Oh | 37,6 | 7,6 | 1,9 | 5,2 |
| Celebi | 31,8 | 5,6 | 1,3 | 3,8 |
| Kyogre | 41,2 | 7,6 | 3 | 5,3 |
| Groudon | 25,9 | 4,4 | 1,3 | 3 |
| Rayquaza | 37,6 | 7,2 | 1,9 | 4,9 |
| Zangoose | 49,4 | 9,2 | 3,6 | 6,3 |
| Cubone | 31,8 | 5,4 | 1,9 | 3,8 |
| Dragonite | 31,8 | 6 | 1,3 | 4,2 |
| Sneasel | 45,9 | 9,6 | 3,6 | 6,5 |
| Garchomp | 49,4 | 8,6 | 3,6 | 5,9 |
| Absol | 45,9 | 9,2 | 3,6 | 6,3 |
| Alakazam | 45,9 | 8,6 | 3,6 | 5,8 |
| Milotic | 49,4 | 9,2 | 3,6 | 6,3 |
| Gardevoir | 42,4 | 8 | 3 | 5,5 |
| Flygon | 49,4 | 8,6 | 3,6 | 5,9 |
| Arceus | 30,6 | 5,6 | 1,9 | 3,8 |
| Mimikyu | 48,2 | 9,2 | 3,6 | 6,3 |
| Tinkaton | 37,6 | 7,2 | 3 | 4,8 |
| Scizor | 32,9 | 6 | 1,9 | 4,1 |
| Darkrai | 31,8 | 6,4 | 2,4 | 4,3 |
| Aggron | 49,4 | 8,6 | 3,6 | 5,9 |
| Ampharos | 35,3 | 6,6 | 2,4 | 4,5 |
| Haxorus | 49,4 | 9,2 | 3,6 | 6,3 |
| Skarmory | 49,4 | 9 | 3 | 6,2 |
| Steelix | 49,4 | 8,2 | 3,6 | 5,6 |
| Giratina | 51,8 | 9,2 | 3,6 | 6,3 |
| Weavile | 42,4 | 9 | 3,6 | 6,1 |
| Blaziken | 36,5 | 7,2 | 3 | 4,8 |
| Braixen | 49,4 | 9,6 | 3,6 | 6,5 |
| **Mediana de DPS** | 41,2 | 7,6 | 3 | 5,3 |

## Onix

Tipos: **Rock / Ground** · HP 135 · Atk 75 · Def 195 · SpA 54 · SpD 80 · Vel 90

| Rival | Básica: Atadura<br>Rock · Fís · Pot 84 · CD 0,7 s | Habilidad 1: Lanzarrocas<br>Rock · Fís · Pot 112 · CD 3,5 s | Habilidad 2: Excavar<br>Ground · Fís · Pot 95 · CD 5,5 s | Definitiva: Fisura<br>Ground · Fís · Pot 180 · CD 11 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 45,7 | 12,3 | 6,7 | 6,5 |
| Charmander | 55,7 | 15,1 | 8,2 | 7,6 |
| Squirtle | 42,9 | 11,1 | 6,2 | 5,8 |
| Pikachu | 54,3 | 14,6 | 8,2 | 7,6 |
| Gengar | 45,7 | 12,3 | 7,1 | 6,9 |
| Voltorb | 42,9 | 11,1 | 6,4 | 6,1 |
| Eevee | 54,3 | 14,6 | 8 | 7,5 |
| Donphan | 25,7 | 6,9 | 4,2 | 3,8 |
| Lucario | 35,7 | 9,7 | 6 | 5,7 |
| Greninja | 42,9 | 11,1 | 6,2 | 5,8 |
| Mewtwo | 35,7 | 9,4 | 5,1 | 4,8 |
| Mew | 35,7 | 9,1 | 4,9 | 4,6 |
| Scyther | 40 | 10,9 | 4,4 | 4,1 |
| Gyarados | 41,4 | 11,1 | 4,9 | 4,6 |
| Tyranitar | 31,4 | 8 | 4,7 | 4,3 |
| Articuno | 37,1 | 9,4 | 4 | 3,7 |
| Zapdos | 38,6 | 10,3 | 4,5 | 4,5 |
| Moltres | 40 | 10,6 | 4,5 | 4,5 |
| Raikou | 41,4 | 10,9 | 6,2 | 5,8 |
| Entei | 37,1 | 9,7 | 5,3 | 5 |
| Suicune | 31,4 | 8,3 | 4,5 | 4,2 |
| Lugia | 25,7 | 7,4 | 3,1 | 2,9 |
| Ho-Oh | 40 | 10,9 | 4,5 | 4,5 |
| Celebi | 31,4 | 8 | 4,2 | 3,8 |
| Kyogre | 40 | 10,9 | 5,8 | 5,5 |
| Groudon | 22,9 | 6,3 | 3,5 | 3,4 |
| Rayquaza | 38,6 | 10,3 | 4,4 | 4,2 |
| Zangoose | 48,6 | 13,1 | 6,9 | 6,6 |
| Cubone | 30 | 7,7 | 4,5 | 4,3 |
| Dragonite | 34,3 | 8,6 | 3,8 | 3,5 |
| Sneasel | 50 | 13,7 | 6,9 | 6,6 |
| Garchomp | 45,7 | 12,3 | 6,9 | 6,6 |
| Absol | 48,6 | 13,1 | 6,9 | 6,6 |
| Alakazam | 45,7 | 12 | 6,5 | 6,2 |
| Milotic | 48,6 | 13,1 | 6,9 | 6,6 |
| Gardevoir | 42,9 | 11,4 | 6,2 | 5,9 |
| Flygon | 45,7 | 12,3 | 6,9 | 6,6 |
| Arceus | 31,4 | 8 | 4,5 | 4,1 |
| Mimikyu | 48,6 | 13,1 | 6,9 | 6,6 |
| Tinkaton | 37,1 | 10,3 | 6 | 5,7 |
| Scizor | 32,9 | 8,3 | 4,5 | 4,4 |
| Darkrai | 35,7 | 9,1 | 4,9 | 4,6 |
| Aggron | 45,7 | 12,3 | 7,5 | 7,3 |
| Ampharos | 35,7 | 9,4 | 5,3 | 5 |
| Haxorus | 48,6 | 13,1 | 6,9 | 6,6 |
| Skarmory | 47,1 | 12,9 | 6 | 5,9 |
| Steelix | 42,9 | 11,7 | 7,1 | 6,9 |
| Giratina | 48,6 | 13,1 | 6,9 | 6,6 |
| Weavile | 47,1 | 12,9 | 6,5 | 6,2 |
| Blaziken | 37,1 | 10 | 5,8 | 5,5 |
| Braixen | 50 | 13,7 | 7,1 | 6,9 |
| **Mediana de DPS** | 41,4 | 10,9 | 6 | 5,7 |

## Groudon

Tipos: **Ground** · HP 175 · Atk 170 · Def 160 · SpA 120 · SpD 110 · Vel 110

| Rival | Básica: Cuchillada<br>Normal · Fís · Pot 42 · CD 0,6 s | Habilidad 1: Terremoto<br>Ground · Fís · Pot 16/s · CD 9 s | Habilidad 2: Avalancha<br>Rock · Fís · Pot 51 · CD 5 s | Definitiva: Filo del Abismo<br>Ground · Fís · Pot 85 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 61,7 | 3 | 8,4 | 5,1 |
| Charmander | 68,3 | 4,1 | 10,2 | 6,1 |
| Squirtle | 55 | 3 | 7,8 | 4,5 |
| Pikachu | 68,3 | 4,1 | 9,8 | 6,1 |
| Gengar | 51,7 | 3,6 | 8,4 | 5,3 |
| Voltorb | 55 | 3 | 7,8 | 4,7 |
| Eevee | 70 | 4,1 | 10,2 | 5,9 |
| Donphan | 36,7 | 1,9 | 4,8 | 3 |
| Lucario | 48,3 | 3 | 6,6 | 4,5 |
| Greninja | 55 | 3 | 7,8 | 4,5 |
| Mewtwo | 45 | 2,4 | 6,6 | 3,7 |
| Mew | 43,3 | 2,4 | 6,4 | 3,6 |
| Onix | 25 | 1,3 | 3,6 | 2,2 |
| Scyther | 48,3 | 1,8 | 7,6 | 3,2 |
| Gyarados | 51,7 | 2,3 | 7,6 | 3,7 |
| Tyranitar | 36,7 | 1,9 | 5,6 | 3,3 |
| Articuno | 41,7 | 1,3 | 6,6 | 2,9 |
| Zapdos | 46,7 | 1,9 | 7,2 | 3,5 |
| Moltres | 46,7 | 1,9 | 7,4 | 3,4 |
| Raikou | 53,3 | 3 | 7,6 | 4,5 |
| Entei | 45 | 2,4 | 6,8 | 3,9 |
| Suicune | 40 | 1,9 | 5,8 | 3,3 |
| Lugia | 33,3 | 0,8 | 5 | 2,3 |
| Ho-Oh | 46,7 | 1,9 | 7,6 | 3,5 |
| Celebi | 40 | 1,3 | 5,6 | 3 |
| Kyogre | 51,7 | 3 | 7,4 | 4,3 |
| Rayquaza | 46,7 | 1,9 | 7,2 | 3,3 |
| Zangoose | 61,7 | 3,6 | 9 | 5,1 |
| Cubone | 40 | 1,9 | 5,4 | 3,3 |
| Dragonite | 40 | 1,3 | 6 | 2,8 |
| Sneasel | 61,7 | 3,6 | 9,4 | 5,1 |
| Garchomp | 61,7 | 3,6 | 8,4 | 5,1 |
| Absol | 61,7 | 3,6 | 9 | 5,1 |
| Alakazam | 58,3 | 3 | 8,4 | 4,8 |
| Milotic | 61,7 | 3,6 | 9 | 5,1 |
| Gardevoir | 55 | 3 | 8 | 4,6 |
| Flygon | 61,7 | 3,6 | 8,4 | 5,1 |
| Arceus | 40 | 1,9 | 5,6 | 3,2 |
| Mimikyu | 51,7 | 3,6 | 9 | 5,1 |
| Tinkaton | 48,3 | 3 | 7 | 4,5 |
| Scizor | 38,3 | 1,3 | 5,8 | 3,3 |
| Darkrai | 43,3 | 2,4 | 6,4 | 3,6 |
| Aggron | 55 | 3,6 | 8,4 | 5,6 |
| Ampharos | 45 | 2,4 | 6,6 | 3,9 |
| Haxorus | 61,7 | 3,6 | 9 | 5,1 |
| Skarmory | 58,3 | 3 | 8,8 | 4,5 |
| Steelix | 58,3 | 3,6 | 8 | 5,3 |
| Giratina | 51,7 | 3,6 | 9 | 5,1 |
| Weavile | 58,3 | 3,6 | 8,8 | 4,9 |
| Blaziken | 50 | 2,4 | 7,2 | 4,4 |
| Braixen | 61,7 | 3,6 | 9,4 | 5,3 |
| **Mediana de DPS** | 51,7 | 3 | 7,6 | 4,5 |

## Celebi

Tipos: **Psychic / Grass** · HP 191 · Atk 128 · Def 130 · SpA 135 · SpD 132 · Vel 120

| Rival | Básica: Hoja Mágica<br>Grass · Esp · Pot 52 · CD 0,7 s | Habilidad 1: Rayo Solar<br>Grass · Esp · Pot 105 · CD 7 s | Habilidad 2: Deseo<br>Psychic · Esp · Pot 0 · CD 11 s | Definitiva: Futuro Siniestro<br>Psychic · Esp · Pot 125 · CD 13 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 42,9 | 8,7 | Estado | 6,5 |
| Charmander | 54,3 | 11 | Estado | 7,5 |
| Squirtle | 52,9 | 10,9 | Estado | 6,7 |
| Pikachu | 55,7 | 11,4 | Estado | 7,3 |
| Gengar | 42,9 | 8,6 | Estado | 6,2 |
| Voltorb | 50 | 9,9 | Estado | 6,3 |
| Eevee | 51,4 | 10,3 | Estado | 6,6 |
| Donphan | 55,7 | 11,3 | Estado | 6,9 |
| Lucario | 45,7 | 9,1 | Estado | 6,1 |
| Greninja | 47,1 | 9,6 | Estado | 4,9 |
| Mewtwo | 40 | 7,9 | Estado | 4,8 |
| Mew | 37,1 | 7,6 | Estado | 4,6 |
| Onix | 58,6 | 11,9 | Estado | 6,9 |
| Scyther | 38,6 | 7,9 | Estado | 5,6 |
| Gyarados | 34,3 | 7,1 | Estado | 4,6 |
| Tyranitar | 37,1 | 7,6 | Estado | 3,9 |
| Articuno | 28,6 | 5,7 | Estado | 3,9 |
| Zapdos | 37,1 | 7,4 | Estado | 5,1 |
| Moltres | 37,1 | 7,4 | Estado | 5,3 |
| Raikou | 37,1 | 7,6 | Estado | 4,9 |
| Entei | 40 | 8,1 | Estado | 5,6 |
| Suicune | 38,6 | 7,9 | Estado | 4,9 |
| Lugia | 22,9 | 4,7 | Estado | 3 |
| Ho-Oh | 22,9 | 4,7 | Estado | 3,5 |
| Kyogre | 37,1 | 7,6 | Estado | 4,6 |
| Groudon | 41,4 | 8,1 | Estado | 5,1 |
| Rayquaza | 37,1 | 7,4 | Estado | 5,3 |
| Zangoose | 54,3 | 10,9 | Estado | 6,9 |
| Cubone | 55,7 | 11,4 | Estado | 7,2 |
| Dragonite | 31,4 | 6,6 | Estado | 4,6 |
| Sneasel | 42,9 | 8,7 | Estado | 4,8 |
| Garchomp | 52,9 | 10,7 | Estado | 6,9 |
| Absol | 54,3 | 10,9 | Estado | 5,8 |
| Alakazam | 37,1 | 7,6 | Estado | 4,6 |
| Milotic | 55,7 | 11,3 | Estado | 6,9 |
| Gardevoir | 32,9 | 6,6 | Estado | 3,9 |
| Flygon | 52,9 | 10,7 | Estado | 6,9 |
| Arceus | 34,3 | 6,7 | Estado | 4,3 |
| Mimikyu | 54,3 | 10,9 | Estado | 6,9 |
| Tinkaton | 32,9 | 6,6 | Estado | 4,2 |
| Scizor | 38,6 | 7,9 | Estado | 5,3 |
| Darkrai | 37,1 | 7,6 | Estado | 4,2 |
| Aggron | 52,9 | 10,7 | Estado | 6,5 |
| Ampharos | 35,7 | 7,3 | Estado | 4,6 |
| Haxorus | 51,4 | 10,3 | Estado | 6,9 |
| Skarmory | 48,6 | 9,7 | Estado | 6,5 |
| Steelix | 52,9 | 10,7 | Estado | 6,5 |
| Giratina | 51,4 | 10,3 | Estado | 6,9 |
| Weavile | 41,4 | 8,3 | Estado | 4,5 |
| Blaziken | 40 | 8,1 | Estado | 5,8 |
| Braixen | 51,4 | 10,3 | Estado | 6,9 |
| **Mediana de DPS** | 41,4 | 8,3 | — | 5,6 |

## Blaziken

Tipos: **Fire / Fighting** · HP 165 · Atk 140 · Def 100 · SpA 80 · SpD 100 · Vel 120

| Rival | Básica: Patada Ígnea<br>Fire · Fís · Pot 56 · CD 0,65 s | Habilidad 1: Nitrocarga<br>Fire · Fís · Pot 58 · CD 5,5 s | Habilidad 2: Gancho Cielo<br>Fighting · Fís · Pot 85 · CD 6,5 s | Definitiva: Envite Ígneo<br>Fire · Fís · Pot 125 · CD 14 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 69,2 | 8,4 | 9,2 | 7 |
| Charmander | 67,7 | 8,4 | 10,9 | 6,9 |
| Squirtle | 53,8 | 6,5 | 8,5 | 5,4 |
| Pikachu | 72,3 | 8,9 | 10,9 | 7,4 |
| Gengar | 66,2 | 8 | 7,8 | 6,7 |
| Voltorb | 56,9 | 6,9 | 8,5 | 5,8 |
| Eevee | 75,4 | 9,3 | 11,7 | 7,7 |
| Donphan | 38,5 | 4,5 | 5,7 | 3,9 |
| Lucario | 55,4 | 6,9 | 8,5 | 5,8 |
| Greninja | 53,8 | 6,5 | 8,8 | 5,4 |
| Mewtwo | 47,7 | 5,8 | 6,8 | 4,9 |
| Mew | 44,6 | 5,6 | 6,5 | 4,6 |
| Onix | 24,6 | 3,1 | 4,2 | 2,6 |
| Scyther | 52,3 | 6,4 | 6,9 | 5,4 |
| Gyarados | 50,8 | 6,4 | 7,7 | 5,3 |
| Tyranitar | 36,9 | 4,5 | 6,5 | 3,9 |
| Articuno | 44,6 | 5,5 | 6,5 | 4,8 |
| Zapdos | 49,2 | 6,2 | 7,1 | 5,1 |
| Moltres | 46,2 | 5,6 | 7,1 | 4,8 |
| Raikou | 55,4 | 6,7 | 8,3 | 5,6 |
| Entei | 44,6 | 5,5 | 7,2 | 4,6 |
| Suicune | 38,5 | 4,7 | 6,2 | 4 |
| Lugia | 35,4 | 4,4 | 4,6 | 3,6 |
| Ho-Oh | 46,2 | 5,8 | 7,1 | 4,9 |
| Celebi | 41,5 | 5,1 | 5,7 | 4,3 |
| Kyogre | 50,8 | 6,4 | 8,2 | 5,3 |
| Groudon | 33,8 | 4,2 | 4,9 | 3,4 |
| Rayquaza | 46,2 | 5,8 | 7,1 | 4,9 |
| Zangoose | 66,2 | 8 | 10,3 | 6,7 |
| Cubone | 41,5 | 5,1 | 6,2 | 4,3 |
| Dragonite | 38,5 | 4,7 | 5,8 | 4,1 |
| Sneasel | 69,2 | 8,4 | 10,8 | 7 |
| Garchomp | 61,5 | 7,5 | 9,8 | 6,4 |
| Absol | 66,2 | 8 | 10,3 | 6,7 |
| Alakazam | 60 | 7,3 | 8,6 | 6,3 |
| Milotic | 61,5 | 7,5 | 9,8 | 6,4 |
| Gardevoir | 58,5 | 6,9 | 7,8 | 6 |
| Flygon | 61,5 | 7,5 | 9,8 | 6,4 |
| Arceus | 40 | 4,9 | 6,2 | 4,1 |
| Mimikyu | 66,2 | 8 | 7,8 | 6,7 |
| Tinkaton | 55,4 | 6,7 | 7,8 | 5,7 |
| Scizor | 46,2 | 5,6 | 6,5 | 5 |
| Darkrai | 44,6 | 5,6 | 7,2 | 4,6 |
| Aggron | 64,6 | 7,8 | 10,8 | 6,6 |
| Ampharos | 47,7 | 5,8 | 7,2 | 4,9 |
| Haxorus | 61,5 | 7,5 | 9,8 | 6,4 |
| Skarmory | 69,2 | 8,4 | 9,7 | 7 |
| Steelix | 69,2 | 8,4 | 10,3 | 7 |
| Giratina | 61,5 | 7,5 | 8,3 | 6,4 |
| Weavile | 61,5 | 8 | 10,2 | 6,6 |
| Braixen | 61,5 | 7,5 | 9,8 | 6,4 |
| **Mediana de DPS** | 53,8 | 6,5 | 7,8 | 5,4 |

## Lugia

Tipos: **Psychic / Flying** · HP 181 · Atk 110 · Def 150 · SpA 110 · SpD 174 · Vel 130

| Rival | Básica: Onda Mental<br>Psychic · Esp · Pot 47 · CD 0,8 s | Habilidad 1: Marea<br>Water · Esp · Pot 30/s · CD 11 s | Habilidad 2: Ciclón<br>Flying · Esp · Pot 45/s · CD 4,6 s | Definitiva: Aerochorro<br>Flying · Esp · Pot 120 · CD 18 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 32,5 | 2,9 | 12,2 | 3,7 |
| Charmander | 37,5 | 3,8 | 13,5 | 4,3 |
| Squirtle | 33,8 | 2,9 | 12,2 | 3,8 |
| Pikachu | 36,3 | 3,8 | 12,4 | 3,9 |
| Gengar | 31,3 | 2,9 | 11,3 | 3,3 |
| Voltorb | 31,3 | 3,4 | 11,1 | 3,4 |
| Eevee | 32,5 | 3,4 | 12,2 | 3,7 |
| Donphan | 35 | 3,8 | 13,3 | 3,9 |
| Lucario | 30 | 3,4 | 11,1 | 3,5 |
| Greninja | 25 | 2,5 | 11,3 | 3,3 |
| Mewtwo | 23,8 | 2,5 | 9,1 | 2,8 |
| Mew | 22,5 | 2,5 | 9,1 | 2,8 |
| Onix | 35 | 3,9 | 12,2 | 3,7 |
| Scyther | 28,8 | 2,9 | 10,2 | 3,3 |
| Gyarados | 22,5 | 2 | 9,1 | 2,7 |
| Tyranitar | 18,8 | 2,5 | 8 | 2,5 |
| Articuno | 18,8 | 2 | 7 | 2,2 |
| Zapdos | 26,3 | 2,5 | 8 | 2,7 |
| Moltres | 27,5 | 2,5 | 10,2 | 3 |
| Raikou | 23,8 | 2,5 | 8 | 2,6 |
| Entei | 28,8 | 2,9 | 10,2 | 3,2 |
| Suicune | 23,8 | 2 | 9,1 | 2,8 |
| Ho-Oh | 16,3 | 1,5 | 5,9 | 1,9 |
| Celebi | 20 | 1,5 | 8 | 2,6 |
| Kyogre | 22,5 | 2 | 9,1 | 2,7 |
| Groudon | 26,3 | 2,5 | 9,1 | 2,8 |
| Rayquaza | 27,5 | 2 | 10,2 | 3 |
| Zangoose | 35 | 3,8 | 13,3 | 3,9 |
| Cubone | 36,3 | 3,8 | 13,3 | 4,1 |
| Dragonite | 22,5 | 2 | 9,1 | 2,7 |
| Sneasel | 23,8 | 2,9 | 10,2 | 3,2 |
| Garchomp | 35 | 3,4 | 13,3 | 3,9 |
| Absol | 28,8 | 3,8 | 13,3 | 3,9 |
| Alakazam | 22,5 | 2,5 | 9,1 | 2,8 |
| Milotic | 35 | 3,4 | 13,3 | 3,9 |
| Gardevoir | 18,8 | 2 | 8 | 2,4 |
| Flygon | 35 | 3,4 | 13,3 | 3,9 |
| Arceus | 21,3 | 2 | 8 | 2,4 |
| Mimikyu | 35 | 3,8 | 13,3 | 3,9 |
| Tinkaton | 21,3 | 2 | 7 | 2,4 |
| Scizor | 26,3 | 2,9 | 9,1 | 3,1 |
| Darkrai | 20 | 2,5 | 9,1 | 2,8 |
| Aggron | 32,5 | 3,8 | 11,1 | 3,6 |
| Ampharos | 22,5 | 2,5 | 8 | 2,5 |
| Haxorus | 35 | 3,4 | 13,3 | 3,9 |
| Skarmory | 32,5 | 3,8 | 12,2 | 3,7 |
| Steelix | 32,5 | 3,8 | 12,2 | 3,7 |
| Giratina | 35 | 3,4 | 13,3 | 3,9 |
| Weavile | 22,5 | 2,5 | 10,2 | 3 |
| Blaziken | 30 | 2,9 | 10,2 | 3,3 |
| Braixen | 35 | 3,8 | 13,3 | 3,9 |
| **Mediana de DPS** | 28,8 | 2,9 | 10,2 | 3,3 |

## Ho-Oh

Tipos: **Fire / Flying** · HP 169 · Atk 150 · Def 105 · SpA 130 · SpD 165 · Vel 110

| Rival | Básica: Golpe Ala<br>Flying · Fís · Pot 51 · CD 0,55 s | Habilidad 1: Pájaro Osado<br>Flying · Fís · Pot 92 · CD 6 s | Habilidad 2: Recuperación<br>Fire · Esp · Pot 0 · CD 14 s | Definitiva: Fuego Sagrado<br>Fire · Fís · Pot 46/s · CD 3 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 80 | 12,8 | Estado | 16,7 |
| Charmander | 83,6 | 13,7 | Estado | 18,7 |
| Squirtle | 65,5 | 10,8 | Estado | 13,7 |
| Pikachu | 78,2 | 12,8 | Estado | 20 |
| Gengar | 76,4 | 12,3 | Estado | 16,7 |
| Voltorb | 61,8 | 10,2 | Estado | 14,7 |
| Eevee | 87,3 | 14,2 | Estado | 20 |
| Donphan | 45,5 | 7,2 | Estado | 9,7 |
| Lucario | 61,8 | 10,3 | Estado | 13,7 |
| Greninja | 65,5 | 10,8 | Estado | 13,7 |
| Mewtwo | 54,5 | 9 | Estado | 12,3 |
| Mew | 52,7 | 8,5 | Estado | 12,3 |
| Onix | 29,1 | 4,8 | Estado | 5,7 |
| Scyther | 60 | 9,8 | Estado | 12,7 |
| Gyarados | 63,6 | 10,5 | Estado | 12,7 |
| Tyranitar | 41,8 | 7,2 | Estado | 9,7 |
| Articuno | 50,9 | 8,3 | Estado | 11,3 |
| Zapdos | 54,5 | 8,8 | Estado | 12,7 |
| Moltres | 56,4 | 9,3 | Estado | 11,7 |
| Raikou | 60 | 9,8 | Estado | 13,7 |
| Entei | 54,5 | 9 | Estado | 11,3 |
| Suicune | 47,3 | 7,8 | Estado | 9,7 |
| Lugia | 41,8 | 6,5 | Estado | 9,7 |
| Celebi | 47,3 | 8 | Estado | 10,7 |
| Kyogre | 63,6 | 10,5 | Estado | 12,7 |
| Groudon | 40 | 6,2 | Estado | 8,7 |
| Rayquaza | 58,2 | 9,3 | Estado | 11,7 |
| Zangoose | 76,4 | 12,3 | Estado | 16,7 |
| Cubone | 47,3 | 8 | Estado | 11,3 |
| Dragonite | 47,3 | 8 | Estado | 10,3 |
| Sneasel | 76,4 | 12,3 | Estado | 16,7 |
| Garchomp | 76,4 | 12,3 | Estado | 15,7 |
| Absol | 76,4 | 12,3 | Estado | 16,7 |
| Alakazam | 69,1 | 11,5 | Estado | 15,7 |
| Milotic | 76,4 | 12,3 | Estado | 15,7 |
| Gardevoir | 67,3 | 11 | Estado | 14,7 |
| Flygon | 76,4 | 12,3 | Estado | 15,7 |
| Arceus | 45,5 | 7,7 | Estado | 10,7 |
| Mimikyu | 76,4 | 12,3 | Estado | 16,7 |
| Tinkaton | 58,2 | 9,5 | Estado | 13,7 |
| Scizor | 49,1 | 8,2 | Estado | 12,3 |
| Darkrai | 52,7 | 8,5 | Estado | 12,3 |
| Aggron | 67,3 | 11 | Estado | 15,7 |
| Ampharos | 50,9 | 8,5 | Estado | 12,3 |
| Haxorus | 76,4 | 12,3 | Estado | 15,7 |
| Skarmory | 70,9 | 11,7 | Estado | 16,7 |
| Steelix | 70,9 | 11,7 | Estado | 16,7 |
| Giratina | 76,4 | 12,3 | Estado | 15,7 |
| Weavile | 69,1 | 11,7 | Estado | 15,7 |
| Blaziken | 61,8 | 10,2 | Estado | 12,7 |
| Braixen | 76,4 | 12,3 | Estado | 15,7 |
| **Mediana de DPS** | 61,8 | 10,3 | — | 13,7 |

## Gyarados

Tipos: **Water / Flying** · HP 165 · Atk 145 · Def 96 · SpA 80 · SpD 120 · Vel 101

| Rival | Básica: Acua Cola<br>Water · Fís · Pot 55 · CD 0,7 s | Habilidad 1: Cascada<br>Water · Fís · Pot 70 · CD 5,5 s | Habilidad 2: Triturar<br>Dark · Fís · Pot 85 · CD 6 s | Definitiva: Dragoaliento<br>Dragon · Fís · Pot 140 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 57,1 | 9,3 | 10,5 | 6,9 |
| Charmander | 71,4 | 11,6 | 11,8 | 7,7 |
| Squirtle | 51,4 | 8,2 | 9,2 | 6,1 |
| Pikachu | 68,6 | 11,1 | 11,8 | 7,7 |
| Gengar | 61,4 | 9,8 | 11 | 6,9 |
| Voltorb | 54,3 | 8,7 | 9,2 | 6,1 |
| Eevee | 71,4 | 11,5 | 12,2 | 7,9 |
| Donphan | 37,1 | 5,8 | 6,2 | 4 |
| Lucario | 51,4 | 8,4 | 8,3 | 5,5 |
| Greninja | 51,4 | 8,2 | 8,7 | 6,1 |
| Mewtwo | 44,3 | 7,1 | 8,2 | 5,1 |
| Mew | 42,9 | 6,9 | 7,8 | 4,9 |
| Onix | 25,7 | 4,5 | 4,3 | 2,9 |
| Scyther | 47,1 | 7,6 | 8,2 | 5,3 |
| Tyranitar | 38,6 | 6,4 | 6,2 | 4,3 |
| Articuno | 41,4 | 6,7 | 7,2 | 4,7 |
| Zapdos | 47,1 | 7,6 | 8,2 | 5,3 |
| Moltres | 48,6 | 8 | 8,2 | 5,3 |
| Raikou | 51,4 | 8,5 | 9 | 5,9 |
| Entei | 45,7 | 7,3 | 7,8 | 5,1 |
| Suicune | 35,7 | 6 | 6,7 | 4,4 |
| Lugia | 34,3 | 5,3 | 6 | 3,7 |
| Ho-Oh | 48,6 | 8 | 8,2 | 5,3 |
| Celebi | 34,3 | 5,8 | 6,7 | 4,3 |
| Kyogre | 48,6 | 7,8 | 8,8 | 5,8 |
| Groudon | 32,9 | 5,1 | 5,3 | 3,5 |
| Rayquaza | 44,3 | 7,1 | 8,2 | 5,6 |
| Zangoose | 61,4 | 9,8 | 10,5 | 6,9 |
| Cubone | 41,4 | 6,5 | 6,8 | 4,5 |
| Dragonite | 37,1 | 6 | 6,8 | 4,7 |
| Sneasel | 61,4 | 9,8 | 9,8 | 6,9 |
| Garchomp | 60 | 9,6 | 10,5 | 7,3 |
| Absol | 61,4 | 9,8 | 9,8 | 6,9 |
| Alakazam | 55,7 | 9,3 | 10,5 | 6,5 |
| Milotic | 57,1 | 9,3 | 10,5 | 6,9 |
| Gardevoir | 54,3 | 8,9 | 9,3 | 5,3 |
| Flygon | 60 | 9,6 | 10,5 | 7,3 |
| Arceus | 37,1 | 6,2 | 6,5 | 4,3 |
| Mimikyu | 61,4 | 9,8 | 10,3 | 5,9 |
| Tinkaton | 51,4 | 8,4 | 8,2 | 4,6 |
| Scizor | 41,4 | 6,7 | 7,2 | 4,4 |
| Darkrai | 42,9 | 6,9 | 7 | 4,9 |
| Aggron | 64,3 | 10,2 | 10,5 | 6,5 |
| Ampharos | 44,3 | 7,1 | 7,8 | 5,1 |
| Haxorus | 57,1 | 9,3 | 10,5 | 7,3 |
| Skarmory | 61,4 | 9,8 | 10,5 | 6,5 |
| Steelix | 64,3 | 10,2 | 10,5 | 6,5 |
| Giratina | 57,1 | 9,3 | 11 | 7,3 |
| Weavile | 57,1 | 9,3 | 9,5 | 6,5 |
| Blaziken | 51,4 | 8,4 | 8 | 5,6 |
| Braixen | 64,3 | 10,2 | 10,5 | 6,9 |
| **Mediana de DPS** | 51,4 | 8,4 | 8,7 | 5,6 |

## Raikou

Tipos: **Electric** · HP 165 · Atk 100 · Def 95 · SpA 140 · SpD 115 · Vel 140

| Rival | Básica: Colmillo Rayo<br>Electric · Fís · Pot 54 · CD 0,6 s | Habilidad 1: Voltiocambio<br>Electric · Esp · Pot 60 · CD 5 s | Habilidad 2: Alarido<br>Dark · Esp · Pot 72 · CD 7 s | Definitiva: Tormenta Eléctrica<br>Electric · Esp · Pot 44/s · CD 10 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 45 | 7,6 | 6,7 | 6,1 |
| Charmander | 55 | 9,8 | 8 | 7,4 |
| Squirtle | 43,3 | 9,2 | 7 | 6,7 |
| Pikachu | 51,7 | 9 | 7,9 | 6,8 |
| Gengar | 48,3 | 7,6 | 6,6 | 6,2 |
| Voltorb | 38,3 | 7,8 | 6,9 | 6,1 |
| Eevee | 55 | 8,6 | 7 | 6,7 |
| Donphan | 21,7 | 7,8 | 7,4 | 6,1 |
| Lucario | 41,7 | 8 | 6,3 | 6,7 |
| Greninja | 43,3 | 7,8 | 5,9 | 6,2 |
| Mewtwo | 36,7 | 6,6 | 5,6 | 5 |
| Mew | 35 | 6,4 | 5,4 | 5 |
| Onix | 16,7 | 7,8 | 7,4 | 6,1 |
| Scyther | 40 | 7,4 | 6 | 5,6 |
| Gyarados | 45 | 6,6 | 5 | 5,1 |
| Tyranitar | 30 | 6 | 4,7 | 5 |
| Articuno | 31,7 | 5,2 | 4,1 | 3,8 |
| Zapdos | 36,7 | 6,4 | 5,4 | 4,4 |
| Moltres | 40 | 7,2 | 5,7 | 5,6 |
| Entei | 36,7 | 7,2 | 6 | 5,6 |
| Suicune | 30 | 6,6 | 5,3 | 5 |
| Lugia | 25 | 4,6 | 3,6 | 3,2 |
| Ho-Oh | 40 | 4,8 | 3,6 | 3,2 |
| Celebi | 28,3 | 5,2 | 4,7 | 3,8 |
| Kyogre | 43,3 | 6,2 | 5 | 4,4 |
| Groudon | 18,3 | 5,6 | 5,4 | 3,8 |
| Rayquaza | 36,7 | 6,8 | 5,7 | 5 |
| Zangoose | 48,3 | 9,2 | 7,4 | 7,3 |
| Cubone | 26,7 | 7,8 | 7,6 | 6,1 |
| Dragonite | 30 | 5,8 | 5 | 4,4 |
| Sneasel | 48,3 | 7,2 | 5,6 | 5,6 |
| Garchomp | 38,3 | 7,4 | 7,4 | 5,5 |
| Absol | 48,3 | 9,2 | 7 | 7,3 |
| Alakazam | 45 | 6,4 | 5,4 | 5 |
| Milotic | 50 | 9,6 | 7,4 | 7,3 |
| Gardevoir | 43,3 | 5,4 | 4,3 | 4,4 |
| Flygon | 38,3 | 7,4 | 7,4 | 5,5 |
| Arceus | 30 | 5,6 | 4,7 | 4,4 |
| Mimikyu | 48,3 | 9,2 | 7,3 | 7,3 |
| Tinkaton | 41,7 | 5,8 | 4,6 | 4,4 |
| Scizor | 31,7 | 7,2 | 6 | 5,6 |
| Darkrai | 35 | 6,4 | 5 | 5 |
| Aggron | 48,3 | 9,2 | 7,4 | 7,3 |
| Ampharos | 33,3 | 5,6 | 5 | 4,4 |
| Haxorus | 45 | 8,6 | 7,4 | 6,7 |
| Skarmory | 50 | 9,6 | 7,4 | 7,3 |
| Steelix | 40 | 7,8 | 7,4 | 6,1 |
| Giratina | 45 | 8,6 | 7,7 | 6,7 |
| Weavile | 45 | 7 | 5,4 | 5,6 |
| Blaziken | 40 | 7,2 | 5,6 | 5,6 |
| Braixen | 48,3 | 9,2 | 7,4 | 7,3 |
| **Mediana de DPS** | 40 | 7,2 | 6 | 5,6 |

## Entei

Tipos: **Fire** · HP 175 · Atk 135 · Def 110 · SpA 105 · SpD 100 · Vel 115

| Rival | Básica: Colmillo Ígneo<br>Fire · Fís · Pot 56 · CD 0,65 s | Habilidad 1: Envite Volcánico<br>Fire · Fís · Pot 63 · CD 6 s | Habilidad 2: Aliento Ígneo<br>Fire · Esp · Pot 56 · CD 6,5 s | Definitiva: Erupción Volcánica<br>Fire · Fís · Pot 110 · CD 15 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 64,6 | 8 | 4,5 | 5,5 |
| Charmander | 66,2 | 8 | 4,9 | 5,6 |
| Squirtle | 52,3 | 6,2 | 4,3 | 4,4 |
| Pikachu | 70,8 | 8,5 | 5,2 | 5,9 |
| Gengar | 61,5 | 7,7 | 4,2 | 5,3 |
| Voltorb | 55,4 | 6,5 | 4,5 | 4,7 |
| Eevee | 72,3 | 8,7 | 4,6 | 6,1 |
| Donphan | 36,9 | 4,3 | 4,9 | 3,1 |
| Lucario | 53,8 | 6,5 | 4,5 | 4,7 |
| Greninja | 52,3 | 6,2 | 3,7 | 4,4 |
| Mewtwo | 46,2 | 5,7 | 3,7 | 3,9 |
| Mew | 43,1 | 5,3 | 3,5 | 3,7 |
| Onix | 24,6 | 3 | 4,6 | 2,1 |
| Scyther | 49,2 | 6 | 4 | 4,3 |
| Gyarados | 49,2 | 6 | 3,1 | 4,2 |
| Tyranitar | 35,4 | 4,3 | 3,1 | 3,1 |
| Articuno | 43,1 | 5,3 | 2,6 | 3,7 |
| Zapdos | 47,7 | 5,8 | 3,7 | 4,1 |
| Moltres | 44,6 | 5,5 | 3,5 | 3,8 |
| Raikou | 53,8 | 6,3 | 3,5 | 4,5 |
| Suicune | 36,9 | 4,5 | 3,2 | 3,2 |
| Lugia | 35,4 | 4,2 | 2,2 | 2,9 |
| Ho-Oh | 44,6 | 5,5 | 2,2 | 3,8 |
| Celebi | 40 | 4,8 | 2,9 | 3,5 |
| Kyogre | 49,2 | 6 | 3,1 | 4,2 |
| Groudon | 32,3 | 4 | 3,7 | 2,6 |
| Rayquaza | 44,6 | 5,5 | 3,5 | 3,8 |
| Zangoose | 61,5 | 7,7 | 4,9 | 5,3 |
| Cubone | 40 | 4,8 | 5,1 | 3,4 |
| Dragonite | 36,9 | 4,5 | 3,1 | 3,2 |
| Sneasel | 64,6 | 8 | 4 | 5,5 |
| Garchomp | 58,5 | 7,2 | 4,6 | 5 |
| Absol | 61,5 | 7,7 | 4,9 | 5,3 |
| Alakazam | 58,5 | 7,2 | 3,5 | 4,9 |
| Milotic | 58,5 | 7,2 | 4,6 | 5 |
| Gardevoir | 55,4 | 6,7 | 2,9 | 4,7 |
| Flygon | 58,5 | 7,2 | 4,6 | 5 |
| Arceus | 38,5 | 4,7 | 2,9 | 3,3 |
| Mimikyu | 61,5 | 7,7 | 4,9 | 5,3 |
| Tinkaton | 53,8 | 6,5 | 3,4 | 4,6 |
| Scizor | 44,6 | 5,7 | 4,2 | 3,9 |
| Darkrai | 43,1 | 5,3 | 3,5 | 3,7 |
| Aggron | 60 | 7,5 | 4,8 | 5,2 |
| Ampharos | 46,2 | 5,7 | 3,4 | 3,9 |
| Haxorus | 58,5 | 7,2 | 4,6 | 5 |
| Skarmory | 64,6 | 8 | 5,1 | 5,5 |
| Steelix | 64,6 | 8 | 5,1 | 5,5 |
| Giratina | 58,5 | 7,2 | 4,6 | 5 |
| Weavile | 60 | 7,7 | 4 | 5,2 |
| Blaziken | 47,7 | 5,8 | 3,5 | 4 |
| Braixen | 58,5 | 7,2 | 4,6 | 5 |
| **Mediana de DPS** | 52,3 | 6,2 | 4 | 4,4 |

## Suicune

Tipos: **Water** · HP 157 · Atk 95 · Def 127 · SpA 110 · SpD 115 · Vel 105

| Rival | Básica: Golpe Cuerpo<br>Normal · Fís · Pot 76 · CD 0,8 s | Habilidad 1: Chorro de Agua<br>Water · Esp · Pot 63 · CD 1,2 s | Habilidad 2: Rayo Hielo<br>Ice · Esp · Pot 82 · CD 7 s | Definitiva: Frío Polar<br>Ice · Esp · Pot 108 · CD 8 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 46,3 | 25,8 | 6,3 | 7,1 |
| Charmander | 52,5 | 35 | 6,7 | 7,8 |
| Squirtle | 41,3 | 28,3 | 6 | 7 |
| Pikachu | 52,5 | 32,5 | 7 | 8 |
| Gengar | 38,8 | 26,7 | 5,6 | 6,5 |
| Voltorb | 41,3 | 28,3 | 6,1 | 7 |
| Eevee | 53,8 | 29,2 | 6,3 | 7,3 |
| Donphan | 27,5 | 32,5 | 7 | 8 |
| Lucario | 37,5 | 27,5 | 5,6 | 6,5 |
| Greninja | 41,3 | 24,2 | 5,3 | 6 |
| Mewtwo | 33,8 | 22,5 | 5 | 5,6 |
| Mew | 32,5 | 21,7 | 4,7 | 5,4 |
| Onix | 18,8 | 34,2 | 7 | 8 |
| Scyther | 36,3 | 25 | 5,4 | 6,4 |
| Gyarados | 40 | 19,2 | 4,4 | 5 |
| Tyranitar | 27,5 | 21,7 | 4,6 | 5,1 |
| Articuno | 31,3 | 18,3 | 3,6 | 4,3 |
| Zapdos | 36,3 | 22,5 | 5,1 | 5,9 |
| Moltres | 35 | 25 | 5 | 5,8 |
| Raikou | 40 | 21,7 | 4,7 | 5,4 |
| Entei | 33,8 | 25,8 | 5 | 5,8 |
| Lugia | 26,3 | 14,2 | 3,3 | 3,8 |
| Ho-Oh | 36,3 | 15 | 3,3 | 3,6 |
| Celebi | 30 | 18,3 | 4,3 | 4,8 |
| Kyogre | 40 | 19,2 | 4,1 | 4,8 |
| Groudon | 23,8 | 23,3 | 5,1 | 5,9 |
| Rayquaza | 36,3 | 22,5 | 5,6 | 6,4 |
| Zangoose | 46,3 | 31,7 | 6,7 | 7,6 |
| Cubone | 30 | 32,5 | 7,1 | 8,3 |
| Dragonite | 30 | 19,2 | 5 | 5,6 |
| Sneasel | 46,3 | 25 | 5 | 5,8 |
| Garchomp | 46,3 | 30,8 | 7,3 | 8,4 |
| Absol | 46,3 | 31,7 | 6,7 | 7,6 |
| Alakazam | 43,8 | 21,7 | 4,7 | 5,4 |
| Milotic | 46,3 | 30 | 6,3 | 7,1 |
| Gardevoir | 42,5 | 19,2 | 4 | 4,6 |
| Flygon | 46,3 | 30,8 | 7,3 | 8,4 |
| Arceus | 30 | 20 | 4,1 | 4,8 |
| Mimikyu | 38,8 | 31,7 | 6,7 | 7,6 |
| Tinkaton | 36,3 | 20,8 | 4 | 4,6 |
| Scizor | 28,8 | 25 | 5 | 5,8 |
| Darkrai | 32,5 | 21,7 | 4,7 | 5,4 |
| Aggron | 41,3 | 32,5 | 6,3 | 7,1 |
| Ampharos | 33,8 | 20,8 | 4,6 | 5,1 |
| Haxorus | 46,3 | 30 | 7 | 8 |
| Skarmory | 43,8 | 31,7 | 6,6 | 7,5 |
| Steelix | 43,8 | 32,5 | 6,6 | 7,5 |
| Giratina | 38,8 | 30 | 7 | 8 |
| Weavile | 45 | 24,2 | 4,9 | 5,5 |
| Blaziken | 37,5 | 25,8 | 5 | 5,8 |
| Braixen | 46,3 | 32,5 | 6,3 | 7,1 |
| **Mediana de DPS** | 38,8 | 25 | 5,3 | 6 |

## Kyogre

Tipos: **Water** · HP 147 · Atk 118 · Def 96 · SpA 156 · SpD 121 · Vel 110

| Rival | Básica: Ráfaga Marina<br>Water · Esp · Pot 36 · CD 0,85 s | Habilidad 1: Remolino Marino<br>Water · Esp · Pot 22/s · CD 9 s | Habilidad 2: Aguas Curativas<br>Water · Esp · Pot 0 · CD 13 s | Definitiva: Pulso Primigenio<br>Water · Esp · Pot 90/s · CD 17 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 29,4 | 3,6 | Estado | 3,6 |
| Charmander | 40 | 5,2 | Estado | 4,8 |
| Squirtle | 31,8 | 3,6 | Estado | 3,9 |
| Pikachu | 37,6 | 4,7 | Estado | 4,5 |
| Gengar | 30,6 | 3,6 | Estado | 3,6 |
| Voltorb | 32,9 | 4,1 | Estado | 4 |
| Eevee | 34,1 | 4,1 | Estado | 4,1 |
| Donphan | 36,5 | 4,7 | Estado | 4,5 |
| Lucario | 31,8 | 4,1 | Estado | 3,9 |
| Greninja | 27,1 | 3 | Estado | 3,4 |
| Mewtwo | 27,1 | 3 | Estado | 3,2 |
| Mew | 25,9 | 3 | Estado | 3 |
| Onix | 38,8 | 4,8 | Estado | 4,7 |
| Scyther | 29,4 | 3,6 | Estado | 3,4 |
| Gyarados | 22,4 | 2,4 | Estado | 2,6 |
| Tyranitar | 25,9 | 3 | Estado | 3 |
| Articuno | 20 | 2,4 | Estado | 2,4 |
| Zapdos | 27,1 | 3 | Estado | 3,2 |
| Moltres | 29,4 | 3,6 | Estado | 3,4 |
| Raikou | 25,9 | 3 | Estado | 3 |
| Entei | 30,6 | 3,6 | Estado | 3,5 |
| Suicune | 23,5 | 2,4 | Estado | 2,8 |
| Lugia | 16,5 | 1,9 | Estado | 1,9 |
| Ho-Oh | 16,5 | 1,9 | Estado | 2 |
| Celebi | 20 | 1,9 | Estado | 2,5 |
| Groudon | 28,2 | 3 | Estado | 3,3 |
| Rayquaza | 25,9 | 3 | Estado | 3,1 |
| Zangoose | 35,3 | 4,7 | Estado | 4,4 |
| Cubone | 37,6 | 4,7 | Estado | 4,5 |
| Dragonite | 22,4 | 2,4 | Estado | 2,6 |
| Sneasel | 29,4 | 3,6 | Estado | 3,4 |
| Garchomp | 34,1 | 4,1 | Estado | 4,2 |
| Absol | 35,3 | 4,7 | Estado | 4,4 |
| Alakazam | 25,9 | 3 | Estado | 3 |
| Milotic | 32,9 | 4,1 | Estado | 4,1 |
| Gardevoir | 21,2 | 2,4 | Estado | 2,6 |
| Flygon | 34,1 | 4,1 | Estado | 4,2 |
| Arceus | 22,4 | 2,4 | Estado | 2,7 |
| Mimikyu | 35,3 | 4,7 | Estado | 4,4 |
| Tinkaton | 22,4 | 3 | Estado | 2,8 |
| Scizor | 29,4 | 3,6 | Estado | 3,4 |
| Darkrai | 25,9 | 3 | Estado | 3 |
| Aggron | 36,5 | 4,7 | Estado | 4,5 |
| Ampharos | 24,7 | 3 | Estado | 2,9 |
| Haxorus | 32,9 | 4,1 | Estado | 4,1 |
| Skarmory | 35,3 | 4,7 | Estado | 4,4 |
| Steelix | 36,5 | 4,7 | Estado | 4,5 |
| Giratina | 32,9 | 4,1 | Estado | 4,1 |
| Weavile | 28,2 | 3,6 | Estado | 3,3 |
| Blaziken | 30,6 | 3,6 | Estado | 3,5 |
| Braixen | 36,5 | 4,7 | Estado | 4,5 |
| **Mediana de DPS** | 29,4 | 3,6 | — | 3,4 |

## Rayquaza

Tipos: **Dragon / Flying** · HP 173 · Atk 165 · Def 105 · SpA 165 · SpD 105 · Vel 115

| Rival | Básica: Garra Dragón<br>Dragon · Fís · Pot 50 · CD 0,7 s | Habilidad 1: Vuelo Dragón<br>Flying · Fís · Pot 70 · CD 6 s | Habilidad 2: Furia Dragón<br>Dragon · Esp · Pot 72 · CD 9 s | Definitiva: Ascenso Draco<br>Flying · Fís · Pot 108 · CD 17 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 64,3 | 11 | 6,3 | 5,9 |
| Charmander | 71,4 | 11,5 | 7,7 | 6,2 |
| Squirtle | 54,3 | 9 | 6,8 | 4,9 |
| Pikachu | 71,4 | 10,8 | 7,4 | 5,9 |
| Gengar | 64,3 | 10,5 | 6 | 5,6 |
| Voltorb | 54,3 | 8,5 | 6,4 | 4,6 |
| Eevee | 72,9 | 11,8 | 6,7 | 6,5 |
| Donphan | 35,7 | 6 | 7,1 | 3,2 |
| Lucario | 50 | 8,3 | 6 | 4,6 |
| Greninja | 54,3 | 9 | 5,9 | 4,9 |
| Mewtwo | 47,1 | 7,7 | 5,2 | 4,1 |
| Mew | 44,3 | 7,3 | 5 | 3,9 |
| Onix | 25,7 | 4 | 7,1 | 2,2 |
| Scyther | 48,6 | 8,3 | 5,7 | 4,5 |
| Gyarados | 52,9 | 8,5 | 4,8 | 4,6 |
| Tyranitar | 38,6 | 6 | 4,8 | 3,3 |
| Articuno | 42,9 | 7 | 4 | 3,8 |
| Zapdos | 48,6 | 7,5 | 5,2 | 4,1 |
| Moltres | 48,6 | 7,8 | 5,4 | 4,2 |
| Raikou | 54,3 | 8,2 | 5 | 4,5 |
| Entei | 47,1 | 7,7 | 5,7 | 4,1 |
| Suicune | 40 | 6,5 | 5 | 3,5 |
| Lugia | 35,7 | 5,5 | 3,3 | 3 |
| Ho-Oh | 48,6 | 8 | 3,4 | 4,3 |
| Celebi | 38,6 | 6,5 | 4,2 | 3,6 |
| Kyogre | 52,9 | 8,5 | 4,8 | 4,6 |
| Groudon | 32,9 | 5,2 | 5,2 | 2,9 |
| Zangoose | 64,3 | 10,5 | 7,1 | 5,6 |
| Cubone | 41,4 | 6,5 | 7,3 | 3,6 |
| Dragonite | 42,9 | 6,5 | 5 | 3,6 |
| Sneasel | 64,3 | 10,5 | 5,7 | 5,6 |
| Garchomp | 67,1 | 10,5 | 7,4 | 5,6 |
| Absol | 64,3 | 10,5 | 7,1 | 5,6 |
| Alakazam | 60 | 9,7 | 5 | 5,3 |
| Milotic | 64,3 | 10,5 | 7,1 | 5,6 |
| Gardevoir | 47,1 | 9,2 | 3,6 | 5,1 |
| Flygon | 67,1 | 10,5 | 7,4 | 5,6 |
| Arceus | 38,6 | 6,3 | 4,3 | 3,5 |
| Mimikyu | 54,3 | 10,5 | 6 | 5,6 |
| Tinkaton | 41,4 | 8 | 3,6 | 4,4 |
| Scizor | 40 | 6,8 | 5,3 | 3,7 |
| Darkrai | 44,3 | 7,3 | 5 | 3,9 |
| Aggron | 60 | 9,3 | 6,7 | 5,1 |
| Ampharos | 47,1 | 7,2 | 4,8 | 3,9 |
| Haxorus | 67,1 | 10,5 | 7,4 | 5,6 |
| Skarmory | 60 | 9,8 | 6,7 | 5,4 |
| Steelix | 60 | 9,8 | 6,7 | 5,4 |
| Giratina | 67,1 | 10,5 | 7,4 | 5,6 |
| Weavile | 60 | 9,7 | 5,4 | 5,3 |
| Blaziken | 51,4 | 8,7 | 5,7 | 4,7 |
| Braixen | 64,3 | 10,5 | 7,1 | 5,6 |
| **Mediana de DPS** | 52,9 | 8,5 | 5,7 | 4,6 |

## Arceus

Tipos: **Normal** · HP 195 · Atk 140 · Def 130 · SpA 140 · SpD 130 · Vel 120

| Rival | Básica: Golpe Divino<br>Normal · Fís · Pot 47 · CD 0,7 s | Habilidad 1: Tierra Viva<br>Ground · Esp · Pot 66 · CD 7 s | Habilidad 2: Barrera Divina<br>Normal · Estado · Pot — · CD 12 s | Definitiva: Sentencia<br>Normal · Esp · Pot 112 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 51,4 | 6 | Estado | 8,3 |
| Charmander | 55,7 | 7,6 | Estado | 10,1 |
| Squirtle | 44,3 | 6,6 | Estado | 8,9 |
| Pikachu | 55,7 | 7,4 | Estado | 9,9 |
| Gengar | 42,9 | 6 | Estado | 6,7 |
| Voltorb | 44,3 | 6,6 | Estado | 8,6 |
| Eevee | 57,1 | 6,4 | Estado | 8,8 |
| Donphan | 30 | 6,9 | Estado | 9,4 |
| Lucario | 40 | 6,4 | Estado | 7,9 |
| Greninja | 44,3 | 5,7 | Estado | 7,8 |
| Mewtwo | 37,1 | 5 | Estado | 6,8 |
| Mew | 35,7 | 4,9 | Estado | 6,4 |
| Onix | 18,6 | 7,1 | Estado | 8,9 |
| Scyther | 38,6 | 4,3 | Estado | 7,4 |
| Gyarados | 42,9 | 3,9 | Estado | 6,2 |
| Tyranitar | 30 | 4,7 | Estado | 5,9 |
| Articuno | 35,7 | 3,1 | Estado | 5,2 |
| Zapdos | 38,6 | 4,4 | Estado | 6,8 |
| Moltres | 38,6 | 4,7 | Estado | 7,1 |
| Raikou | 42,9 | 5 | Estado | 6,4 |
| Entei | 37,1 | 5,6 | Estado | 7,4 |
| Suicune | 32,9 | 4,9 | Estado | 6,4 |
| Lugia | 27,1 | 2,7 | Estado | 4,2 |
| Ho-Oh | 38,6 | 3 | Estado | 4,4 |
| Celebi | 32,9 | 3,9 | Estado | 5,7 |
| Kyogre | 42,9 | 4,6 | Estado | 6,2 |
| Groudon | 25,7 | 5 | Estado | 6,8 |
| Rayquaza | 38,6 | 4,4 | Estado | 7,1 |
| Zangoose | 51,4 | 6,9 | Estado | 9,4 |
| Cubone | 34,3 | 7 | Estado | 9,7 |
| Dragonite | 34,3 | 3,9 | Estado | 6,2 |
| Sneasel | 51,4 | 5,4 | Estado | 7,4 |
| Garchomp | 51,4 | 6,9 | Estado | 9,4 |
| Absol | 51,4 | 6,9 | Estado | 9,4 |
| Alakazam | 47,1 | 4,9 | Estado | 6,4 |
| Milotic | 51,4 | 6,9 | Estado | 9,4 |
| Gardevoir | 45,7 | 4,1 | Estado | 5,7 |
| Flygon | 51,4 | 6,9 | Estado | 9,4 |
| Mimikyu | 42,9 | 6,9 | Estado | 8 |
| Tinkaton | 38,6 | 4,6 | Estado | 5,7 |
| Scizor | 32,9 | 5,3 | Estado | 7 |
| Darkrai | 35,7 | 4,9 | Estado | 6,4 |
| Aggron | 45,7 | 7,4 | Estado | 8,4 |
| Ampharos | 37,1 | 4,7 | Estado | 6,2 |
| Haxorus | 51,4 | 6,9 | Estado | 9,4 |
| Skarmory | 48,6 | 6 | Estado | 8,9 |
| Steelix | 48,6 | 7,1 | Estado | 8,9 |
| Giratina | 42,9 | 6,9 | Estado | 8 |
| Weavile | 48,6 | 5,3 | Estado | 7,1 |
| Blaziken | 40 | 5,6 | Estado | 7,4 |
| Braixen | 51,4 | 7,1 | Estado | 9,4 |
| **Mediana de DPS** | 42,9 | 5,6 | — | 7,4 |

## Darkrai

Tipos: **Dark** · HP 155 · Atk 90 · Def 115 · SpA 155 · SpD 115 · Vel 145

| Rival | Básica: Pulso Umbrío<br>Dark · Esp · Pot 48 · CD 0,62 s | Habilidad 1: Foso Oscuro<br>Dark · Esp · Pot 0 · CD 7 s | Habilidad 2: Come Sueños<br>Dark · Esp · Pot 70 · CD 6 s | Definitiva: Pesadilla Eterna<br>Dark · Esp · Pot 115 · CD 9 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 58,1 | Estado | 8,7 | 9,6 |
| Charmander | 71 | Estado | 10,7 | 11,3 |
| Squirtle | 61,3 | Estado | 9,2 | 10,1 |
| Pikachu | 69,4 | Estado | 10,2 | 11,2 |
| Gengar | 56,5 | Estado | 8,7 | 9,3 |
| Voltorb | 59,7 | Estado | 8,8 | 9,8 |
| Eevee | 61,3 | Estado | 9,2 | 10 |
| Donphan | 62,9 | Estado | 9,7 | 10,7 |
| Lucario | 54,8 | Estado | 8,2 | 9 |
| Greninja | 51,6 | Estado | 7,7 | 8,3 |
| Mewtwo | 48,4 | Estado | 7,5 | 8,1 |
| Mew | 46,8 | Estado | 7 | 7,8 |
| Onix | 62,9 | Estado | 9,7 | 10,7 |
| Scyther | 51,6 | Estado | 7,8 | 8,6 |
| Gyarados | 43,5 | Estado | 6,3 | 7,1 |
| Tyranitar | 40,3 | Estado | 6 | 6,7 |
| Articuno | 37,1 | Estado | 5,3 | 5,9 |
| Zapdos | 46,8 | Estado | 7,2 | 7,8 |
| Moltres | 50 | Estado | 7,5 | 8,1 |
| Raikou | 45,2 | Estado | 6,7 | 7,4 |
| Entei | 51,6 | Estado | 7,8 | 8,6 |
| Suicune | 45,2 | Estado | 6,7 | 7,4 |
| Lugia | 29 | Estado | 4,7 | 5,2 |
| Ho-Oh | 30,6 | Estado | 4,7 | 5,2 |
| Celebi | 41,9 | Estado | 6,2 | 6,7 |
| Kyogre | 43,5 | Estado | 6,3 | 7,1 |
| Groudon | 46,8 | Estado | 7,2 | 7,8 |
| Rayquaza | 50 | Estado | 7,5 | 8,1 |
| Zangoose | 62,9 | Estado | 9,7 | 10,7 |
| Cubone | 64,5 | Estado | 10 | 10,9 |
| Dragonite | 43,5 | Estado | 6,3 | 7,1 |
| Sneasel | 48,4 | Estado | 7,3 | 8,1 |
| Garchomp | 62,9 | Estado | 9,7 | 10,7 |
| Absol | 59,7 | Estado | 9,2 | 10,1 |
| Alakazam | 46,8 | Estado | 7 | 7,8 |
| Milotic | 62,9 | Estado | 9,7 | 10,7 |
| Gardevoir | 38,7 | Estado | 5,7 | 6,2 |
| Flygon | 62,9 | Estado | 9,7 | 10,7 |
| Arceus | 40,3 | Estado | 6 | 6,6 |
| Mimikyu | 61,3 | Estado | 9,5 | 10,6 |
| Tinkaton | 38,7 | Estado | 6 | 6,3 |
| Scizor | 51,6 | Estado | 7,8 | 8,6 |
| Aggron | 62,9 | Estado | 9,7 | 10,7 |
| Ampharos | 43,5 | Estado | 6,3 | 7,1 |
| Haxorus | 62,9 | Estado | 9,7 | 10,7 |
| Skarmory | 62,9 | Estado | 9,7 | 10,7 |
| Steelix | 62,9 | Estado | 9,7 | 10,7 |
| Giratina | 64,5 | Estado | 10 | 11,1 |
| Weavile | 46,8 | Estado | 7 | 7,7 |
| Blaziken | 48,4 | Estado | 7,3 | 8,1 |
| Braixen | 62,9 | Estado | 9,7 | 10,7 |
| **Mediana de DPS** | 51,6 | — | 7,8 | 8,6 |

## Tinkaton

Tipos: **Fairy / Steel** · HP 160 · Atk 115 · Def 97 · SpA 70 · SpD 125 · Vel 114

| Rival | Básica: Martillazo<br>Steel · Fís · Pot 55 · CD 0,7 s | Habilidad 1: Carantoña<br>Fairy · Fís · Pot 60 · CD 5,5 s | Habilidad 2: Cadena Martillo<br>Steel · Fís · Pot 60 · CD 9 s | Definitiva: Martillo Gigatón<br>Steel · Fís · Pot 165 · CD 10 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 48,6 | 6,4 | 4,1 | 10,2 |
| Charmander | 51,4 | 7,1 | 4,3 | 10,7 |
| Squirtle | 40 | 6 | 3,4 | 8,4 |
| Pikachu | 51,4 | 7,6 | 4,3 | 10,7 |
| Gengar | 48,6 | 6,4 | 4,1 | 10,2 |
| Voltorb | 40 | 6 | 3,4 | 8,4 |
| Eevee | 54,3 | 7,8 | 4,8 | 11,6 |
| Donphan | 27,1 | 4 | 2,4 | 5,8 |
| Lucario | 37,1 | 5,5 | 3,2 | 8 |
| Greninja | 40 | 6,2 | 3,4 | 8,4 |
| Mewtwo | 35,7 | 4,9 | 3 | 7,4 |
| Mew | 35,7 | 4,7 | 2,9 | 7,1 |
| Onix | 20 | 2,7 | 1,7 | 4,4 |
| Scyther | 37,1 | 5,3 | 3,2 | 7,8 |
| Gyarados | 37,1 | 5,6 | 3,2 | 8 |
| Tyranitar | 32,9 | 4,5 | 2,8 | 6,7 |
| Articuno | 35,7 | 4,5 | 2,9 | 7,1 |
| Zapdos | 34,3 | 5,1 | 2,9 | 7,3 |
| Moltres | 34,3 | 4,7 | 2,9 | 7,3 |
| Raikou | 38,6 | 5,6 | 3,2 | 8,1 |
| Entei | 32,9 | 4,5 | 2,8 | 7 |
| Suicune | 28,6 | 4,4 | 2,4 | 6 |
| Lugia | 25,7 | 3,8 | 2,3 | 5,4 |
| Ho-Oh | 34,3 | 4,7 | 2,9 | 7,3 |
| Celebi | 31,4 | 4,4 | 2,7 | 6,4 |
| Kyogre | 37,1 | 5,6 | 3,2 | 8 |
| Groudon | 24,3 | 3,3 | 2 | 5,1 |
| Rayquaza | 37,1 | 5,3 | 3,1 | 7,7 |
| Zangoose | 48,6 | 6,7 | 4,1 | 10,2 |
| Cubone | 32,9 | 4,5 | 2,8 | 6,5 |
| Dragonite | 32,9 | 4,7 | 2,8 | 6,5 |
| Sneasel | 50 | 6,9 | 4,2 | 10,7 |
| Garchomp | 48,6 | 6,9 | 4,1 | 10,2 |
| Absol | 48,6 | 6,9 | 4,1 | 10,2 |
| Alakazam | 45,7 | 6,4 | 3,9 | 9,5 |
| Milotic | 45,7 | 6,7 | 3,9 | 9,6 |
| Gardevoir | 44,3 | 6 | 3,8 | 9,4 |
| Flygon | 48,6 | 6,9 | 4,1 | 10,2 |
| Arceus | 31,4 | 4,4 | 2,7 | 6,4 |
| Mimikyu | 50 | 6,7 | 4,2 | 10,7 |
| Scizor | 31,4 | 4,2 | 2,6 | 6,4 |
| Darkrai | 35,7 | 4,9 | 2,9 | 7,1 |
| Aggron | 47,1 | 6,4 | 4 | 10,1 |
| Ampharos | 32,9 | 4,9 | 2,8 | 7 |
| Haxorus | 48,6 | 6,9 | 4,1 | 10,2 |
| Skarmory | 45,7 | 6,4 | 3,9 | 9,6 |
| Steelix | 45,7 | 6,4 | 3,9 | 9,6 |
| Giratina | 48,6 | 6,9 | 4,1 | 10,2 |
| Weavile | 47,1 | 6,5 | 4 | 10 |
| Blaziken | 35,7 | 5,3 | 3,1 | 7,6 |
| Braixen | 45,7 | 6,4 | 3,9 | 9,6 |
| **Mediana de DPS** | 37,1 | 5,6 | 3,2 | 8 |

## Gardevoir

Tipos: **Psychic / Fairy** · HP 155 · Atk 60 · Def 90 · SpA 145 · SpD 135 · Vel 108

| Rival | Básica: Voz Cautivadora<br>Fairy · Esp · Pot 44 · CD 0,75 s | Habilidad 1: Beso Drenaje<br>Fairy · Esp · Pot 62 · CD 6 s | Habilidad 2: Paz Mental<br>Psychic · Estado · Pot — · CD 12 s | Definitiva: Fuerza Lunar<br>Fairy · Esp · Pot 120 · CD 16 s |
| --- | ---: | ---: | ---: | ---: |
| Bulbasaur | 38,7 | 6,7 | Estado | 4,9 |
| Charmander | 46,7 | 8,2 | Estado | 5,9 |
| Squirtle | 44 | 7,8 | Estado | 5,6 |
| Pikachu | 48 | 8,5 | Estado | 6,1 |
| Gengar | 36 | 6,3 | Estado | 4,6 |
| Voltorb | 41,3 | 7,3 | Estado | 5,4 |
| Eevee | 44 | 7,7 | Estado | 5,6 |
| Donphan | 46,7 | 8,2 | Estado | 5,8 |
| Lucario | 40 | 7 | Estado | 5,2 |
| Greninja | 40 | 7 | Estado | 5 |
| Mewtwo | 33,3 | 5,8 | Estado | 4,3 |
| Mew | 33,3 | 5,7 | Estado | 4,1 |
| Onix | 46,7 | 8,2 | Estado | 5,8 |
| Scyther | 37,3 | 6,3 | Estado | 4,7 |
| Gyarados | 32 | 5,3 | Estado | 3,9 |
| Tyranitar | 33,3 | 5,5 | Estado | 4,1 |
| Articuno | 25,3 | 4,5 | Estado | 3,2 |
| Zapdos | 33,3 | 5,8 | Estado | 4,3 |
| Moltres | 32 | 5,8 | Estado | 4,2 |
| Raikou | 33,3 | 5,7 | Estado | 4,1 |
| Entei | 34,7 | 6 | Estado | 4,4 |
| Suicune | 33,3 | 5,7 | Estado | 4,1 |
| Lugia | 21,3 | 3,8 | Estado | 2,8 |
| Ho-Oh | 21,3 | 3,7 | Estado | 2,7 |
| Celebi | 29,3 | 4,8 | Estado | 3,6 |
| Kyogre | 32 | 5,3 | Estado | 3,9 |
| Groudon | 33,3 | 5,8 | Estado | 4,3 |
| Rayquaza | 36 | 6,3 | Estado | 4,6 |
| Zangoose | 46,7 | 8,2 | Estado | 5,8 |
| Cubone | 46,7 | 8,3 | Estado | 6 |
| Dragonite | 33,3 | 5,5 | Estado | 4,1 |
| Sneasel | 38,7 | 6,5 | Estado | 4,9 |
| Garchomp | 48 | 8,5 | Estado | 6,1 |
| Absol | 48 | 8,5 | Estado | 6,1 |
| Alakazam | 33,3 | 5,7 | Estado | 4,1 |
| Milotic | 46,7 | 8,2 | Estado | 5,8 |
| Flygon | 48 | 8,5 | Estado | 6,1 |
| Arceus | 29,3 | 5 | Estado | 3,6 |
| Mimikyu | 46,7 | 8,2 | Estado | 5,8 |
| Tinkaton | 28 | 4,8 | Estado | 3,6 |
| Scizor | 34,7 | 6 | Estado | 4,4 |
| Darkrai | 34,7 | 5,8 | Estado | 4,3 |
| Aggron | 44 | 7,7 | Estado | 5,5 |
| Ampharos | 32 | 5,3 | Estado | 3,9 |
| Haxorus | 48 | 8,5 | Estado | 6,1 |
| Skarmory | 44 | 7,7 | Estado | 5,5 |
| Steelix | 44 | 7,7 | Estado | 5,5 |
| Giratina | 48 | 8,5 | Estado | 6,1 |
| Weavile | 36 | 6,3 | Estado | 4,6 |
| Blaziken | 36 | 6,2 | Estado | 4,6 |
| Braixen | 44 | 7,7 | Estado | 5,5 |
| **Mediana de DPS** | 36 | 6,3 | — | 4,6 |

## DPS por habilidad contra un objetivo neutro

Objetivo sin tipos y con 100 en todas las estadísticas: sirve para comparar la potencia bruta de cada habilidad sin que el matchup de tipos distorsione el resultado. STAB incluido.

| Pokémon | Básica | Habilidad 1 | Habilidad 2 | Definitiva | DPS sostenido |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pikachu | Chispazo 84 | Ataque Rápido 5,8 | Impactrueno 41,5 | Rayo 8,3 | 139,5 |
| Alakazam | Psicorrayo 61,3 | Hipnosis — | Onda Vasta 10,3 | Premonición 5,9 | 77,5 |
| Voltorb | Chispa 55,8 | Rollout 6,9 | Onda Trueno — | Explosión 8,2 | 70,8 |
| Cubone | Hueso Palo 69,4 | Huesomerang 5,6 | Golpe Cabeza 7,6 | Terremoto 5,3 | 87,9 |
| Gengar | Lengüetazo 21,4 | Bola Sombra 5,7 | Bomba Lodo 3 | Come Sueños 4,2 | 34,3 |
| Bulbasaur | Látigo Cepa 96 | Drenadoras — | Hoja Afilada 15 | Lluevehojas 7,8 | 118,8 |
| Charmander | Ascuas 104 | Giro Fuego 5,3 | Lanzallamas 7,8 | Anillo Ígneo 4,8 | 121,9 |
| Squirtle | Pistola Agua 88 | Refugio — | Rayo Burbuja 14,5 | Hidrobomba 6,3 | 108,8 |
| Lucario | Garra Metal 68 | Velocidad Extrema 6 | Esfera Aura 10,9 | Combate Cercano 7,8 | 92,8 |
| Greninja | Shuriken de Agua 35,4 | Tajo Umbrío 22,9 | Sombra Vil 3,6 | Pulso Umbrío 4,6 | 66,4 |
| Articuno | Golpe Ala 43,6 | Rayo Hielo 4,8 | Viento Gélido 2,8 | Ventisca 2,9 | 54 |
| Zapdos | Pico Taladro 45 | Onda Trueno 3 | Descarga 5,5 | Trueno 9,3 | 62,8 |
| Moltres | Ataque Aéreo 47,3 | Tajo Aéreo 10,3 | Onda Ígnea 3,8 | Ataque Celeste 3,4 | 64,7 |
| Dragonite | Garra Dragón 45,7 | Vuelo Dragón 7,8 | Pulso Dragón 4,1 | Enfado 8,3 | 66 |
| Ampharos | Impactrueno 29,4 | Onda Trueno — | Pantalla de Luz — | Electrocañón 8,4 | 37,9 |
| Scizor | Puño Bala 55 | Ida y Vuelta 6 | Respiro — | Tijera X 6 | 67 |
| Sneasel | Garra Umbría 60,9 | Canto Helado 7,9 | Golpe Bajo 6,8 | Tajo Gélido 5,4 | 80,9 |
| Weavile | Garra Umbría 64,6 | Puño Hielo 9,6 | Golpe Bajo 5,7 | Cuchillada Nocturna 7,1 | 86,9 |
| Mewtwo | Telequinesis 48,3 | Barrera Psíquica — | Psíquico 8 | Psicoataque 8,8 | 65,1 |
| Mew | Golpe Psíquico 80 | Agilidad — | Premonición 4,2 | Recuperación — | 84,2 |
| Scyther | Golpe Furia 80 | Corte Aéreo 5,7 | Danza Espada — | Tijera X 6 | 91,7 |
| Donphan | Cornada 47,1 | Giro Rápido 4,2 | Rodada 9,5 | Giga Impacto 10,5 | 71,2 |
| Tyranitar | Triturar 38,8 | Avalancha 7,4 | Terremoto 3 | Roca Afilada 4,9 | 54,1 |
| Onix | Atadura 38,6 | Lanzarrocas 10,3 | Excavar 5,6 | Fisura 5,3 | 59,8 |
| Groudon | Cuchillada 50 | Terremoto 2,4 | Avalancha 7,4 | Filo del Abismo 4,2 | 64 |
| Celebi | Hoja Mágica 42,9 | Rayo Solar 8,7 | Deseo — | Futuro Siniestro 5,6 | 57,2 |
| Blaziken | Patada Ígnea 52,3 | Nitrocarga 6,4 | Gancho Cielo 7,8 | Envite Ígneo 5,4 | 71,9 |
| Lugia | Onda Mental 28,8 | Marea 2,9 | Ciclón 10,2 | Aerochorro 3,2 | 45 |
| Ho-Oh | Golpe Ala 60 | Pájaro Osado 9,8 | Recuperación — | Fuego Sagrado 13,7 | 83,5 |
| Gyarados | Acua Cola 50 | Cascada 8 | Triturar 8,5 | Dragoaliento 5,6 | 72,1 |
| Raikou | Colmillo Rayo 40 | Voltiocambio 7,2 | Alarido 6 | Tormenta Eléctrica 5,6 | 58,8 |
| Entei | Colmillo Ígneo 50,8 | Envite Volcánico 6,2 | Aliento Ígneo 3,8 | Erupción Volcánica 4,3 | 65 |
| Suicune | Golpe Cuerpo 37,5 | Chorro de Agua 25 | Rayo Hielo 5,3 | Frío Polar 6,1 | 73,9 |
| Kyogre | Ráfaga Marina 29,4 | Remolino Marino 3,6 | Aguas Curativas — | Pulso Primigenio 3,4 | 36,4 |
| Rayquaza | Garra Dragón 51,4 | Vuelo Dragón 8,3 | Furia Dragón 5,7 | Ascenso Draco 4,5 | 70 |
| Arceus | Golpe Divino 40 | Tierra Viva 5,4 | Barrera Divina — | Sentencia 7,4 | 52,9 |
| Darkrai | Pulso Umbrío 51,6 | Foso Oscuro — | Come Sueños 7,8 | Pesadilla Eterna 8,6 | 68 |
| Tinkaton | Martillazo 38,6 | Carantoña 5,5 | Cadena Martillo 3,3 | Martillo Gigatón 8,1 | 55,5 |
| Gardevoir | Voz Cautivadora 37,3 | Beso Drenaje 6,3 | Paz Mental — | Fuerza Lunar 4,7 | 48,4 |

**DPS sostenido** es la suma del DPS de las cuatro habilidades contra el objetivo neutro. Supone que se pueden encadenar sin solaparse; el bloqueo global de casteo hace que el valor real sea algo menor.

Atacantes con moveset asignado: **39** de 52 especies del roster.
