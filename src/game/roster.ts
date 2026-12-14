/**
 * Velocidad base de movimiento (u/s) de cada Pokémon jugable, por id de
 * Pokédex. Cada compañero se mueve a un ritmo propio: los ligeros corren más y
 * los pesados avanzan más despacio. Los valores están separados a propósito
 * para que el cambio se note al elegir Pokémon, sin que ninguno se sienta roto.
 *
 * Vive fuera del manifiesto (`public/data/pokemon.json`) porque ese archivo
 * guarda el catálogo y los tiempos, mientras que esto es balance de juego.
 */

import { CONFIG } from './config';

/**
 * Columnas del tablero compartido de selección. Con las 52 especies actuales
 * (38 jugables y 14 sin moveset) deja 5 filas y permite navegar con el stick en
 * dos dimensiones.
 */
export const ROSTER_COLUMNS = 11;

export const POKEMON_SPEEDS: Record<string, number> = {
  '0001': 5.6, // Bulbasaur: pesado y de paso corto, entre los más lentos
  '0004': 6.2, // Charmander: el starter más ágil, con paso ligero
  '0007': 5.6, // Squirtle: algo más lento que Charmander, pero constante
  '0025': 7.5, // Pikachu: muy rápido por sus sentidos eléctricos
  '0065': 7.7, // Alakazam: levita con impulsos psíquicos, rápido pero frágil
  '0094': 7.4, // Gengar: flota y se desliza, rápido y escurridizo
  '0100': 8.2, // Voltorb: rueda y detona, el más rápido del roster
  '0104': 5.6, // Cubone: corto de piernas y con un hueso pesado, avanza lento
  '0133': 6.1, // Eevee: ágil y equilibrado
  '0448': 6.8, // Lucario: zancada larga, casi tan rápido como Pikachu
  '0658': 7.4, // Greninja: un ninja acuático, el más rápido hasta ahora
  '0150': 7.8, // Mewtwo: levita y se impulsa con poder psíquico, el más rápido
  '0151': 6.9, // Mew: pequeño y flotante, casi tan rápido como Greninja
  '0232': 4.8, // Donphan: blindado y pesado; rueda, pero no corre
  '0095': 5.6, // Onix: una serpiente de piedra enorme, avanza pesada
  '0123': 7.2, // Scyther: guadañas al viento, casi tan rápido como Greninja
  '0212': 5.8, // Scizor: acero pesado; avanza con paso corto y constante
  '0130': 6.0, // Gyarados: serpiente marina enorme; se desliza con impulso
  '0248': 4.5, // Tyranitar: mole de roca y piel dura, avanza con paso implacable
  '0144': 6.8, // Articuno: planea con calma gélida, sin prisa pero sin pausa
  '0145': 7.6, // Zapdos: alas de tormenta, el ave legendaria más veloz
  '0146': 6.9, // Moltres: vuelo ardiente y constante
  '0149': 5.8, // Dragonite: planeador pesado; acelera en Vuelo Dragón, no al andar
  '0215': 7.8, // Sneasel: zarpador veloz, casi tan rápido como Voltorb
  '0461': 8.0, // Weavile: el asesino más rápido; zancada felina sobre el hielo
  '0243': 7.7, // Raikou: corre como un rayo, el más veloz de las bestias
  '0244': 7.2, // Entei: zancada poderosa de león volcánico
  '0245': 6.6, // Suicune: se desliza ligero, con la elegancia del agua
  '0249': 7.5, // Lugia: guardián de los mares, se impulsa con poder psíquico
  '0250': 6.7, // Ho-Oh: envergadura inmensa, arranque pausado
  '0251': 7.4, // Celebi: viaja en el tiempo con un vuelo juguetón
  '0257': 6.9, // Blaziken: zancada explosiva de kickboxer, rápido sin ser un asesino
  '0382': 5.5, // Kyogre: coloso marino, flota con impulso lento y constante
  '0383': 5.6, // Groudon: coloso de tierra, avanza con peso sísmico
  '0384': 7.3, // Rayquaza: serpiente del cielo, se desliza veloz por el aire
  '0493': 7.0, // Arceus: flota con paso divino; rápido, pero no el más veloz
  '0491': 7.6, // Darkrai: flota entre sombras, rápido y escurridizo
  '0959': 6.5, // Tinkaton: arrastra un martillo enorme, paso corto y constante
  '0181': 5.0, // Ampharos: faro pesado; avanza sin prisa, pero alcanza con la luz
  '0282': 6.4 // Gardevoir: paso grácil y flotante; sin dash que la salve de una mala entrada
};

/** Velocidad de respaldo si aparece un Pokémon sin entrada en la tabla. */
export const DEFAULT_SPEED = 5.4;

export function speedForPokemon(id: string): number {
  return POKEMON_SPEEDS[id] ?? DEFAULT_SPEED;
}

