import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import {
  COMMON_ABILITY_OPTIONS,
  DEFAULT_COMMON_ABILITY,
  hasAssignedAbilities,
  type CommonAbilityId
} from '../game/abilities';
import type { InputDeviceInfo, MenuAction } from '../game/input';
import { evolutionLine } from '../game/core/evolution';
import { loadMapIndex, type MapIndexEntry } from '../game/map';
import { hasPokemonModel, hasRareModel } from '../game/modelCatalog';
import {
  DEFAULT_TIME_LIMIT_SECONDS,
  GAME_MODE_IDS,
  defaultModeSettings,
  normalizeModeSettings,
  type GameModeId,
  type ModeSettingValue,
  type ModeSettings
} from '../game/modes';
import {
  BOT_DIFFICULTY_LABEL,
  PLAYER_NAME_MAX_LENGTH,
  countTeams,
  cursorPokemonIdOf,
  defaultPlayerName,
  maxPlayersFor,
  maxTeamSizeFor,
  nextFreeSlot,
  normalizePlayerName,
  teamPokemonIds,
  teamsForMap,
  type BotBrain,
  type BotDifficulty,
  type LobbyPlayer,
  type MatchPlayerConfig,
  type PokemonSkin
} from '../game/multiplayer';
import {
  loadPlayerPreference,
  savePlayerPreference
} from '../game/playerPreferences';
import type { Team } from '../game/terrain';
import type { PokemonManifest } from '../game/types';
import { SessionContext, type BootStatus, type SessionValue } from './sessionContext';

