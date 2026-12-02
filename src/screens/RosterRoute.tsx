import { useCallback, useEffect, useState } from 'react';
import { Redirect, useLocation } from 'wouter';
import type { MenuInputEvent } from '../game/input';
import type { PokemonManifest } from '../game/types';
import { useSession } from '../session/useSession';
import { RosterScreen } from '../ui/RosterScreen';
import { useMenuInput } from '../ui/useMenuInput';
import { SessionGate } from './SessionGate';

function RosterContent({ manifest }: { manifest: PokemonManifest }) {
  const session = useSession();
  const [, navigate] = useLocation();
  // deviceId -> id del Pokémon cuya cara trasera está visible. Si el jugador
  // cambia de especie, el id deja de coincidir y la card vuelve sola a la cara
  // frontal.
  const [flipped, setFlipped] = useState<Record<string, string>>({});

  const clearFlip = useCallback(
    (slot: number) => {
      const player = session.players.find((entry) => entry.slot === slot);
      if (!player) return;
      const deviceId = player.deviceId;
      setFlipped((previous) => {
        if (!(deviceId in previous)) return previous;
        const next = { ...previous };
        delete next[deviceId];
        return next;
      });
    },
    [session.players]
  );

  const toggleFlip = useCallback(
    (slot: number) => {
      const player = session.players.find((entry) => entry.slot === slot);
      if (!player) return;
      setFlipped((previous) => {
        const next = { ...previous };
        if (next[player.deviceId] === player.pokemonId) delete next[player.deviceId];
        else next[player.deviceId] = player.pokemonId;
        return next;
      });
    },
    [session.players]
  );

  const handlePick = useCallback(
    (slot: number, pokemonId: string) => {
      clearFlip(slot);
      session.selectPokemon(slot, pokemonId);
    },
    [clearFlip, session]
  );

  const handleAction = useCallback(
    ({ deviceId, action }: MenuInputEvent) => {
      const player = session.players.find((entry) => entry.deviceId === deviceId);
      if (!player) return;

      if (action === 'cancel') {
        if (flipped[player.deviceId] === player.pokemonId) {
          clearFlip(player.slot);
        } else if (player.rosterReady) {
          session.setRosterReady(player.slot, false);
        } else {
          session.resetRosterReady();
          navigate('/lobby');
        }
        return;
      }

      if (action === 'flip' || action === 'editName') {
        toggleFlip(player.slot);
        return;
      }

      // LB / RB cambian de mapa en el lobby; aquí alternan normal/shiny.
      if (action === 'prevMap' || action === 'nextMap') {
        session.cycleSkin(player.slot, action === 'prevMap' ? -1 : 1);
        return;
      }

      if (action === 'confirm') {
        if (!player.rosterReady) {
          session.setRosterReady(player.slot, true);
          return;
        }
        if (session.matchConfigs) navigate('/play');
        return;
      }

      // Con la card girada, ←/→ cambian el instinto en vez de mover el
      // carrusel de Pokémon.
      if (flipped[player.deviceId] === player.pokemonId) {
        if (action === 'left' || action === 'right') {
          session.cycleCommonAbility(player.slot, action === 'left' ? -1 : 1);
          return;
        }
      }

      clearFlip(player.slot);
      session.moveCursor(player.slot, action);
    },
    [navigate, session, flipped, clearFlip, toggleFlip]
  );

  const devices = useMenuInput(handleAction);
  const { syncDevices, leavePlayer, resetRosterReady, players } = session;

  // En el roster perder un mando no puede dejar la selección a medias: se
  // elimina al jugador y se vuelve a la sala de equipos, donde el resto puede
  // recolocarse o volver a esperar. `syncDevices` se encarga de los bots.
  useEffect(() => {
    if (devices.length === 0) return;
    const connected = new Set(devices.map((device) => device.id));
    const disconnected = players.filter(
      (player) => !player.isBot && !connected.has(player.deviceId)
    );
    if (disconnected.length > 0) {
      for (const player of disconnected) leavePlayer(player.slot);
      resetRosterReady();
      navigate('/lobby');
      return;
    }
    syncDevices(devices);
  }, [devices, leavePlayer, navigate, players, resetRosterReady, syncDevices]);

  return (
    <RosterScreen
      manifest={manifest}
      players={session.players.filter((player) => !player.isBot)}
      teams={session.teams}
      botCount={session.players.filter((player) => player.isBot).length}
      flipped={flipped}
      onPick={handlePick}
      onFlip={toggleFlip}
      onSelectCommon={session.selectCommonAbility}
      onSelectSkin={session.selectSkin}
      onToggleReady={session.toggleRosterReady}
      onStart={() => navigate('/play')}
      onBack={() => {
        session.resetRosterReady();
        navigate('/lobby');
      }}
      onOptions={() => navigate('/opciones')}
    />
  );
}

function RosterGuard() {
  const { manifest, players } = useSession();
  const readyForRoster =
    manifest !== null &&
    players.some((player) => !player.isBot) &&
    players.every((player) => player.teamReady);

  if (!readyForRoster || !manifest) return <Redirect to="/lobby" />;

  return <RosterContent manifest={manifest} />;
}

export function RosterRoute() {
  return (
    <SessionGate
      label="Preparando la selección de Pokémon"
      detail="Cargando los retratos y los datos del roster."
    >
      <RosterGuard />
    </SessionGate>
  );
}
