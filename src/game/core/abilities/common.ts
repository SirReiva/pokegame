/** Instintos comunes disponibles para todos los Pokémon. */

/** Pasivas: no ocupan tecla y se resuelven desde la simulación. */
export type PassiveId = 'regeneracion' | 'frenesi';

export type CommonAbilityId = 'proteccion' | 'impulso' | PassiveId;