async function loadManifest(): Promise<PokemonManifest> {
  // El manifiesto se sirve desde `public/data`; la marca de tiempo evita que
  // el navegador reutilice una copia antigua tras un despliegue.
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/pokemon.json?v=${Date.now()}`
  );
  if (!response.ok) {
    throw new Error(`No se pudo cargar el manifiesto (HTTP ${response.status})`);
  }
  const manifest = (await response.json()) as PokemonManifest;
  // La partida se dibuja solo con modelos 3D. Las especies sin GLB se retiran
  // del manifiesto en el punto de entrada para que no aparezcan en el roster,
  // en los bots ni en el HUD como seleccionables.
  // El roster se ordena por número de Pokédex, no por el orden del catálogo:
  // así el tablero y el cursor de los mandos recorren la misma secuencia.
  // Las especies «pronto» se conservan aunque no tengan GLB: el tablero las
  // muestra deshabilitadas para anunciarlas. El resto sin modelo se retira.
  const pokemon = manifest.pokemon
    .filter((entry) => entry.comingSoon || hasPokemonModel(entry.id))
    .sort((a, b) => a.dex - b.dex);
  const hidden = manifest.pokemon.filter(
    (entry) => !entry.comingSoon && !hasPokemonModel(entry.id)
  );
  if (hidden.length > 0) {
    console.info(
      `[modelo] Sin GLB, fuera del roster: ${hidden
        .map((entry) => `${entry.id} ${entry.name}`)
        .join(', ')}`
    );
  }
  return { ...manifest, pokemon };
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'No se pudo preparar la sesión';
}

/** Pokémon que pueden usar los bots: los que tienen modelo y moveset real. */
function botPokemonPool(manifest: PokemonManifest) {
  const withKit = manifest.pokemon.filter(
    (entry) => hasPokemonModel(entry.id) && hasAssignedAbilities(entry.id)
  );
  return withKit.length > 0
    ? withKit
    : manifest.pokemon.filter((entry) => hasPokemonModel(entry.id));
}

/**
 * Primer Pokémon del manifiesto con habilidades definidas que no esté en
 * `excluded`. Si todos están ocupados, cae al primer Pokémon de la lista.
 */
function firstPlayablePokemonId(
  manifest: PokemonManifest | null,
  excluded?: ReadonlySet<string>
): string {
  if (!manifest) return '';
  const playable = manifest.pokemon.filter(
    (entry) => hasPokemonModel(entry.id) && hasAssignedAbilities(entry.id)
  );
  return (
    playable.find((entry) => !excluded?.has(entry.id))?.id ??
    manifest.pokemon.find(
      (entry) => hasPokemonModel(entry.id) && !excluded?.has(entry.id)
    )?.id ??
    ''
  );
}

/** Especies bloqueadas por los jugadores humanos de un equipo. */
function humanTeamPokemonIds(
  players: ReadonlyArray<LobbyPlayer>,
  team: Team,
  exceptSlot?: number
): Set<string> {
  return teamPokemonIds(
    players.filter((player) => !player.isBot),
    team,
    exceptSlot
  );
}

/**
 * Reparte especies únicas por equipo dando prioridad a los humanos: primero
 * se conservan o corrigen sus elecciones y después los bots rellenan las
 * especies que siga libres. Los bots no pierden su estado de listo.
 */
function ensureUniqueTeamPokemon(
  players: LobbyPlayer[],
  manifest: PokemonManifest | null
): LobbyPlayer[] {
  if (!manifest) return players;

  const used = new Map<Team, Set<string>>();
  let changed = false;

  const teamUsed = (team: Team): Set<string> => {
    let ids = used.get(team);
    if (!ids) {
      ids = new Set<string>();
      used.set(team, ids);
    }
    return ids;
  };

  const assign = (player: LobbyPlayer): LobbyPlayer => {
    const ids = teamUsed(player.team);
    if (player.pokemonId && !ids.has(player.pokemonId)) {
      for (const id of evolutionLine(player.pokemonId)) ids.add(id);
      return player;
    }

    const replacement = firstPlayablePokemonId(manifest, ids);
    if (!replacement) return player;
    for (const id of evolutionLine(replacement)) ids.add(id);
    changed = true;
    return {
      ...player,
      pokemonId: replacement,
      cursorPokemonId: replacement,
      skin:
        player.skin === 'rare' && !hasRareModel(replacement)
          ? 'normal'
          : player.skin,
      rosterReady: player.isBot ? player.rosterReady : false
    };
  };

  // Los humanos eligen primero; sus especies siempre tienen prioridad.
  const humansAssigned = players.map((player) =>
    player.isBot ? player : assign(player)
  );
  // Los bots rellenan después con lo que siga libre.
  const next = humansAssigned.map((player) =>
    player.isBot ? assign(player) : player
  );
  return changed ? next : players;
}

function makeBotPlayer(
  manifest: PokemonManifest,
  slot: number,
  team: Team,
  difficulty: BotDifficulty,
  taken: ReadonlySet<string>,
  brain: BotBrain = 'rules'
): LobbyPlayer {
  const pool = botPokemonPool(manifest);
  const free = pool.filter((entry) => !taken.has(entry.id));
  const candidates = free.length > 0 ? free : pool;
  const entry = candidates[Math.floor(Math.random() * candidates.length)];
  // Los bots reparten su instinto entre todas las opciones. Regeneración es
  // pasiva, pero la IA sabe buscar cobertura y esperar oculta para curarse.
  const commonAbilityId: CommonAbilityId =
    COMMON_ABILITY_OPTIONS[
      Math.floor(Math.random() * COMMON_ABILITY_OPTIONS.length)
    ].id;
  return {
    slot,
    name: `Bot ${slot}`,
    deviceId: `bot-${slot}`,
    deviceKind: 'gamepad',
    deviceFamily: null,
    deviceLabel: `Bot · ${BOT_DIFFICULTY_LABEL[difficulty]}`,
    team,
    teamReady: true,
    pokemonId: entry?.id ?? manifest.pokemon[0]?.id ?? '',
    cursorPokemonId: entry?.id ?? manifest.pokemon[0]?.id ?? '',
    commonAbilityId,
    skin: 'normal',
    rosterReady: true,
    isBot: true,
    botDifficulty: difficulty,
    botBrain: brain
  };
}

/**
 * Estado que sobrevive al cambio de ruta: manifiesto, mapas y jugadores.
 * El motor de PlayCanvas no vive aquí; solo se crea al montar `/play`.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [bootStatus, setBootStatus] = useState<BootStatus>('loading');
  const [bootError, setBootError] = useState<string | null>(null);
  const [bootAttempt, setBootAttempt] = useState(0);
  const [manifest, setManifest] = useState<PokemonManifest | null>(null);
  const [maps, setMaps] = useState<MapIndexEntry[]>([]);
  const [mapId, setMapIdState] = useState('');
  const [modeId, setModeIdState] = useState<GameModeId>('tdm');
  const [modeSettings, setModeSettingsState] = useState<ModeSettings>(() =>
    defaultModeSettings('tdm')
  );
  const [timeLimitSeconds, setTimeLimitState] = useState<number>(
    DEFAULT_TIME_LIMIT_SECONDS
  );
  const [atmosphereEnabled, setAtmosphereEnabledState] = useState(false);
  const [mapNotice, setMapNotice] = useState<string | null>(null);
  const [players, setPlayers] = useState<LobbyPlayer[]>([]);
  const [botDifficulty, setBotDifficultyState] = useState<BotDifficulty>('normal');
  const [botBrain, setBotBrainState] = useState<BotBrain>('rules');

  const manifestRef = useRef<PokemonManifest | null>(null);
  const mapsRef = useRef<MapIndexEntry[]>([]);
  const mapIdRef = useRef('');
  const playersRef = useRef<LobbyPlayer[]>([]);

  const teams = useMemo(
    () => teamsForMap(maps.find((entry) => entry.id === mapId)),
    [maps, mapId]
  );
  const maxTeamSize = maxTeamSizeFor(teams.length);
  const maxPlayers = maxPlayersFor(teams);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const mapList = await loadMapIndex();
        if (cancelled) return;

        const pokemonManifest = await loadManifest();
        if (cancelled) return;

        const active = mapList[0];

        mapsRef.current = mapList;
        manifestRef.current = pokemonManifest;
        mapIdRef.current = active.id;
        setMaps(mapList);
        setManifest(pokemonManifest);
        setMapIdState(active.id);
        setBootStatus('ready');
      } catch (cause) {
        if (cancelled) return;
        setBootError(errorMessage(cause));
        setBootStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bootAttempt]);

  const retryBoot = useCallback(() => {
    setBootStatus('loading');
    setBootError(null);
    setBootAttempt((attempt) => attempt + 1);
  }, []);

  const commitPlayers = useCallback((next: LobbyPlayer[]) => {
    playersRef.current = next;
    setPlayers(next);
  }, []);

  const setMapId = useCallback(
    (next: string) => {
      if (next === mapIdRef.current) return;
      const entry = mapsRef.current.find((candidate) => candidate.id === next);
      if (!entry) return;

      // El nuevo mapa puede cambiar el número de equipos y el tope por equipo.
      const activeTeams = teamsForMap(entry);
      const activeMaxTeamSize = maxTeamSizeFor(activeTeams.length);
      const capacity = activeTeams.length * activeMaxTeamSize;
      const current = playersRef.current;
      const humanCount = current.filter((player) => !player.isBot).length;
      if (humanCount > capacity) {
        setMapNotice(
          `${entry.name} admite ${capacity} jugadores (${activeMaxTeamSize} por equipo). ` +
            `Retira ${humanCount - capacity} jugador${humanCount - capacity === 1 ? '' : 'es'} humano${humanCount - capacity === 1 ? '' : 's'} para cambiar.`
        );
        return;
      }
      setMapNotice(null);
      mapIdRef.current = next;
      setMapIdState(next);

      // Se conservan primero los humanos (por plaza) y luego los bots hasta el
      // aforo. Después se reparte a quien haya quedado sin equipo o por encima
      // del tope.
      const kept = [...current]
        .sort(
          (a, b) => Number(a.isBot) - Number(b.isBot) || a.slot - b.slot
        )
        .slice(0, capacity)
        .sort((a, b) => a.slot - b.slot);
      const counts = countTeams(kept);
      let changed = kept.length !== current.length;
      const nextPlayers = kept.map((player) => {
        if (
          activeTeams.includes(player.team) &&
          counts[player.team] <= activeMaxTeamSize
        ) {
          return player;
        }
        const target = activeTeams.reduce(
          (best, team) => (counts[team] < counts[best] ? team : best),
          activeTeams[0]
        );
        if (counts[target] >= activeMaxTeamSize) return player;
        counts[player.team] -= 1;
        counts[target] += 1;
        changed = true;
        return { ...player, team: target, teamReady: player.isBot ? true : false };
      });
      // Al reasignar equipos pueden coincidir dos especies en el mismo bando:
      // se conserva la del primero y se recoloca a los demás.
      const uniquePlayers = ensureUniqueTeamPokemon(nextPlayers, manifestRef.current);
      if (changed || uniquePlayers !== nextPlayers) commitPlayers(uniquePlayers);
    },
    [commitPlayers]
  );

  const setModeId = useCallback((next: GameModeId) => {
    if (!GAME_MODE_IDS.includes(next)) return;
    setModeIdState(next);
    // Los ajustes son propios de cada modo: al cambiar se parte de sus valores
    // por defecto para no arrastrar opciones que ya no existen.
    setModeSettingsState(defaultModeSettings(next));
  }, []);

  const setModeSetting = useCallback(
    (id: string, value: ModeSettingValue) => {
      setModeSettingsState((current) =>
        normalizeModeSettings(modeId, { ...current, [id]: value })
      );
    },
    [modeId]
  );

  const setTimeLimitSeconds = useCallback((next: number) => {
    if (!Number.isFinite(next) || next < 0) return;
    setTimeLimitState(Math.floor(next));
  }, []);

  const setAtmosphereEnabled = useCallback((enabled: boolean) => {
    setAtmosphereEnabledState(enabled === true);
  }, []);

  const joinDevice = useCallback(
    (device: InputDeviceInfo) => {
      const current = playersRef.current;
      if (current.length >= maxPlayers) return;
      if (current.some((player) => player.deviceId === device.id)) return;

      const counts = countTeams(current);
      const available = teams.filter((team) => counts[team] < maxTeamSize);
      if (available.length === 0) return;
      const team = available.reduce(
        (best, candidate) => (counts[candidate] < counts[best] ? candidate : best),
        available[0]
      );

      const slot = nextFreeSlot(current);
      if (slot === null) return;

      // Dos humanos del mismo bando no arrancan con la misma especie ni con
      // una evolución suya. Los bots no bloquean: se recolocan después de que
      // el humano entre.
      const firstPokemon = firstPlayablePokemonId(
        manifestRef.current,
        humanTeamPokemonIds(current, team)
      );
      // El nombre es propio del dispositivo: al volver a conectarse se recupera
      // de `sessionStorage` antes de aplicar los valores por defecto de la
      // plaza.
      const preference = loadPlayerPreference(device.id);
      const skin: PokemonSkin =
        preference?.skin === 'rare' && hasRareModel(firstPokemon)
          ? 'rare'
          : 'normal';
      const nextPlayers = [
        ...current,
        {
          slot,
          name: preference?.name || defaultPlayerName(slot),
          deviceId: device.id,
          deviceKind: device.kind,
          deviceFamily: device.family,
          deviceLabel: device.label,
          team,
          teamReady: false,
          pokemonId: firstPokemon,
          cursorPokemonId: firstPokemon,
          commonAbilityId: DEFAULT_COMMON_ABILITY,
          skin,
          rosterReady: false
        }
      ];
      commitPlayers(
        ensureUniqueTeamPokemon(nextPlayers, manifestRef.current)
      );
    },
    [commitPlayers, maxPlayers, maxTeamSize, teams]
  );

  const setPlayerName = useCallback(
    (slot: number, name: string) => {
      const current = playersRef.current;
      const player = current.find((entry) => entry.slot === slot);
      if (!player || player.isBot) return;
      const nextName = name.slice(0, PLAYER_NAME_MAX_LENGTH);
      if (player.name === nextName) return;
      savePlayerPreference(player.deviceId, { name: nextName });
      commitPlayers(
        current.map((entry) =>
          entry.slot === slot ? { ...entry, name: nextName } : entry
        )
      );
    },
    [commitPlayers]
  );

  const setPlayerTeam = useCallback(
    (slot: number, team: Team) => {
      const current = playersRef.current;
      const player = current.find((entry) => entry.slot === slot);
      if (!player) return;
      if (!teams.includes(team)) return;
      const counts = countTeams(current);
      if (team !== player.team && counts[team] >= maxTeamSize) return;

      // Si la especie elegida ya la lleva otro humano del equipo destino, se
      // cambia a la primera libre. Las de los bots no cuentan: se recolocan.
      const taken = humanTeamPokemonIds(current, team, slot);
      const conflict = taken.has(player.pokemonId);
      const pokemonId = conflict
        ? firstPlayablePokemonId(manifestRef.current, taken)
        : player.pokemonId;
      const nextPlayers = current.map((entry) =>
        entry.slot === slot && entry.team !== team
          ? {
              ...entry,
              team,
              pokemonId,
              cursorPokemonId: conflict ? pokemonId : entry.cursorPokemonId,
              teamReady: entry.isBot ? true : false,
              rosterReady:
                conflict && !entry.isBot ? false : entry.rosterReady
            }
          : entry
      );
      commitPlayers(
        ensureUniqueTeamPokemon(nextPlayers, manifestRef.current)
      );
    },
    [commitPlayers, maxTeamSize, teams]
  );

  const addBot = useCallback(
    (team: Team) => {
      const current = playersRef.current;
      const manifest = manifestRef.current;
      if (!manifest || manifest.pokemon.length === 0) return;
      if (!teams.includes(team)) return;
      if (current.length >= maxPlayers) return;
      if (countTeams(current)[team] >= maxTeamSize) return;
      const slot = nextFreeSlot(current);
      if (slot === null) return;
      commitPlayers([
        ...current,
        makeBotPlayer(
          manifest,
          slot,
          team,
          botDifficulty,
          teamPokemonIds(current, team),
          botBrain
        )
      ]);
    },
    [botBrain, botDifficulty, commitPlayers, maxPlayers, maxTeamSize, teams]
  );

  const fillBots = useCallback(() => {
    const current = playersRef.current;
    const manifest = manifestRef.current;
    if (!manifest || manifest.pokemon.length === 0) return;

    const next = [...current];
    for (const team of teams) {
      while (next.length < maxPlayers && countTeams(next)[team] < maxTeamSize) {
        const slot = nextFreeSlot(next);
        if (slot === null) break;
        next.push(
          makeBotPlayer(
            manifest,
            slot,
            team,
            botDifficulty,
            teamPokemonIds(next, team),
            botBrain
          )
        );
      }
    }
    if (next.length !== current.length) commitPlayers(next);
  }, [botBrain, botDifficulty, commitPlayers, maxPlayers, maxTeamSize, teams]);

  const setBotDifficulty = useCallback(
    (difficulty: BotDifficulty) => {
      setBotDifficultyState(difficulty);
      commitPlayers(
        playersRef.current.map((player) =>
          player.isBot
            ? {
                ...player,
                botDifficulty: difficulty,
                deviceLabel: `Bot · ${BOT_DIFFICULTY_LABEL[difficulty]}`
              }
            : player
        )
      );
    },
    [commitPlayers]
  );

  const setBotBrain = useCallback(
    (brain: BotBrain) => {
      setBotBrainState(brain);
      commitPlayers(
        playersRef.current.map((player) =>
          player.isBot ? { ...player, botBrain: brain } : player
        )
      );
    },
    [commitPlayers]
  );

  const toggleTeamReady = useCallback(
    (slot: number) => {
      const player = playersRef.current.find((entry) => entry.slot === slot);
      if (!player || player.isBot) return;
      commitPlayers(
        playersRef.current.map((entry) =>
          entry.slot === slot ? { ...entry, teamReady: !entry.teamReady } : entry
        )
      );
    },
    [commitPlayers]
  );

  const leavePlayer = useCallback(
    (slot: number) => {
      commitPlayers(playersRef.current.filter((entry) => entry.slot !== slot));
    },
    [commitPlayers]
  );

  const continueToRoster = useCallback(() => {
    const current = playersRef.current;
    if (current.length === 0 || !current.every((player) => player.teamReady)) {
      return false;
    }
    // Una partida siempre necesita al menos una vista humana.
    if (!current.some((player) => !player.isBot)) return false;

    const firstPokemon = firstPlayablePokemonId(manifestRef.current);
    const nextPlayers = current.map((player) => ({
      ...player,
      name: player.isBot
        ? player.name
        : normalizePlayerName(player.name, player.slot),
      pokemonId: player.pokemonId || firstPokemon,
      cursorPokemonId: player.pokemonId || firstPokemon,
      commonAbilityId: player.commonAbilityId ?? DEFAULT_COMMON_ABILITY,
      // Los bots ya están listos: no deben bloquear el paso al roster ni la
      // partida, y su selección no se toca al volver a elegir humanos.
      teamReady: player.isBot ? true : player.teamReady,
      rosterReady: player.isBot ? true : false
    }));
    commitPlayers(ensureUniqueTeamPokemon(nextPlayers, manifestRef.current));
    return true;
  }, [commitPlayers]);

  const moveCursor = useCallback(
    (slot: number, action: MenuAction, columns = 1) => {
      const current = playersRef.current;
      const player = current.find((entry) => entry.slot === slot);
      const list = manifestRef.current?.pokemon ?? [];
      if (!player || player.rosterReady || list.length === 0) return;

      const index = Math.max(
        0,
        list.findIndex((entry) => entry.id === cursorPokemonIdOf(player))
      );
      const direction =
        action === 'left' || action === 'up'
          ? -1
          : action === 'right' || action === 'down'
            ? 1
            : 0;
      if (direction === 0) return;

      // En el tablero compartido izquierda/derecha avanzan una especie y
      // arriba/abajo una fila completa. El cursor recorre todas las especies,
      // incluidas las que aún no tienen movimientos o están reservadas por un
      // compañero. Solo las jugables y libres pasan a ser la elección real.
      const stride =
        action === 'up' || action === 'down' ? Math.max(1, columns) : 1;
      const nextIndex =
        (index + direction * stride + list.length) % list.length;
      const target = list[nextIndex];
      const takenByTeam = humanTeamPokemonIds(current, player.team, slot);
      const selectable =
        !target.comingSoon &&
        hasAssignedAbilities(target.id) &&
        !takenByTeam.has(target.id);

      const nextPlayers = current.map((entry) => {
        if (entry.slot !== slot) return entry;
        if (!selectable) {
          return { ...entry, cursorPokemonId: target.id };
        }
        if (entry.pokemonId === target.id) {
          return { ...entry, cursorPokemonId: target.id };
        }
        return {
          ...entry,
          pokemonId: target.id,
          cursorPokemonId: target.id,
          rosterReady: false
        };
      });
      commitPlayers(
        ensureUniqueTeamPokemon(nextPlayers, manifestRef.current)
      );
    },
    [commitPlayers]
  );

  const selectPokemon = useCallback(
    (slot: number, pokemonId: string) => {
      const current = playersRef.current;
      const player = current.find((entry) => entry.slot === slot);
      if (!player) return;

      const entry = manifestRef.current?.pokemon.find(
        (candidate) => candidate.id === pokemonId
      );
      if (!entry || !hasAssignedAbilities(entry.id)) return;
      // Una especie (ni su evolución) puede estar dos veces por equipo entre
      // los humanos. Si estaba en un bot, el bot rellenará con otra libre.
      if (humanTeamPokemonIds(current, player.team, slot).has(pokemonId)) {
        return;
      }

      const nextPlayers = current.map((candidate) =>
        candidate.slot === slot
          ? {
              ...candidate,
              pokemonId,
              cursorPokemonId: pokemonId,
              skin:
                candidate.skin === 'rare' && !hasRareModel(pokemonId)
                  ? 'normal'
                  : candidate.skin,
              rosterReady:
                candidate.pokemonId === pokemonId
                  ? candidate.rosterReady
                  : false
            }
          : candidate
      );
      commitPlayers(
        ensureUniqueTeamPokemon(nextPlayers, manifestRef.current)
      );
    },
    [commitPlayers]
  );

  /**
   * El cursor puede detenerse sobre especies «Pronto», sin moveset o ya
   * reservadas por un compañero. Esas plazas no se pueden elegir: confirmar
   * sobre ellas no debe marcar listo ni cambiar la selección real.
   */
  const isCursorSelectable = useCallback((slot: number): boolean => {
    const current = playersRef.current;
    const player = current.find((entry) => entry.slot === slot);
    if (!player) return false;
    const id = cursorPokemonIdOf(player);
    const entry = manifestRef.current?.pokemon.find(
      (candidate) => candidate.id === id
    );
    if (!entry || entry.comingSoon || !hasAssignedAbilities(entry.id)) {
      return false;
    }
    return !humanTeamPokemonIds(current, player.team, slot).has(entry.id);
  }, []);

  const selectCommonAbility = useCallback(
    (slot: number, abilityId: CommonAbilityId) => {
      commitPlayers(
        playersRef.current.map((entry) =>
          entry.slot === slot && entry.commonAbilityId !== abilityId
            ? { ...entry, commonAbilityId: abilityId, rosterReady: false }
            : entry
        )
      );
    },
    [commitPlayers]
  );

  const cycleCommonAbility = useCallback(
    (slot: number, delta: number) => {
      const player = playersRef.current.find((entry) => entry.slot === slot);
      if (!player || delta === 0) return;
      const index = Math.max(
        0,
        COMMON_ABILITY_OPTIONS.findIndex((option) => option.id === player.commonAbilityId)
      );
      const next = (index + delta + COMMON_ABILITY_OPTIONS.length) % COMMON_ABILITY_OPTIONS.length;
      selectCommonAbility(slot, COMMON_ABILITY_OPTIONS[next].id);
    },
    [selectCommonAbility]
  );

  const selectSkin = useCallback(
    (slot: number, skin: PokemonSkin) => {
      const player = playersRef.current.find((entry) => entry.slot === slot);
      if (!player || player.isBot || player.skin === skin) return;
      if (skin === 'rare' && !hasRareModel(player.pokemonId)) return;
      savePlayerPreference(player.deviceId, { skin });
      commitPlayers(
        playersRef.current.map((entry) =>
          entry.slot === slot ? { ...entry, skin, rosterReady: false } : entry
        )
      );
    },
    [commitPlayers]
  );

  const cycleSkin = useCallback(
    (slot: number, delta: number) => {
      const player = playersRef.current.find((entry) => entry.slot === slot);
      if (!player || delta === 0) return;
      const next: PokemonSkin = player.skin === 'rare' ? 'normal' : 'rare';
      selectSkin(slot, next);
    },
    [selectSkin]
  );

  const setRosterReady = useCallback(
    (slot: number, ready: boolean) => {
      commitPlayers(
        playersRef.current.map((entry) =>
          entry.slot === slot
            ? {
                ...entry,
                // Al confirmar, el cursor vuelve a la especie elegida: si se
                // estaba navegando sobre una especie «Pronto» o reservada, la
                // ficha de equipo debe mostrar la elección real.
                cursorPokemonId: ready
                  ? entry.pokemonId
                  : entry.cursorPokemonId,
                rosterReady: ready
              }
            : entry
        )
      );
    },
    [commitPlayers]
  );

  const toggleRosterReady = useCallback(
    (slot: number) => {
      const player = playersRef.current.find((entry) => entry.slot === slot);
      if (!player) return;
      setRosterReady(slot, !player.rosterReady);
    },
    [setRosterReady]
  );

  const resetRosterReady = useCallback(() => {
    commitPlayers(
      playersRef.current.map((player) =>
        player.isBot ? player : { ...player, rosterReady: false }
      )
    );
  }, [commitPlayers]);

  const resetPlayers = useCallback(() => commitPlayers([]), [commitPlayers]);

  const syncDevices = useCallback(
    (devices: InputDeviceInfo[]) => {
      // La lista siempre incluye el teclado, así que está vacía solo antes del
      // primer poll. No se debe interpretar como "todos desconectados".
      if (devices.length === 0) return;
      const connected = new Set(devices.map((device) => device.id));
      const current = playersRef.current;
      const kept = current.filter(
        (player) => player.isBot || connected.has(player.deviceId)
      );
      if (kept.length !== current.length) commitPlayers(kept);
    },
    [commitPlayers]
  );

  const matchConfigs = useMemo<MatchPlayerConfig[] | null>(() => {
    if (players.length === 0) return null;
    if (!players.some((player) => !player.isBot)) return null;
    if (!players.every((player) => player.rosterReady && player.pokemonId)) return null;
    return players.map((player) => ({
      slot: player.slot,
      name: normalizePlayerName(player.name, player.slot),
      deviceId: player.deviceId,
      deviceKind: player.deviceKind,
      team: player.team,
      pokemonId: player.pokemonId,
      commonAbilityId: player.commonAbilityId,
      skin: player.skin,
      isBot: player.isBot,
      botDifficulty: player.botDifficulty,
      botBrain: player.botBrain
    }));
  }, [players]);

  const value = useMemo<SessionValue>(
    () => ({
      bootStatus,
      bootError,
      retryBoot,
      manifest,
      maps,
      mapId,
      teams,
      mapNotice,
      setMapId,
      modeId,
      setModeId,
      modeSettings,
      setModeSetting,
      timeLimitSeconds,
      setTimeLimitSeconds,
      atmosphereEnabled,
      setAtmosphereEnabled,
      players,
      matchConfigs,
      joinDevice,
      addBot,
      fillBots,
      botDifficulty,
      setBotDifficulty,
      botBrain,
      setBotBrain,
      setPlayerName,
      setPlayerTeam,
      toggleTeamReady,
      leavePlayer,
      continueToRoster,
      moveCursor,
      selectPokemon,
      isCursorSelectable,
      selectCommonAbility,
      cycleCommonAbility,
      selectSkin,
      cycleSkin,
      setRosterReady,
      toggleRosterReady,
      resetRosterReady,
      resetPlayers,
      syncDevices
    }),
    [
      bootStatus,
      bootError,
      retryBoot,
      manifest,
      maps,
      mapId,
      teams,
      mapNotice,
      setMapId,
      modeId,
      setModeId,
      modeSettings,
      setModeSetting,
      timeLimitSeconds,
      setTimeLimitSeconds,
      atmosphereEnabled,
      setAtmosphereEnabled,
      players,
      matchConfigs,
      joinDevice,
      addBot,
      fillBots,
      botDifficulty,
      setBotDifficulty,
      botBrain,
      setBotBrain,
      setPlayerName,
      setPlayerTeam,
      toggleTeamReady,
      leavePlayer,
      continueToRoster,
      moveCursor,
      selectPokemon,
      isCursorSelectable,
      selectCommonAbility,
      cycleCommonAbility,
      selectSkin,
      cycleSkin,
      setRosterReady,
      toggleRosterReady,
      resetRosterReady,
      resetPlayers,
      syncDevices
    ]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
