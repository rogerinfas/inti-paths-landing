/**
 * State.js — Estado global centralizado.
 * Los componentes leen de aquí y emiten eventos para cambiarlo.
 * Nunca mutarlo directamente desde un componente.
 *
 * @module core/State
 */
import { bus } from './EventBus.js';
import { DESTINATIONS } from '../data/destinations.js';

let _initialized = false;

const _state = {
  activeId: DESTINATIONS[0].id,
  audioActive: false,
  windStrength: 0.1,
};

export const State = {
  /** Leer el estado actual (inmutable externamente). */
  get() {
    return Object.freeze({ ..._state });
  },

  /** Obtener el destino activo completo. */
  getActiveDestination() {
    return DESTINATIONS.find(d => d.id === _state.activeId);
  },

  /** Cambiar destino activo. Emite 'state:destination' con el objeto destino. */
  setDestination(id) {
    if (_initialized && id === _state.activeId) return;
    _initialized = true;
    _state.activeId = id;
    bus.emit('state:destination', State.getActiveDestination());
  },

  /** Cambiar estado de audio. Emite 'state:audio'. */
  setAudio(active) {
    _state.audioActive = active;
    bus.emit('state:audio', active);
  },

  /** Actualizar fuerza del viento (partículas). Emite 'state:wind'. */
  setWind(strength) {
    _state.windStrength = Math.min(Math.max(strength, 0), 1);
    bus.emit('state:wind', _state.windStrength);
  },
};
