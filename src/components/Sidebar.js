/**
 * Sidebar.js — Componente del selector lateral de destinos.
 * Responsabilidades:
 *   - Renderizar los botones de destino
 *   - Escuchar clicks y delegar al State
 *   - Actualizar el botón activo al cambiar el estado
 *
 * @module components/Sidebar
 */
import { DESTINATIONS } from '../data/destinations.js';
import { State } from '../core/State.js';
import { bus } from '../core/EventBus.js';

export class Sidebar {
  #container;

  constructor(containerEl) {
    this.#container = containerEl;
  }

  mount() {
    this.#container.innerHTML = DESTINATIONS.map(d => `
      <button
        class="region-btn${d.id === State.get().activeId ? ' active' : ''}"
        data-region="${d.id}"
        aria-pressed="${d.id === State.get().activeId}"
        type="button">
        <span class="region-num">${d.num}</span>
        <span class="region-name">${d.name}</span>
        <span class="region-desc">${d.subtitle}</span>
      </button>
    `).join('');

    this.#container.addEventListener('click', e => {
      const btn = e.target.closest('.region-btn');
      if (btn) State.setDestination(btn.dataset.region);
    });

    bus.on('state:destination', dest => this.#updateActive(dest.id));
    return this;
  }

  #updateActive(id) {
    this.#container.querySelectorAll('.region-btn').forEach(btn => {
      const active = btn.dataset.region === id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
  }
}
