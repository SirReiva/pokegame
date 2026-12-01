/**
 * Objetos recogibles en el mundo.
 *
 * Cada mapa declara sus `pickups` (tipo y posición). Este módulo convierte esa
 * lista en modelos 3D con dos variantes (lleno / vacío), los hace flotar y
 * resuelve la recogida automática al pasar por encima.
 *
 * El estado es global: hay un solo objeto compartido por todos los jugadores.
 * Al recogerlo se cambia a la variante vacía y empieza su cooldown; al
 * terminar, vuelve a la variante llena en el mismo sitio.
 */

import * as pc from 'playcanvas';
import { FOG_EXCLUDED_STENCIL } from './fogStencil';
import {
  ITEM_DEFINITIONS,
  type ItemDefinition,
  type ItemResolveContext,
  type PickupSpawn
} from './items';
import { EMPTY_VARIANT, type ItemModelSet } from './itemModels';
import type { MatchPlayerState } from './matchState';
import type { PokemonEntry } from './types';

const ALL_VARIANTS = [
  'potion-blue',
  'potion-red',
  'potion-violet',
  EMPTY_VARIANT
] as const;

/** `findByName` devuelve un `GraphNode`; las variantes son entidades. */
function findEntity(root: pc.Entity, name: string): pc.Entity | null {
  const node = root.findByName(name);
  return node instanceof pc.Entity ? node : null;
}

/** Handlers que conectan los objetos con el estado de la partida. */
export interface PickupHandlers {
  /** Entrada del Pokémon que controla el jugador, o `null` si no está cargado. */
  pokemonFor(player: MatchPlayerState): PokemonEntry | null;
  /** Cura PV y devuelve la cantidad realmente curada. */
  heal(player: MatchPlayerState, amount: number): number;
  /** Pinta el número de curación sobre el jugador. */
  showHeal(player: MatchPlayerState, amount: number): void;
  /** Efecto opcional al consumir el objeto (aura, partículas...). */
  onCollected?(player: MatchPlayerState, definition: ItemDefinition): void;
  /**
   * ¿Puede el jugador ver y alcanzar el objeto? El juego comprueba aquí los
   * colliders y la visibilidad del equipo; sin este handler la recogida vuelve
   * a depender solo de la distancia.
   */
  canReach?(player: MatchPlayerState, spawn: PickupSpawn): boolean;
}

interface PickupInstance {
  spawn: PickupSpawn;
  definition: ItemDefinition;
  /** Vista del menú (capa World), visible solo fuera de partida. */
  menuView: PickupView;
  /** Una copia por viewport durante la partida, en su capa de render. */
  views: PickupView[];
  cooldown: number;
  available: boolean;
}

/**
 * Modelo 3D de un objeto.
 *
 * El GLB trae el frasco partido en variantes (lleno por color y vacío); aquí
 * solo se activa la que toca. No hay billboard: el modelo mantiene su
 * orientación y únicamente sube y baja.
 */
export class PickupView {
  readonly root: pc.Entity;
  private readonly pivot: pc.Entity;
  private readonly shadow: pc.Entity;
  private readonly model: pc.Entity;
  private readonly renders: pc.RenderComponent[];
  private readonly fullVariant: pc.Entity;
  private readonly emptyVariant: pc.Entity;
  private elapsed: number;
  private used = false;

  constructor(
    app: pc.AppBase,
    models: ItemModelSet,
    definition: ItemDefinition,
    x: number,
    z: number,
    shadowMaterial: pc.StandardMaterial,
    phase: number
  ) {
    this.elapsed = phase;
    const device = app.graphicsDevice;

    this.root = new pc.Entity('pickup');
    this.pivot = new pc.Entity('pickup-3d');
    this.root.addChild(this.pivot);
    app.root.addChild(this.root);

    const variantName = models.variantFor(definition.id);
    this.model = models.container.instantiateRenderEntity({
      castShadows: false,
      receiveShadows: true
    });
    this.model.setLocalScale(
      definition.height,
      definition.height,
      definition.height
    );
    this.pivot.addChild(this.model);

    const full =
      findEntity(this.model, variantName) ??
      findEntity(this.model, 'potion-blue');
    if (!full) {
      throw new Error(
        `El GLB de objetos no contiene la variante '${variantName}'`
      );
    }
    this.fullVariant = full;
    this.emptyVariant = findEntity(this.model, EMPTY_VARIANT) ?? full;
    if (this.emptyVariant === full) {
      console.warn(
        `[items] El GLB de objetos no contiene la variante '${EMPTY_VARIANT}'.`
      );
    }

    // Solo una variante activa y solo se conservan las dos que puede usar este
    // objeto: las demás se destruyen para no recorrer ni renderizar nodos de más.
    for (const name of ALL_VARIANTS) {
      const variant = findEntity(this.model, name);
      if (!variant) continue;
      if (variant === this.fullVariant || variant === this.emptyVariant) {
        variant.enabled = false;
        continue;
      }
      variant.destroy();
    }
    this.fullVariant.enabled = true;

    this.renders = this.model.findComponents('render');
    for (const render of this.renders) {
      render.castShadows = false;
      render.receiveShadows = true;
      for (const instance of render.meshInstances) {
        instance.castShadows = false;
        instance.receiveShadows = true;
        // El modelo visible también queda fuera de la niebla: sus píxeles no
        // deben heredar la sombra del terreno que hay detrás.
        if (device.supportsStencil) {
          instance.stencilFront = FOG_EXCLUDED_STENCIL;
          instance.stencilBack = FOG_EXCLUDED_STENCIL;
        }
      }
    }

    // Sombra de contacto compartida con el resto del mundo: ayuda a leer que el
    // objeto está apoyado en el suelo.
    const diameter = Math.max(0.55, definition.height * 0.62);
    this.shadow = new pc.Entity('pickup-shadow');
    this.shadow.addComponent('render', { type: 'plane' });
    const shadowRender = this.shadow.render!;
    shadowRender.material = shadowMaterial;
    shadowRender.castShadows = false;
    shadowRender.receiveShadows = false;
    const shadowInstance = shadowRender.meshInstances[0];
    if (shadowInstance) shadowInstance.drawOrder = 2;
    this.shadow.setLocalScale(diameter, 1, diameter);
    this.shadow.setPosition(x, 0.052, z);
    app.root.addChild(this.shadow);

    this.root.setPosition(x, 0.04, z);
  }

