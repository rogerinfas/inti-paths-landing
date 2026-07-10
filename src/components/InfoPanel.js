/**
 * InfoPanel.js — Orquestador del panel de información derecho.
 * Gestiona la galería de imágenes, el contenido del destino y el itinerario.
 * Usa GSAP para transiciones animadas entre destinos.
 *
 * @module components/InfoPanel
 */
import { DESTINATIONS } from '../data/destinations.js';
import { State } from '../core/State.js';
import { bus } from '../core/EventBus.js';

const SVG_CHECK = `<svg viewBox="0 0 24 24" width="14" height="14" class="icon-check" aria-hidden="true"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
const SVG_CROSS = `<svg viewBox="0 0 24 24" width="14" height="14" class="icon-close" aria-hidden="true"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;

export class InfoPanel {
  #panelEl;
  #statDuration;
  #statPrice;
  #isFirstRender = true;

  constructor(panelEl) {
    this.#panelEl = panelEl;
  }

  mount() {
    this.#panelEl.innerHTML = this.#buildHTML();
    this.#statDuration = this.#panelEl.querySelector('#stat-duration');
    this.#statPrice    = this.#panelEl.querySelector('#stat-price');

    // Renderizar estado inicial directamente (sin depender del evento)
    const initial = State.getActiveDestination();
    this.#render(initial);

    // Reaccionar a cambios de destino futuros
    bus.on('state:destination', dest => this.#render(dest));

    // Hover effect para el carrusel de imágenes del itinerario
    this.#panelEl.addEventListener('mouseover', e => {
      const step = e.target.closest('.timeline-step');
      if (step) {
        const destId = step.dataset.destId;
        const day = step.dataset.day;
        this.#panelEl.querySelectorAll('.dest-preview').forEach(pic => {
          if (pic.dataset.id === destId) {
            pic.classList.toggle('active', pic.dataset.day === day);
          }
        });
      }
    });

    return this;
  }

  // ─── Render ─────────────────────────────────────────────────────────────

  #render(dest) {
    // 1. Imágenes (crossfade por CSS). Por defecto, activar el día 1 (index 0) del destino actual.
    this.#panelEl.querySelectorAll('.dest-preview').forEach(pic => {
      pic.classList.toggle('active', pic.dataset.id === dest.id && pic.dataset.day === "0");
    });

    // 2. Contenidos descripción
    this.#panelEl.querySelectorAll('.info-content').forEach(el => {
      el.classList.toggle('active', el.dataset.id === dest.id);
    });

    // 3. Itinerario
    this.#panelEl.querySelectorAll('.itinerary-content').forEach(el => {
      el.classList.toggle('active', el.dataset.id === dest.id);
    });

    // 4. Stats
    if (this.#statDuration) this.#statDuration.textContent = dest.duration;
    if (this.#statPrice)    this.#statPrice.textContent    = dest.price;

    // 5. CSS color vars globales
    document.documentElement.style.setProperty('--accent-color', dest.color);
    document.documentElement.style.setProperty('--accent-glow',  dest.glow);

    // 6. GSAP Animations
    this.#animateTransition(dest.id);
  }

  // ─── GSAP Animations ───────────────────────────────────────────────────

  #animateTransition(destId) {
    const activeContent = this.#panelEl.querySelector(`.info-content[data-id="${destId}"]`);
    const activeItinerary = this.#panelEl.querySelector(`.itinerary-content[data-id="${destId}"]`);
    if (!activeContent || typeof gsap === 'undefined') return;

    const duration = this.#isFirstRender ? 0.8 : 0.5;
    const ease = 'power3.out';

    // Animate info-content children: tag, title, text, services
    const tag = activeContent.querySelector('.region-tag');
    const title = activeContent.querySelector('.destination-title');
    const text = activeContent.querySelector('.destination-text');
    const serviceItems = activeContent.querySelectorAll('.services-block li');

    gsap.fromTo(tag,
      { opacity: 0, x: -15 },
      { opacity: 1, x: 0, duration: duration * 0.6, ease }
    );
    gsap.fromTo(title,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration, ease, delay: 0.05 }
    );
    gsap.fromTo(text,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: duration * 0.9, ease, delay: 0.1 }
    );
    if (serviceItems.length) {
      gsap.fromTo(serviceItems,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease, stagger: 0.04, delay: 0.15 }
      );
    }

    // Animate stats
    const statsWrapper = this.#panelEl.querySelector('.destination-stats-wrapper');
    if (statsWrapper) {
      gsap.fromTo(statsWrapper,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease, delay: 0.2 }
      );
    }

    // Animate itinerary steps
    if (activeItinerary) {
      const steps = activeItinerary.querySelectorAll('.timeline-step');
      gsap.fromTo(steps,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.45, ease, stagger: 0.08, delay: 0.1 }
      );
    }

    this.#isFirstRender = false;
  }

  // ─── HTML Builder ────────────────────────────────────────────────────────

  #buildHTML() {
    return `
      <!-- Columna izquierda: descripción + servicios -->
      <div class="panel-left">
        ${DESTINATIONS.map(d => this.#buildContentBlock(d)).join('')}

        <!-- Stats y CTA -->
        <div class="destination-stats-wrapper">
          <div class="destination-stats">
            <div class="stat-item">
              <span class="stat-val" id="stat-duration">–</span>
              <span class="stat-lbl">Duración</span>
            </div>
            <div class="stat-item">
              <span class="stat-val" id="stat-price">–</span>
              <span class="stat-lbl">Tarifa Privada</span>
            </div>
          </div>
          <a href="#contacto" class="booking-btn">
            <span>SOLICITAR ITINERARIO PERSONALIZADO</span>
            <svg viewBox="0 0 24 24" width="18" height="18" class="arrow-icon" aria-hidden="true">
              <path fill="currentColor" d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
            </svg>
          </a>
        </div>
      </div>

      <!-- Columna derecha: imagen + itinerario -->
      <div class="panel-right">
        <div class="destination-image-container">
          ${DESTINATIONS.map(d => d.itinerary.map((step, index) => `
            <picture class="dest-preview" data-id="${d.id}" data-day="${index}">
              <source srcset="${step.image.replace('.png', '.webp')}" type="image/webp">
              <img src="${step.image}" alt="${d.name} - ${step.day}" loading="lazy">
            </picture>
          `).join('')).join('')}
        </div>
        <div class="itinerary-container">
          <h4 class="itinerary-title">ITINERARIO SUGERIDO</h4>
          <div class="itinerary-timeline">
            ${DESTINATIONS.map(d => this.#buildItinerary(d)).join('')}
          </div>
        </div>
      </div>
    `;
  }

  #buildContentBlock(dest) {
    return `
      <div class="info-content" data-id="${dest.id}">
        <span class="region-tag">${dest.tag}</span>
        <h3 class="destination-title">${dest.title}</h3>
        <p class="destination-text">${dest.description}</p>
        <div class="services-container">
          ${this.#buildServices(dest.included, 'included')}
          ${this.#buildServices(dest.excluded, 'excluded')}
        </div>
      </div>`;
  }

  #buildServices(items, type) {
    const icon  = type === 'included' ? SVG_CHECK : SVG_CROSS;
    const label = type === 'included' ? 'SERVICIOS INCLUIDOS' : 'NO INCLUIDO';
    return `
      <div class="services-block ${type}">
        <h4>${label}</h4>
        <ul>${items.map(i => `<li>${icon}<span>${i}</span></li>`).join('')}</ul>
      </div>`;
  }

  #buildItinerary(dest) {
    return `
      <div class="itinerary-content" data-id="${dest.id}">
        ${dest.itinerary.map((s, index) => `
          <div class="timeline-step" data-dest-id="${dest.id}" data-day="${index}" style="cursor: pointer;">
            <span class="step-day">${s.day}</span>
            <div class="step-details">
              <h5>${s.title}</h5>
              <p>${s.desc}</p>
            </div>
          </div>`).join('')}
      </div>`;
  }
}
