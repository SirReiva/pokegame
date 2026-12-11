import { createContext } from 'react';
import type { CommonAbilityId } from '../game/abilities';
import type { InputDeviceInfo, MenuAction } from '../game/input';
import type { MapIndexEntry } from '../game/map';
import type { GameModeId, ModeSettingValue, ModeSettings } from '../game/modes';
import type {
  BotBrain,
  BotDifficulty,
  LobbyPlayer,
  MatchPlayerConfig,
  PokemonSkin
} from '../game/multiplayer';
import type { Team } from '../game/terrain';
import type { PokemonManifest } from '../game/types';

export type BootStatus = 'loading' | 'ready' | 'error';

export interface SessionValue {
  bootStatus: BootStatus;
  bootError: string | null;
  retryBoot: () => void;
  manifest: PokemonManifest | null;
  maps: MapIndexEntry[];
  mapId: string;
  /** Equipos activos del mapa seleccionado (2-4). */
  teams: Team[];
  /** Aviso al intentar cambiar a un mapa que no admite los jugadores actuales. */
  mapNotice: string | null;
  setMapId: (id: string) => void;
  /** Modo de juego elegido en el lobby. */
  modeId: GameModeId;
  setModeId: (id: GameModeId) => void;
  /** Ajustes específicos del modo, validados contra su definición. */
  modeSettings: ModeSettings;
  setModeSetting: (id: string, value: ModeSettingValue) => void;
  /** Tiempo máximo de partida en segundos. */
  timeLimitSeconds: number;
  setTimeLimitSeconds: (value: number) => void;
  /** Si está desactivado, todas las partidas se juegan en despejado. */
  atmosphereEnabled: boolean;
  setAtmosphereEnabled: (enabled: boolean) => void;
  players: LobbyPlayer[];
  matchConfigs: MatchPlayerConfig[] | null;
  joinDevice: (device: InputDeviceInfo) => void;
  addBot: (team: Team) => void;
  fillBots: () => void;
  botDifficulty: BotDifficulty;
  setBotDifficulty: (difficulty: BotDifficulty) => void;
  /** Cerebro de los bots de la partida. */
  botBrain: BotBrain;
  setBotBrain: (brain: BotBrain) => void;
  setPlayerName: (slot: number, name: string) => void;
  setPlayerTeam: (slot: number, team: Team) => void;
  toggleTeamReady: (slot: number) => void;
  leavePlayer: (slot: number) => void;
  continueToRoster: () => boolean;
  moveCursor: (slot: number, action: MenuAction, columns?: number) => void;
  selectPokemon: (slot: number, pokemonId: string) => void;
  /** ¿La especie bajo el cursor se puede elegir ahora mismo? */
  isCursorSelectable: (slot: number) => boolean;
  selectCommonAbility: (slot: number, abilityId: CommonAbilityId) => void;
  cycleCommonAbility: (slot: number, delta: number) => void;
  /** Cambia la skin normal/shiny del cuerpo 3D. */
  selectSkin: (slot: number, skin: PokemonSkin) => void;
  cycleSkin: (slot: number, delta: number) => void;
  setRosterReady: (slot: number, ready: boolean) => void;
  toggleRosterReady: (slot: number) => void;
  resetRosterReady: () => void;
  resetPlayers: () => void;
  syncDevices: (devices: InputDeviceInfo[]) => void;
}

export const SessionContext = createContext<SessionValue | null>(null);