  setUsed(used: boolean): void {
    if (this.used === used) return;
    this.used = used;
    this.fullVariant.enabled = !used;
    if (this.emptyVariant !== this.fullVariant) {
      this.emptyVariant.enabled = used;
    }
  }

  setVisible(visible: boolean): void {
    if (this.root.enabled === visible) return;
    this.root.enabled = visible;
    this.shadow.enabled = visible;
  }

  /** Capa de render exclusiva del viewport que debe ver esta copia. */
  setLayer(layerId: number): void {
    for (const render of this.renders) render.layers = [layerId];
    const shadow = this.shadow.render;
    if (shadow) shadow.layers = [layerId];
  }

  update(dt: number): void {
    if (!this.root.enabled) return;
    this.elapsed += dt;
    const bob = Math.sin(this.elapsed * 2.1) * 0.045;
    this.pivot.setLocalPosition(0, bob, 0);
  }

  destroy(): void {
    this.root.destroy();
    this.shadow.destroy();
  }
}

/** Gestiona todos los objetos del mapa activo y sus cooldowns. */
export class PickupField {
  private items: PickupInstance[] = [];
  /** Sube cada vez que cambia la disponibilidad de algún objeto. */
  private revisionValue = 0;
  private readonly app: pc.AppBase;
  private readonly shadowMaterial: pc.StandardMaterial;
  private readonly models: ItemModelSet;
  /**
   * Durante el calentamiento de la vista real los objetos se muestran aunque
   * la niebla todavía no los haya revelado. Solo dura los primeros frames de
   * partida y sirve para compilar los materiales del modelo con la capa y la
   * cámara definitivas.
   */
  private warmingUp = false;

  constructor(
    app: pc.AppBase,
    shadowMaterial: pc.StandardMaterial,
    models: ItemModelSet
  ) {
    this.app = app;
    this.shadowMaterial = shadowMaterial;
    this.models = models;
  }

  /** Cambia cuando algún objeto pasa a usado o vuelve a estar disponible. */
  get revision(): number {
    return this.revisionValue;
  }

  /** Crea una vista más del objeto (copia o vista del menú). */
  private createView(item: PickupInstance, phase: number): PickupView {
    return new PickupView(
      this.app,
      this.models,
      item.definition,
      item.spawn.x,
      item.spawn.z,
      this.shadowMaterial,
      phase
    );
  }

  private setItemUsed(item: PickupInstance, used: boolean): void {
    item.menuView.setUsed(used);
    for (const view of item.views) view.setUsed(used);
    this.revisionValue += 1;
  }

  /** Reconstruye los objetos del mapa indicado. */
  setMap(spawns: readonly PickupSpawn[]): void {
    this.dispose();
    this.revisionValue += 1;
    spawns.forEach((spawn, index) => {
      const definition = ITEM_DEFINITIONS[spawn.type];
      if (!definition) {
        console.warn(`[items] Objeto sin definición: ${spawn.type}`);
        return;
      }
      const menuView = new PickupView(
        this.app,
        this.models,
        definition,
        spawn.x,
        spawn.z,
        this.shadowMaterial,
        index * 1.7
      );
      this.items.push({
        spawn,
        definition,
        menuView,
        views: [],
        cooldown: 0,
        available: true
      });
    });
  }

  /**
   * Crea una copia del objeto por viewport, igual que los actores. Cada copia
   * vive en la capa de render de su vista y solo se muestra cuando el equipo de
   * esa vista ve el punto. La vista del menú se oculta durante la partida.
   */
  setViewLayers(layerIds: readonly number[]): void {
    for (const item of this.items) {
      for (const view of item.views) view.destroy();
      item.views = layerIds.map((layerId, index) => {
        const view = this.createView(item, index * 1.3);
        view.setLayer(layerId);
        view.setUsed(!item.available);
        view.setVisible(false);
        return view;
      });
      item.menuView.setVisible(false);
    }
  }

