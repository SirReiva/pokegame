/**
 * Sonidos de habilidad y de impacto.
 *
 * Cada entrada es una ruta relativa a `public/audio/sfx/`. Los MP3 se importan
 * con `pnpm sfx` desde el álbum «Pokemon SFX Gen 5 - Attack Moves»; ver
 * public/audio/CREDITS.md. Las habilidades sin entrada no reproducen sonido.
 */

/** Sonido de lanzamiento por id de habilidad. */
export const ABILITY_CAST_SOUNDS: Record<string, string> = {
  // Comunes
  proteccion: 'abilities/proteccion.mp3',
  impulso: 'abilities/impulso.mp3',

  // Pikachu
  placaje: 'abilities/placaje.mp3',
  chispazo: 'abilities/chispa.mp3',
  ataqueRapido: 'abilities/ataqueRapido.mp3',
  rayo: 'abilities/rayo.mp3',
  impactrueno: 'abilities/impactrueno.mp3',

  // Voltorb
  chispa: 'abilities/chispa.mp3',
  rollout: 'abilities/rollout.mp3',
  ondaTrueno: 'abilities/ondaTrueno.mp3',
  explosion: 'abilities/explosion.mp3',

  // Cubone (reutiliza efectos de golpe y lanzamiento ya existentes)
  huesoPalo: 'abilities/golpeCuerpo.mp3',
  huesomerang: 'abilities/lanzarrocas.mp3',
  golpeCabeza: 'abilities/placaje.mp3',
  terremotoCubone: 'abilities/terremoto.mp3',

  // Gengar
  lenguetazo: 'abilities/lenguetazo.mp3',
  bolaSombra: 'abilities/bolaSombra.mp3',
  bombaLodo: 'abilities/bombaLodo.mp3',
  comeSuenos: 'abilities/comeSuenos.mp3',

  // Bulbasaur
  latigoCepa: 'abilities/latigoCepa.mp3',
  paralizador: 'abilities/paralizador.mp3',
  // Reutiliza el sonido de Paralizador: Drenadoras es su clon de estado.
  drenadoras: 'abilities/paralizador.mp3',
  hojaAfilada: 'abilities/hojaAfilada.mp3',
  llueveHojas: 'abilities/llueveHojas.mp3',

  // Charmander
  ascuas: 'abilities/ascuas.mp3',
  aranazo: 'abilities/aranazo.mp3',
  giroFuego: 'abilities/giroFuego.mp3',
  lanzallamas: 'abilities/lanzallamas.mp3',
  anilloIgneo: 'abilities/anilloIgneo.mp3',

  // Squirtle
  pistolaAgua: 'abilities/pistolaAgua.mp3',
  // Refugio reutiliza el audio de agua de Acua Jet: no hay pista de Withdraw.
  refugio: 'abilities/acuaJet.mp3',
  rayoBurbuja: 'abilities/rayoBurbuja.mp3',
  hidrobomba: 'abilities/hidrobomba.mp3',

  // Lucario
  garraMetal: 'abilities/garraMetal.mp3',
  velocidadExtrema: 'abilities/velocidadExtrema.mp3',
  esferaAura: 'abilities/esferaAura.mp3',
  combateCercano: 'abilities/combateCercano.mp3',

  // Greninja
  shurikenAgua: 'abilities/shurikenAgua.mp3',
  tajoUmbro: 'abilities/tajoUmbro.mp3',
  sombraVil: 'abilities/sombraVil.mp3',
  pulsoUmbro: 'abilities/pulsoUmbro.mp3',

  // Articuno
  golpeAla: 'abilities/golpeAla.mp3',
  rayoHielo: 'abilities/rayoHielo.mp3',
  vientoGelido: 'abilities/vientoGelido.mp3',
  ventisca: 'abilities/ventisca.mp3',

  // Zapdos
  picoTaladro: 'abilities/picoTaladro.mp3',
  descarga: 'abilities/descarga.mp3',
  trueno: 'abilities/trueno.mp3',

  // Ampharos: reutiliza descargas eléctricas y el sonido de Protección.
  impactruenoAmpharos: 'abilities/impactrueno.mp3',
  ondaTruenoAmpharos: 'abilities/ondaTrueno.mp3',
  pantallaDeLuz: 'abilities/proteccion.mp3',
  electrocanon: 'abilities/trueno.mp3',

  // Moltres
  ataqueAereo: 'abilities/ataqueAereo.mp3',
  corteAereo: 'abilities/corteAereo.mp3',
  tajoAereo: 'abilities/tajoAereo.mp3',
  ondaIgnea: 'abilities/ondaIgnea.mp3',
  ataqueCeleste: 'abilities/ataqueCeleste.mp3',

  // Mewtwo
  telequinesis: 'abilities/telequinesis.mp3',
  // No hay pista propia de Barrera Psíquica: reutiliza el whoosh de Teletransporte.
  barreraPsiquica: 'abilities/teletransporte.mp3',
  psiquico: 'abilities/psiquico.mp3',
  psicoataque: 'abilities/psicoataque.mp3',

  // Mew
  psicogolpe: 'abilities/psicogolpe.mp3',
  agilidad: 'abilities/agilidad.mp3',
  premonicion: 'abilities/premonicion.mp3',
  recuperacion: 'abilities/recuperacion.mp3',

  // Alakazam
  psicorrayo: 'abilities/psicogolpe.mp3',
  hipnosis: 'abilities/ondaMental.mp3',
  ondaVasta: 'abilities/esferaAura.mp3',
  premonicionAlakazam: 'abilities/premonicion.mp3',

  // Scyther
  golpeFuria: 'abilities/golpeFuria.mp3',
  danzaEspada: 'abilities/danzaEspada.mp3',
  tijeraX: 'abilities/tijeraX.mp3',

  // Sneasel: reutiliza zarpazos, hielo y sombras del repertorio.
  garraUmbria: 'abilities/aranazo.mp3',
  cantoHelado: 'abilities/rayoHielo.mp3',
  golpeBajo: 'abilities/sombraVil.mp3',
  tajoGelido: 'abilities/ventisca.mp3',

  // Weavile: zarpazos, puño helado, sombra y cuchillada del repertorio.
  garraUmbriaWeavile: 'abilities/aranazo.mp3',
  punoHieloWeavile: 'abilities/rayoHielo.mp3',
  golpeBajoWeavile: 'abilities/sombraVil.mp3',
  cuchilladaNocturna: 'abilities/cuchillada.mp3',

  // Tyranitar
  triturar: 'abilities/triturar.mp3',
  avalancha: 'abilities/avalancha.mp3',
  terremoto: 'abilities/terremoto.mp3',
  rocaAfilada: 'abilities/rocaAfilada.mp3',

  // Groudon
  cuchillada: 'abilities/cuchillada.mp3',
  filoAbismo: 'abilities/filoAbismo.mp3',

  // Celebi
  hojaMagica: 'abilities/hojaMagica.mp3',
  rayoSolar: 'abilities/rayoSolar.mp3',
  deseo: 'abilities/deseo.mp3',
  futuroSiniestro: 'abilities/futuroSiniestro.mp3',

  // Lugia
  ondaMental: 'abilities/ondaMental.mp3',
  marea: 'abilities/marea.mp3',
  ciclon: 'abilities/ciclon.mp3',
  aerochorro: 'abilities/aerochorro.mp3',

  // Ho-Oh
  golpeAlaHoOh: 'abilities/golpeAlaHoOh.mp3',
  pajaroOsado: 'abilities/pajaroOsado.mp3',
  recuperacionHoOh: 'abilities/recuperacionHoOh.mp3',
  fuegoSagrado: 'abilities/fuegoSagrado.mp3',

  // Onix
  atadura: 'abilities/atadura.mp3',
  lanzarrocas: 'abilities/lanzarrocas.mp3',
  excavar: 'abilities/excavar.mp3',
  fisura: 'abilities/fisura.mp3',

  // Donphan
  cornada: 'abilities/cornada.mp3',
  giroRapido: 'abilities/giroRapido.mp3',
  rodada: 'abilities/rodada.mp3',
  gigaImpacto: 'abilities/gigaImpacto.mp3',

  // Gyarados
  acuaCola: 'abilities/acuaCola.mp3',
  cascada: 'abilities/cascada.mp3',
  triturarGyarados: 'abilities/triturarGyarados.mp3',
  dragoaliento: 'abilities/dragoaliento.mp3',

  // Suicune
  golpeCuerpo: 'abilities/golpeCuerpo.mp3',
  chorroAgua: 'abilities/chorroAgua.mp3',
  frioPolar: 'abilities/frioPolar.mp3',

  // Raikou: reutiliza descargas eléctricas y el aullido siniestro del repertorio.
  colmilloRayo: 'abilities/chispa.mp3',
  voltiocambio: 'abilities/ataqueRapido.mp3',
  alarido: 'abilities/sombraVil.mp3',
  tormentaElectrica: 'abilities/trueno.mp3',

  // Entei: reutiliza el fuego y el envite del repertorio.
  colmilloIgneo: 'abilities/ascuas.mp3',
  enviteVolcanico: 'abilities/ataqueRapido.mp3',
  alientoIgneo: 'abilities/ondaIgnea.mp3',
  erupcionVolcanica: 'abilities/anilloIgneo.mp3',

  // Blaziken: reutiliza fuego, golpes físicos y el envite del repertorio.
  patadaIgnea: 'abilities/ascuas.mp3',
  nitrocarga: 'abilities/ataqueRapido.mp3',
  ganchoCielo: 'abilities/golpeCuerpo.mp3',
  enviteIgneo: 'abilities/anilloIgneo.mp3',

  // Kyogre
  rafagaMarina: 'abilities/rafagaMarina.mp3',
  remolinoMarino: 'abilities/remolinoMarino.mp3',
  aguasCurativas: 'abilities/aguasCurativas.mp3',
  pulsoPrimigenio: 'abilities/pulsoPrimigenio.mp3',

  // Rayquaza
  garraDraco: 'abilities/garraDraco.mp3',
  vueloDraco: 'abilities/vueloDraco.mp3',
  furiaDraco: 'abilities/furiaDraco.mp3',
  ascensoDraco: 'abilities/ascensoDraco.mp3',

  // Dragonite: reutiliza los efectos dracónicos del repertorio.
  garraDragonite: 'abilities/garraDraco.mp3',
  vueloDragonite: 'abilities/vueloDraco.mp3',
  pulsoDragonite: 'abilities/dragoaliento.mp3',
  enfadoDragonite: 'abilities/furiaDraco.mp3',

  // Duplicados por especie: comparten el sonido del id original.
  ondaTruenoZapdos: 'abilities/ondaTrueno.mp3',
  rayoHieloSuicune: 'abilities/rayoHielo.mp3',
  avalanchaGroudon: 'abilities/avalancha.mp3',
  terremotoGroudon: 'abilities/terremoto.mp3',

  // Tinkaton: reutiliza golpes metálicos y contundentes del repertorio.
  martillazo: 'abilities/garraMetal.mp3',
  carantona: 'abilities/placaje.mp3',
  cadenaMartillo: 'abilities/triturar.mp3',
  giroVil: 'abilities/triturar.mp3',
  martilloGigaton: 'abilities/gigaImpacto.mp3',

  // Arceus: reutiliza golpe, tierra, barrera y haz del repertorio.
  golpeDivino: 'abilities/golpeCuerpo.mp3',
  tierraViva: 'abilities/terremoto.mp3',
  barreraDivina: 'abilities/proteccion.mp3',
  sentencia: 'abilities/aerochorro.mp3',

  // Scizor: reutiliza el golpe metálico, el dash y la curación del repertorio.
  punoBala: 'abilities/garraMetal.mp3',
  idaYVuelta: 'abilities/velocidadExtrema.mp3',
  respiroScizor: 'abilities/recuperacion.mp3',
  tijeraXScizor: 'abilities/tijeraX.mp3',

  // Darkrai: reutiliza el orbe oscuro, el control mental y el drenaje del repertorio.
  pulsoUmbrio: 'abilities/pulsoUmbro.mp3',
  fosoOscuro: 'abilities/ondaMental.mp3',
  comeSuenosDarkrai: 'abilities/comeSuenos.mp3',
  pesadillaEterna: 'abilities/bolaSombra.mp3',

  // Gardevoir: reutiliza el orbe psíquico, el drenaje, la danza y la carga lunar.
  vozCautivadora: 'abilities/ondaMental.mp3',
  besoDrenaje: 'abilities/comeSuenos.mp3',
  pazMental: 'abilities/danzaEspada.mp3',
  fuerzaLunar: 'abilities/premonicion.mp3'
};

/**
 * Impacto genérico. Se elige según la efectividad del tipo: así un golpe súper
 * eficaz suena distinto a uno poco eficaz sin duplicar sonidos por habilidad.
 */
export const HIT_SOUNDS = {
  normal: 'hit/normal.mp3',
  super: 'hit/super.mp3',
  weak: 'hit/weak.mp3'
} as const;

