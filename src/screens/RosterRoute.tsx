import { useCallback, useEffect, useRef, useState } from 'react';
import { Redirect, useLocation } from 'wouter';
import type { MenuInputEvent } from '../game/input';
import { ROSTER_COLUMNS } from '../game/roster';
import type { PokemonManifest } from '../game/types';
import { useSession } from '../session/useSession';
import { RosterScreen } from '../ui/RosterScreen';
import { useMenuInput } from '../ui/useMenuInput';
import { SessionGate } from './SessionGate';

function RosterContent({ manifest }: { manifest: PokemonManifest }) {
  const session = useSession();
  const [, navigate] = useLocation();
  // Slot cuyo tooltip de consulta está abierto. Es uno solo a la vez: el
  // tablero es compartido y un panel por jugador taparía la selección de los
  // demás. Al mover el cursor del dueño, el tooltip le sigue.
  const [infoSlot, setInfoSlot] = useState<number | null>(null);
  // Contenedor con scroll de la ficha: la cruceta lo desplaza cuando está
  // abierta, en lugar de mover el cursor por el tablero.
  const infoScrollRef = useRef<HTMLDivElement>(null);

  const toggleInfo = useCallback((slot: number) => {
    setInfoSlot((previous) => (previous === slot ? null : slot));
  }, []);

  const closeInfo = useCallback(() => setInfoSlot(null), []);

  const handlePick = useCallback(
    (slot: number, pokemonId: string) => {
      session.selectPokemon(slot, pokemonId);
    },
    [session]
  );

  const handleAction = useCallback(
    ({ deviceId, action }: MenuInputEvent) => {
      const player = session.players.find((entry) => entry.deviceId === deviceId);
      if (!player) return;

      if (action === 'cancel') {
        if (infoSlot !== null) {
          setInfoSlot(null);
        } else if (player.rosterReady) {
          session.setRosterReady(player.slot, false);
        } else {
          session.resetRosterReady();
          navigate('/lobby');
        }
        return;
      }

      // X (Cuadrado) abre la ficha de consulta. Tab/X en teclado llegan como
      // `editName` y también abren la ficha.
      if (action === 'editName') {
        toggleInfo(player.slot);
        return;
      }

      // Y (Triángulo) / F ciclan el instinto sin entrar en la ficha. La ficha
      // es de solo lectura.
      if (action === 'flip') {
        session.cycleCommonAbility(player.slot, 1);
        return;
      }

      // LB / RB cambian la skin normal/shiny.
      if (action === 'prevMap' || action === 'nextMap') {
        session.cycleSkin(player.slot, action === 'prevMap' ? -1 : 1);
        return;
      }

      if (action === 'confirm') {
        if (!player.rosterReady) {
          // Confirmar solo surte efecto si el cursor está sobre una especie
          // elegible. Sobre una plaza «Pronto», sin moveset o reservada por un
          // compañero, A no debe marcar listo ni tocar la selección real.
          if (session.isCursorSelectable(player.slot)) {
            session.setRosterReady(player.slot, true);
          }
          return;
        }
        if (session.matchConfigs) navigate('/play');
        return;
      }

      // Con la ficha del jugador abierta, arriba/abajo desplazan su contenido
      // en vez de mover el cursor. Si no hay desbordamiento, sigue navegando.
      if (infoSlot === player.slot && (action === 'up' || action === 'down')) {
        const scroller = infoScrollRef.current;
        if (scroller && scroller.scrollHeight > scroller.clientHeight + 1) {
          const step = Math.max(48, scroller.clientHeight * 0.7);
          scroller.scrollBy({
            top: action === 'up' ? -step : step,
            behavior: 'auto'
          });
          return;
        }
      }

      // El tablero es un grid de 7 columnas: izquierda/derecha se mueven una
      // especie y arriba/abajo una fila.
      session.moveCursor(player.slot, action, ROSTER_COLUMNS);
    },
    [navigate, session, infoSlot, toggleInfo]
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
      // La ruta se desmonta al volver al lobby, así que el tooltip se descarta
      // junto con el resto del estado local.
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
      infoSlot={infoSlot}
      infoScrollRef={infoScrollRef}
      onPick={handlePick}
      onToggleInfo={toggleInfo}
      onCloseInfo={closeInfo}
      onCycleCommon={session.cycleCommonAbility}
      onCycleSkin={session.cycleSkin}
      onToggleReady={session.toggleRosterReady}
      onStart={() => {
        setInfoSlot(null);
        navigate('/play');
      }}
      onBack={() => {
        setInfoSlot(null);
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