/**
 * Radio de impacto (hurtbox) de cada especie, en unidades de mundo.
 *
 * No se deriva del tamaño del modelo: las cajas incluyen colas, alas y huecos
 * de animación que exagerarían el cuerpo real. La tabla está curada a mano y
 * usa el 0.42 de `CONFIG.player.radius` como referencia.
 *
 * Un radio grande es una desventaja en un juego de skillshots, así que los
 * valores altos se reservan para especies con HP/defensas que lo compensan.
 * `CONFIG.player.perPokemonHitbox` permite volver al radio único.
 */
export const POKEMON_HIT_RADIUS: Record<string, number> = {
  '0001': 0.37, // Bulbasaur: cuadrúpedo ancho y bajo
  '0004': 0.35, // Charmander: bípedo estrecho; la llama no cuenta
  '0007': 0.36, // Squirtle: pequeño, pero el caparazón da volumen
  '0025': 0.36, // Pikachu: cuerpo pequeño; orejas y cola no cuentan
  '0065': 0.38, // Alakazam: alto y estrecho; las cucharas no cuentan
  '0094': 0.44, // Gengar: cuerpo redondo y ancho
  '0100': 0.34, // Voltorb: una esfera pequeña
  '0104': 0.36, // Cubone: cuerpo pequeño; el hueso no cuenta
  '0133': 0.36, // Eevee: cuadrúpedo pequeño
  '0448': 0.38, // Lucario: bípedo esbelto
  '0658': 0.40, // Greninja: esbelto y muy rápido
  '0150': 0.44, // Mewtwo: alto pero estrecho; la cola no cuenta
  '0151': 0.36, // Mew: flota y su cuerpo real es pequeño
  '0232': 0.54, // Donphan: cuerpo redondo y blindado, muy ancho
  '0095': 0.52, // Onix: enorme; el arte incluye cola y anillos
  '0123': 0.42, // Scyther: alas finas, manda el cuerpo
  '0212': 0.44, // Scizor: cuerpo blindado y ancho; las pinzas no cuentan
  '0130': 0.62, // Gyarados: cuerpo largo y ancho; la cola no cuenta
  '0248': 0.56, // Tyranitar: mole compacta y pesada
  '0144': 0.60, // Articuno: cuerpo grande; las puntas de las alas no cuentan
  '0145': 0.56, // Zapdos: envergadura más estrecha que Articuno
  '0146': 0.60, // Moltres: alas amplias y cuerpo central grande
  '0149': 0.58, // Dragonite: cuerpo ancho y cola gruesa; las alas no cuentan
  '0215': 0.36, // Sneasel: cuerpo esbelto; garras y orejas no cuentan
  '0461': 0.38, // Weavile: esbelto y alto; la cresta y las garras no cuentan
  '0243': 0.56, // Raikou: bestia alargada
  '0244': 0.54, // Entei: cuadrúpedo ancho y voluminoso
  '0245': 0.58, // Suicune: cuadrúpedo grande pero esbelto
  '0249': 0.62, // Lugia: planeador enorme
  '0250': 0.64, // Ho-Oh: alas y cola largas; círculo sobre el torso
  '0251': 0.34, // Celebi: pequeño y flotante
  '0257': 0.40, // Blaziken: bípedo esbelto; melena y muñequeras no cuentan
  '0382': 0.62, // Kyogre: cuerpo enorme, aunque la aleta caudal no cuenta
  '0383': 0.60, // Groudon: coloso bajo y ancho
  '0384': 0.64, // Rayquaza: serpiente alada; el círculo cubre el torso
  '0493': 0.60, // Arceus: cuerpo grande y ancho; la rueda abdominal no cuenta
  '0491': 0.44, // Darkrai: cuerpo alto y estrecho; el pelo y las piernas no cuentan
  '0959': 0.38, // Tinkaton: cuerpo pequeño; el martillo no cuenta
  '0181': 0.46, // Ampharos: torso alto y ancho; la cola y las antenas no cuentan
  '0282': 0.40 // Gardevoir: cuerpo esbelto; el vuelo del vestido no cuenta
};

/** Radio de respaldo si una especie no tiene entrada en la tabla. */
export const DEFAULT_HIT_RADIUS = CONFIG.player.radius;

/**
 * Mayor hurtbox posible. Las telegrafías compartidas y la comprobación de golpe
 * de melee, haz y área usan este mismo radio: así todo el interior del aviso es
 * golpeable y el borde dibujado coincide con el límite real.
 */
export const MAX_HIT_RADIUS = Math.max(
  DEFAULT_HIT_RADIUS,
  ...Object.values(POKEMON_HIT_RADIUS)
);

/** Hurtbox de la especie, o el radio global si el ajuste está desactivado. */
export function hitRadiusForPokemon(id: string): number {
  if (!CONFIG.player.perPokemonHitbox) return CONFIG.player.radius;
  return POKEMON_HIT_RADIUS[id] ?? DEFAULT_HIT_RADIUS;
}

/** Radio que cubre a cualquier especie; lo comparten telegrafía y golpe. */
export function maxHitRadius(): number {
  return CONFIG.player.perPokemonHitbox ? MAX_HIT_RADIUS : CONFIG.player.radius;
}
