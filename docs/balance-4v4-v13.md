# Balance 4v4 — paquete v13

> Aplicado el 2026-12-12 sobre la v12 (código en `5db009b` + paquete v12). La
> medición canónica se hizo con el runner paralelo
> `node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4`
> (**1.280 partidas**: 320 emparejamientos × 2 orientaciones × 2 semillas), bots
> `expert`, mapa `arena`, modo `tdm` e instinto `proteccion`. El informe completo
> está en [`balance-equipos.md`](balance-equipos.md).

## Resultado

| Métrica | v12 1.280 | v13 1.280 |
| --- | ---: | ---: |
| Spread del rating | 215 | **188** |
| sd del rating | 57,2 | **52,3** |
| En 1450-1550 | 23/38 | **24/38** |
| En 1450-1575 | 28/38 | **29/38** |
| En 1400-1600 | 36/38 | **37/38** |
| Duración media | 107,2 s | 108,1 s |
| KOs por partida | 25,4 | 25,5 |

La tanda era independiente y solo tocó a los dos outliers que dejó la v12:
Articuno 1612 y Entei 1599. La sd baja un 8,6 % y el spread un 12,6 %. Ya no
queda ninguna especie por encima de 1600 y solo Bulbasaur (1396) se sale de
1400-1600. Duración y KOs se mantienen, así que la mejora es de reparto y no de
ritmo de partida.

## Cambios de la v13

### Articuno (1612 → 1548)

- `Golpe Ala` 55 → 51.
- `Rayo Hielo` 82 → 76 y enfriamiento 7 → 8 s.
- `Viento Gélido` 55 → 51 y enfriamiento 8 → 9 s.
- `Ventisca` 100 → 92 y enfriamiento 15 → 16 s.

También se corrigió la descripción de `Rayo Hielo`, que anunciaba 90 de
potencia cuando el valor real era 82.

### Entei (1599 → 1474)

- `Colmillo Ígneo` 60 → 56.
- `Envite Volcánico` 68 → 63 y enfriamiento 5,5 → 6 s.
- `Aliento Ígneo` 60 → 56.
- `Erupción Volcánica` 120 → 110 y enfriamiento 14 → 15 s.

El test del catálogo se actualizó a `Erupción Volcánica = 110`.

## Lectura

- **Articuno −64**: aterriza en 1548, dentro de la banda. Su daño por partida
  baja de 572 a 530 y su K/D de 1,18 a 0,96: el kit de control pierde potencia
  y uptime, no solo daño bruto.
- **Entei −125**: se pasó de frenada. El efecto se acumuló porque el nerfeo
  tocó a la vez potencia, quemadura y enfriamientos de las cuatro habilidades.
  Aun así queda en 1474, dentro de 1450-1550, así que no se corrige en esta
  tanda: hacerlo sin volver a medir sería perseguir ruido.
- **Efecto colateral**: al bajar a los dos de arriba subieron los que estaban
  justo detrás. Suicune +32 (1552 → 1584), Gyarados +34, Alakazam +35, Mew +29,
  Ampharos +26 y Raikou +23. El nuevo techo es Suicune 1584, a +3,7σ.
- La cola baja casi no se movió: Bulbasaur 1396, Lucario 1404, Charmander 1409,
  Scyther 1417 y Voltorb 1424. Varios ya recibieron buffs en la v12 y no
  respondieron, así que insistir con más números tiene poco recorrido.

## Pendiente

- **Arriba**: Suicune 1584, Groudon 1580, Greninja 1575, Moltres 1575, Arceus
  1565 y Raikou 1561. Ninguno pasa de +3,7σ; la siguiente tanda independiente,
  si se hace, debería medir **solo Suicune y Groudon**.
- **Abajo**: Bulbasaur 1396, Lucario 1404, Charmander 1409, Scyther 1417 y
  Voltorb 1424. El techo de mejora con stats/potencias parece agotado; el
  siguiente paso razonable es revisar kit o comportamiento de bot, no seguir
  subiendo números.
- **No tocar Entei otra vez sin medir**: está dentro de banda y cualquier ajuste
  fino con 1.280 partidas ya está dominado por el error de ±50.
- Ejes sin medir: instintos `impulso` y `regeneracion`, modo KOTH, otros mapas y
  recogibles/colliders de vegetación en el arnés.

## Cómo repetir

```bash
# Validación completa (misma metodología de este paquete)
node --import tsx scripts/balance-teams-parallel.ts --pairs 320 --seeds 2 --workers 4

# Informe canónico a partir del JSON
node .cache/make-balance-doc.mjs .cache/balance-v13-final.json

# Ensayo rápido de un parche sin editar el código
node --import tsx scripts/balance-teams-parallel.ts \
  --pairs 160 --seeds 2 --workers 4 \
  --patch .cache/v13-trial-patch.json \
  --out .cache/balance-trial.md --json .cache/balance-trial.json
```

La base de esta tanda es `.cache/balance-v12-final.json` y la validación queda
en `.cache/balance-v13-final.json`.
