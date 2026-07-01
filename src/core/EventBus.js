/**
 * EventBus.js — Sistema de pub/sub ligero.
 * Desacopla los componentes: ninguno conoce a los demás, solo habla con el bus.
 *
 * Uso:
 *   bus.on('destination:change', (id) => ...)
 *   bus.emit('destination:change', 'nazca')
 *   bus.off('destination:change', handler)
 *
 * @module core/EventBus
 */
export class EventBus {
  #listeners = new Map();

  /** Suscribirse a un evento. */
  on(event, handler) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(handler);
    return () => this.off(event, handler); // devuelve unsub fn
  }

  /** Desuscribirse de un evento. */
  off(event, handler) {
    this.#listeners.get(event)?.delete(handler);
  }

  /** Emitir un evento con datos opcionales. */
  emit(event, data) {
    this.#listeners.get(event)?.forEach(fn => fn(data));
  }
}

/** Instancia singleton compartida por toda la app. */
export const bus = new EventBus();
