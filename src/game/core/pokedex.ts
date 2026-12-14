/**
 * Stats base y cálculo de estadísticas para el combate.
 *
 * Se usan los valores reales de la especie y la fórmula oficial a nivel 50 con
 * IV 31 y EV 0, naturaleza neutra. Así el daño se comporta como en los juegos:
 * un Pokémon lento y frágil cae antes que un tanque, y los cambios de tipo
 * importan de verdad.
 *
 * Igual que `roster.ts` y `vision.ts`, vive fuera del manifiesto para no
 * mezclar el balance con el catálogo de especies.
 */

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface CombatStats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

/** Nivel de combate de toda la demo. */
export const COMBAT_LEVEL = 50;
/** IV perfecto y EV 0: el estándar de un Pokémon recién criado. */
const IV = 31;
const EV = 0;

export const POKEDEX_STATS: Record<string, BaseStats> = {
  '0001': { hp: 66, attack: 53, defense: 60, spAttack: 78, spDefense: 70, speed: 45 }, // Bulbasaur
  '0004': { hp: 52, attack: 56, defense: 52, spAttack: 67, spDefense: 54, speed: 65 }, // Charmander
  '0007': { hp: 51, attack: 52, defense: 72, spAttack: 56, spDefense: 64, speed: 43 }, // Squirtle
  '0025': { hp: 62, attack: 61, defense: 52, spAttack: 58, spDefense: 56, speed: 90 }, // Pikachu
  // Alakazam: más PV/Defensa que la especie oficial, para que su kit de
  // cristal no dependa solo de matar antes.
  '0065': { hp: 78, attack: 50, defense: 66, spAttack: 125, spDefense: 95, speed: 110 }, // Alakazam
  '0094': { hp: 56, attack: 65, defense: 60, spAttack: 122, spDefense: 75, speed: 110 }, // Gengar
  '0100': { hp: 76, attack: 36, defense: 72, spAttack: 65, spDefense: 68, speed: 100 }, // Voltorb
  // Cubone: tanque físico de early game. Mantiene la Defensa como stat
  // identitaria y sube Ataque/HP para no quedar cojo frente a evolucionados.
  '0104': { hp: 74, attack: 80, defense: 105, spAttack: 35, spDefense: 58, speed: 35 }, // Cubone
  '0133': { hp: 55, attack: 55, defense: 50, spAttack: 45, spDefense: 65, speed: 55 }, // Eevee
  // Sneasel: sube de las stats oficiales (55/95/55/35/75/115) a la banda de
  // Scyther para que su rol de asesino frágil no quede cojo frente a evolucionados.
  '0215': { hp: 70, attack: 105, defense: 60, spAttack: 40, spDefense: 80, speed: 125 }, // Sneasel
  // Weavile: +5 PV/Ataque/Velocidad sobre la especie oficial (total 525) para
  // que su rol de asesino más rápido del roster no dependa solo de matar antes.
  '0461': { hp: 75, attack: 125, defense: 65, spAttack: 45, spDefense: 85, speed: 130 }, // Weavile
  '0448': { hp: 82, attack: 121, defense: 76, spAttack: 127, spDefense: 70, speed: 90 }, // Lucario
  '0658': { hp: 78, attack: 95, defense: 72, spAttack: 103, spDefense: 76, speed: 122 }, // Greninja
  // Tinkaton: mismo total que la especie oficial (506), pero 20 puntos de
  // Ataque Especial pasan a Ataque porque todo su kit es físico.
  '0959': { hp: 85, attack: 95, defense: 77, spAttack: 50, spDefense: 105, speed: 94 }, // Tinkaton
  // Ampharos: parte del total oficial (510) y mueve 5 Atq / 5 At. Esp. / 5 Vel
  // a Defensa y Defensa Especial para asentar su rol de ancla de apoyo.
  '0181': { hp: 90, attack: 70, defense: 90, spAttack: 110, spDefense: 100, speed: 50 }, // Ampharos
  '0150': { hp: 106, attack: 110, defense: 90, spAttack: 154, spDefense: 90, speed: 130 }, // Mewtwo
  '0151': { hp: 94, attack: 100, defense: 95, spAttack: 100, spDefense: 95, speed: 100 }, // Mew
  '0232': { hp: 90, attack: 120, defense: 120, spAttack: 60, spDefense: 60, speed: 50 }, // Donphan
  '0095': { hp: 60, attack: 55, defense: 175, spAttack: 34, spDefense: 60, speed: 70 }, // Onix
  '0123': { hp: 75, attack: 110, defense: 84, spAttack: 55, spDefense: 80, speed: 105 }, // Scyther
  // Scizor: sin cambios sobre la especie oficial (total 500). La Velocidad baja
  // se compensa con más Ataque y Defensa; la movilidad real vive en roster.ts.
  '0212': { hp: 70, attack: 130, defense: 100, spAttack: 55, spDefense: 80, speed: 65 }, // Scizor
  '0130': { hp: 90, attack: 125, defense: 76, spAttack: 60, spDefense: 100, speed: 81 }, // Gyarados
  '0248': { hp: 100, attack: 134, defense: 110, spAttack: 95, spDefense: 100, speed: 61 }, // Tyranitar
  '0144': { hp: 90, attack: 85, defense: 100, spAttack: 95, spDefense: 125, speed: 85 }, // Articuno
  '0145': { hp: 90, attack: 90, defense: 85, spAttack: 125, spDefense: 90, speed: 100 }, // Zapdos
  '0146': { hp: 90, attack: 100, defense: 86, spAttack: 117, spDefense: 85, speed: 90 }, // Moltres
  // Dragonite: mismo total que la especie oficial (600), pero 10 puntos de
  // Ataque Especial, 7 de Velocidad y 2 de Ataque pasan a PV y Defensa para
  // asentar su rol de bruiser duradero que entra con Vuelo Dragón y aguanta
  // el intercambio.
  '0149': { hp: 100, attack: 132, defense: 105, spAttack: 90, spDefense: 100, speed: 73 }, // Dragonite
  // Raikou: especialista puro. Mueve 5 de Ataque a Ataque Especial y 5 de
  // Defensa Especial a Velocidad sobre la especie oficial (total 580), para que
  // su kit de presión a distancia no dependa del básico físico.
  '0243': { hp: 90, attack: 80, defense: 75, spAttack: 120, spDefense: 95, speed: 120 }, // Raikou
  // Entei: bruiser físico de corto alcance. Sobre la especie oficial mueve
  // 5 puntos de Ataque Especial y 5 de Velocidad a Defensa y Defensa Especial,
  // y recorta 15 PV (total 565) para que su aguante no lo deje por encima de
  // los tanques del roster sin depender del SpA.
  '0244': { hp: 100, attack: 115, defense: 90, spAttack: 85, spDefense: 80, speed: 95 }, // Entei
  '0245': { hp: 82, attack: 75, defense: 107, spAttack: 90, spDefense: 95, speed: 85 }, // Suicune
  '0249': { hp: 106, attack: 90, defense: 130, spAttack: 90, spDefense: 154, speed: 110 }, // Lugia
  '0250': { hp: 94, attack: 130, defense: 85, spAttack: 110, spDefense: 145, speed: 90 }, // Ho-Oh
  '0251': { hp: 116, attack: 108, defense: 110, spAttack: 115, spDefense: 112, speed: 100 }, // Celebi
  // Blaziken: total oficial 530. Como todo su kit es físico, los 50 puntos
  // sobrantes de At. Especial pasan a PV, defensas y Velocidad.
  '0257': { hp: 90, attack: 120, defense: 80, spAttack: 60, spDefense: 80, speed: 100 }, // Blaziken
  // Gardevoir: mismo total oficial (518). Los 25 puntos que no usa de Ataque
  // pasan a PV, Defensa y Velocidad para sostener su rol de maga de medio alcance.
  '0282': { hp: 80, attack: 40, defense: 70, spAttack: 125, spDefense: 115, speed: 88 }, // Gardevoir
  '0382': { hp: 72, attack: 98, defense: 76, spAttack: 136, spDefense: 101, speed: 90 }, // Kyogre
  '0383': { hp: 100, attack: 150, defense: 140, spAttack: 100, spDefense: 90, speed: 90 }, // Groudon
  '0384': { hp: 98, attack: 145, defense: 85, spAttack: 145, spDefense: 85, speed: 95 }, // Rayquaza
  // Arceus: total 680 (frente a los 720 oficiales) para que su mezcla de
  // 120 PV/Atk/SpA y Recuperación no lo deje por encima de Mewtwo/Lugia.
  '0493': { hp: 120, attack: 120, defense: 110, spAttack: 120, spDefense: 110, speed: 100 }, // Arceus
  // Darkrai: total 600. Todo su kit es especial, así que 20 puntos de Ataque
  // pasan a PV y Defensa para que su control onírico no dependa de matar antes.
  '0491': { hp: 80, attack: 70, defense: 95, spAttack: 135, spDefense: 95, speed: 125 } // Darkrai
};

/** Valores neutros para una especie desconocida (no debería ocurrir). */
export const DEFAULT_BASE_STATS: BaseStats = {
  hp: 60,
  attack: 60,
  defense: 60,
  spAttack: 60,
  spDefense: 60,
  speed: 60
};

/** HP y stats finales a nivel 50 con IV 31 y EV 0. */
export function combatStatsFor(base: BaseStats): CombatStats {
  const stat = (value: number) =>
    Math.floor(((2 * value + IV + Math.floor(EV / 4)) * COMBAT_LEVEL) / 100) + 5;
  return {
    hp:
      Math.floor(((2 * base.hp + IV + Math.floor(EV / 4)) * COMBAT_LEVEL) / 100) +
      COMBAT_LEVEL +
      10,
    attack: stat(base.attack),
    defense: stat(base.defense),
    spAttack: stat(base.spAttack),
    spDefense: stat(base.spDefense),
    speed: stat(base.speed)
  };
}

export function baseStatsFor(pokemonId: string): BaseStats {
  return POKEDEX_STATS[pokemonId] ?? DEFAULT_BASE_STATS;
}