  /** Vuelve a dejar solo la vista del menú (fin de partida o cambio de mapa). */
  clearViewLayers(): void {
    for (const item of this.items) {
      for (const view of item.views) view.destroy();
      item.views = [];
      item.menuView.setVisible(true);
    }
  }

  /** Muestra los objetos ocultos mientras dura el calentamiento de la vista. */
  beginWarmUp(): void {
    this.warmingUp = true;
  }

  /** Vuelve a decidir la visibilidad solo con la niebla. */
  endWarmUp(): void {
    this.warmingUp = false;
  }

  /** Devuelve todos los objetos a su estado disponible (nueva partida). */
  reset(): void {
    for (const item of this.items) {
      item.available = true;
      item.cooldown = 0;
      this.setItemUsed(item, false);
    }
  }

  /** Avanza cooldowns y anima los modelos (solo el vaivén vertical). */
  update(dt: number): void {
    for (const item of this.items) {
      if (!item.available) {
        item.cooldown = Math.max(0, item.cooldown - dt);
        if (item.cooldown === 0) {
          item.available = true;
          this.setItemUsed(item, false);
        }
      }
      item.menuView.update(dt);
      for (const view of item.views) view.update(dt);
    }
  }

  /**
   * Aplica la visibilidad de cada copia según la niebla. El callback recibe el
   * objeto y el índice de la vista; el juego decide qué equipos lo ven.
   */
  updateVisibility(
    isVisible: (spawn: PickupSpawn, viewIndex: number) => boolean
  ): void {
    const warmingUp = this.warmingUp;
    for (const item of this.items) {
      if (item.views.length === 0) continue;
      item.views.forEach((view, index) => {
        view.setVisible(warmingUp || isVisible(item.spawn, index));
      });
    }
  }

  /**
   * Recorre los objetos existentes (posición, tipo y disponibilidad), sin
   * revelar su estado a quien no los vea: el llamador decide qué equipos
   * reciben cada entrada.
   */
  forEachSpawn(
    visit: (spawn: PickupSpawn, available: boolean) => void
  ): void {
    for (const item of this.items) visit(item.spawn, item.available);
  }

  /**
   * Disponibilidad de un objeto. Solo debe consultarse para puntos que el
   * equipo ya ve; el estado de los objetos fuera de visión no se expone.
   */
  isAvailableAt(x: number, z: number): boolean {
    for (const item of this.items) {
      if (item.spawn.x === x && item.spawn.z === z) return item.available;
    }
    return false;
  }

  /**
   * Recogida automática. Se recorre cada objeto disponible y se consume con el
   * jugador vivo más cercano que lo toque y pueda usarlo (por ejemplo, un
   * Pokémon con la vida completa no gasta una poción). Si dos jugadores están a
   * la misma distancia, gana el primero en `players` (orden estable de la
   * partida). La comprobación de alcance usa el hurtbox de cada especie, no el
   * radio de movimiento global. Cada jugador consume como máximo un objeto por
   * frame: los objetos solapados no se recogen en cadena y quedan disponibles
   * para el siguiente frame o para otro jugador.
   */
  collect(players: readonly MatchPlayerState[], handlers: PickupHandlers): void {
    const collectedSlots = new Set<number>();
    for (const item of this.items) {
      if (!item.available) continue;
      const definition = item.definition;

      let collector: MatchPlayerState | null = null;
      let collectorPokemon: PokemonEntry | null = null;
      let collectorDistanceSq = Infinity;

      for (const player of players) {
        if (!player.alive || collectedSlots.has(player.slot)) continue;
        const reach = definition.pickupRadius + player.hitRadius;
        const dx = player.x - item.spawn.x;
        const dz = player.z - item.spawn.z;
        const distanceSq = dx * dx + dz * dz;
        if (distanceSq > reach * reach) continue;
        // El más cercano gana; el empate exacto se queda con el primero.
        if (distanceSq >= collectorDistanceSq) continue;

        const pokemon = handlers.pokemonFor(player);
        if (!pokemon) continue;

        const pickupContext = { player, pokemon };
        if (!definition.canPickup(pickupContext)) continue;
        if (handlers.canReach && !handlers.canReach(player, item.spawn)) continue;

        collector = player;
        collectorPokemon = pokemon;
        collectorDistanceSq = distanceSq;
      }

      if (!collector || !collectorPokemon) continue;

      const resolveContext: ItemResolveContext = {
        player: collector,
        pokemon: collectorPokemon,
        heal: (amount) => handlers.heal(collector, amount),
        showHeal: (amount) => handlers.showHeal(collector, amount)
      };
      definition.resolve(resolveContext);

      item.available = false;
      item.cooldown = definition.cooldownSeconds;
      this.setItemUsed(item, true);
      collectedSlots.add(collector.slot);
      handlers.onCollected?.(collector, definition);
    }
  }

  dispose(): void {
    for (const item of this.items) {
      item.menuView.destroy();
      for (const view of item.views) view.destroy();
    }
    this.items = [];
  }
}
