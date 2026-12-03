/**
 * Pasivas de los instintos comunes.
 *
 * Una pasiva no ocupa tecla: declara un efecto continuo (`tick`) o un efecto
 * que se dispara cuando ocurre un hecho (`on`). El contrato es deliberadamente
 * declarativo y vive en `core` para que la simulación, los bots y el HUD lean
 * la misma definición sin suscripciones ni orden implícito.
 *
 * Los efectos se interpretan en `sim/passives.ts`. Aquí no hay código de
 * partida: solo datos y tipos.
 */

import type { MatchPlayerState } from '../match/playerState';
import type { CommonAbilityId, PassiveId } from './common';

/** Hechos que pueden disparar una pasiva. */
export type PassiveTriggerKind = 'kill';

/** Hecho ya consumado que se pasa a las pasivas. */
export interface PassiveTrigger {
  kind: 'kill';
  killer: MatchPlayerState;
  victim: MatchPlayerState;
}

/** Efecto que se evalúa en cada paso de simulación. */
export type PassiveTickEffect = {
  type: 'regeneration';
  /** Segundos oculto antes de empezar a curar. */
  delaySeconds: number;
  /** PV por segundo mientras siga oculto. */
  hpPerSecond: number;
};

/** Efecto que se aplica al ocurrir un hecho concreto. */
export type PassiveTriggerEffect = {
  type: 'resetCooldowns';
};

export interface PassiveDef {
  id: PassiveId;
  name: string;
  /** Nombre corto para el HUD. */
  short: string;
  description: string;
  /** Efecto continuo, si la pasiva lo tiene. */
  tick?: PassiveTickEffect;
  /** Efectos por hecho; solo se evalúan los disparadores declarados. */
  on?: Partial<Record<PassiveTriggerKind, PassiveTriggerEffect>>;
}

/** Segundos oculto que exige Regeneración antes de empezar a curar. */
export const REGENERATION_DELAY_SECONDS = 2;

/** PV por segundo que recupera Regeneración mientras siga oculto. */
export const REGENERATION_HP_PER_SECOND = 5;

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  regeneracion: {
    id: 'regeneracion',
    name: 'Regeneración',
    short: 'Regeneración',
    description:
      'Tras 2 s oculto, recupera 5 PV/s mientras siga oculto. Se corta al perder HP, ser visto, atacar o usar una habilidad.',
    tick: {
      type: 'regeneration',
      delaySeconds: REGENERATION_DELAY_SECONDS,
      hpPerSecond: REGENERATION_HP_PER_SECOND
    }
  },
  frenesi: {
    id: 'frenesi',
    name: 'Frenesí',
    short: 'Frenesí',
    description:
      'Al derribar a un rival, reinicia todos tus enfriamientos.',
    on: {
      kill: { type: 'resetCooldowns' }
    }
  }
};

/** Definición de una pasiva, o `null` si el id es de un instinto activo. */
export function passiveDefOf(id: CommonAbilityId): PassiveDef | null {
  return (PASSIVES as Record<string, PassiveDef>)[id] ?? null;
}

/** `true` si el instinto común no ocupa tecla. */
export function isPassiveCommonAbility(id: CommonAbilityId): boolean {
  return passiveDefOf(id) !== null;
}

/** Id de pasiva si el instinto común lo es; `null` para los activos. */
export function passiveIdOf(id: CommonAbilityId): PassiveId | null {
  return passiveDefOf(id)?.id ?? null;
}
