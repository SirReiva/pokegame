# Balance 4v4 — paquete v11

> Aplicado el 2026-12-10 sobre `1403049` más los cambios de este paquete. La
> medición canónica se hizo con el runner paralelo
> `node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4`
> (**1.280 partidas**: 320 emparejamientos × 2 orientaciones × 2 semillas), bots
> `expert`, mapa `arena`, modo `tdm` e instinto `proteccion`. El informe completo
> está en [`balance-equipos.md`](balance-equipos.md).
>
> El runner con Piscina reparte los mismos emparejamientos y semillas que el
> secuencial. La primera mitad de la validación (640 partidas) reproduce
> exactamente el ensayo previo: Δ 0 en las 38 especies.

## Resultado

| Métrica | Base 1.280 | v11 1.280 |
| --- | ---: | ---: |
| Spread del rating | 365 | **228** |
| sd del rating | 85,7 | **68,9** |
| En 1450-1550 | 12/38 | **17/38** |
| En 1450-1575 | 19/38 | 18/38 |
| En 1400-1600 | 30/38 | **33/38** |
| Duración media | 104,4 s | 106,7 s |
| KOs por partida | 24,8 | 25,2 |

La distribución queda mucho más compacta: el spread baja un 37 % y la sd un
20 %. El conteo de 1450-1575 pierde una especie porque la banda es discreta y
varias especies se desplazan de 1570 a 1580 al mismo tiempo que otras suben
desde 1400; la señal que manda —sd, spread y 1400-1600— mejora en las tres.

Las cuatro especies nuevas entran sin outliers extremos: Scizor 1492,
Blaziken 1462, Darkrai 1579 y Weavile 1432. De las cuatro, Darkrai es la única
por encima de +1,5σ y Weavile la única por debajo de -1,3σ.

## Cambios de la v11

Sin tocar inmunidades, fórmulas globales ni cooldowns base del roster. Se
aplicaron sobre la base:

### Rayquaza (1642 → 1582)

- `Furia Dragón` 80 → 72 de potencia.
- `Ascenso Draco` 120 → 108 de potencia y enfriamiento 16 → 17 s.

### Raikou (1617 → 1515)

- `Colmillo Rayo` 60 → 54 de potencia.
- `Tormenta Eléctrica` 50 → 44 de potencia por tick (≈106 en total) y
  enfriamiento 9 → 10 s.

### Kyogre (1602 → 1543)

- `Pulso Primigenio` 106 → 96 de potencia y enfriamiento 16 → 17 s.
- `Remolino Marino` 27 → 24 de daño por segundo (60 en total) y enfriamiento
  8 → 9 s.

### Cubone (1277 → 1417)

- PV 62 → 70, Ataque 68 → 76 y Velocidad 4,9 → 5,6.
- `Hueso Palo` 84 → 92; `Huesomerang` 48 → 58; `Golpe Cabeza` 85 → 95;
  `Terremoto` 120 → 128.

### Voltorb (1336 → 1391)

- PV 62 → 72 y Defensa 62 → 68.
- `Chispa` 102 → 112; `Rollout` 115 → 124; `Explosión` 13 → 11 s.

### Alakazam (1372 → 1417)

- PV 65 → 74, Defensa 55 → 62 y Velocidad 7,5 → 7,7.
- `Psicorrayo` 50 → 56; `Onda Vasta` 98 → 105.

### Bulbasaur (1364 → 1376)

- PV 58 → 66 y Velocidad 5,3 → 5,6.
- `Hoja Afilada` 125 → 135; `Lluevehojas` 190 → 202.

### Pikachu (1378 → 1395)

- PV 50 → 58 y Velocidad 7,2 → 7,5.
- `Impactrueno` 86 → 94; `Rayo` 150 → 160.

Los cambios de PV/Defensa/Velocidad son stats base de `pokedex.ts`; la tabla de
`balance-equipos.md` muestra los PV de combate resultantes.

## Intento v11b (rechazado)

Se probó una segunda pasada de 640 partidas con:

- Buffs más agresivos a Bulbasaur (PV 74, velocidad 5,8, Látigo Cepa 60,
  Hoja Afilada 140), Voltorb (PV 80, Chispa 120), Pikachu (PV 66, Impactrueno
  100, Rayo 168) y Alakazam (PV 80, Psicorrayo 60).
- Nerfeos suaves a Ho-Oh (`Fuego Sagrado` 46), Moltres (`Ataque Aéreo` 52,
  `Tajo Aéreo` 61) y Darkrai (`Pulso Umbrío` 45, `Pesadilla Eterna` 108).

Resultado: sd 78,7, spread 314 y 16/38 en 1450-1550, peor que el primer ensayo
(sd 70,0, spread 305, 18/38). También movió a especies no tocadas: Ampharos
-100, Scyther -17, Mewtwo +92 y Gengar +77. Se descartó. La lección es la misma
de la v10: con 640-1.280 partidas, una segunda pasada que persigue el ranking
mueve el problema de sitio en vez de comprimirlo.

## Pendiente

- **Arriba**: Groudon 1604, Ho-Oh 1604, Arceus 1599, Suicune 1599 y Moltres
  1596. Todos quedan a +2σ o más, pero el intento v11b demostró que nerfearlos
  junto con más buffs empeora la distribución global. El siguiente paso debería
  ser una tanda independiente que mida solo esos cinco.
- **Abajo**: Bulbasaur 1376, Voltorb 1391, Pikachu 1395, Lucario 1402 y Sneasel
  1406. Cubone y Alakazam subieron +140 y +45 respectivamente; Bulbasaur y
  Pikachu se quedaron cortos pese a los buffs de PV/velocidad.
- **Nuevas especies**: Scizor (1492), Blaziken (1462), Weavile (1432) y Darkrai
  (1579) ya están en la zona media; no se tocaron más para no mezclar su efecto
  con el resto del paquete.
- Para distinguir una banda de ±50 hacen falta ~1.280 partidas; con 640 el error
  es ±70-80 y un roster perfectamente equilibrado ya dejaría varias especies
  fuera de 1450-1550 solo por ruido.
- Ejes sin medir: instintos `impulso` y `regeneracion`, modo KOTH, otros mapas y
  recogibles/colliders de vegetación en el arnés.

## Cómo repetir

```bash
# Validación completa (misma metodología de este paquete)
node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4

# Informe canónico secuencial
pnpm balance:teams

# Ensayo rápido de un parche sin editar el código
node --import tsx scripts/balance-teams-parallel.ts \
  --pairs 160 --seeds 2 --workers 4 \
  --patch .cache/v11-trial-patch.json \
  --out .cache/balance-trial.md --json .cache/balance-trial.json
```

Los datos crudos de la validación quedan en `.cache/balance-v11-final.json`.
