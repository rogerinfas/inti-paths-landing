/**
 * main.js — Bootstrap de la aplicación Inti Paths.
 * Único punto de entrada: instancia componentes y los conecta al DOM.
 * NO contiene lógica de negocio. Solo orquesta.
 *
 * @module main
 */
import { State }          from './core/State.js';
import { Sidebar }        from './components/Sidebar.js';
import { InfoPanel }      from './components/InfoPanel.js';
import { AudioEngine }    from './components/AudioEngine.js';
import { ParticleSystem } from './webgl/ParticleSystem.js';

// ─── Mouse wind ───────────────────────────────────────────────────────────────
let mouseVelocity = 0, lastX = 0, lastY = 0, lastT = 0;

function initMouseWind() {
  window.addEventListener('mousemove', e => {
    const now = performance.now();
    if (lastT) {
      const vel = Math.min(Math.hypot(e.clientX - lastX, e.clientY - lastY) / (now - lastT), 3.0);
      mouseVelocity += (vel - mouseVelocity) * 0.1;
      State.setWind(mouseVelocity * 0.3 + 0.05);
    }
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  });
}

// ─── App Init ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // 1. Componentes de UI
  new Sidebar(document.getElementById('sidebar-list')).mount();
  new InfoPanel(document.getElementById('info-panel')).mount();
  new AudioEngine().mount(document.getElementById('btn-audio'));

  // 2. Motor WebGL de partículas (requiere THREE.js cargado antes)
  new ParticleSystem().mount(document.getElementById('webgl-canvas'));

  // 3. Interacción de viento con el mouse
  initMouseWind();

  // 4. Activar destino inicial para sincronizar toda la UI
  State.setDestination(State.get().activeId);

  // 5. Menú hamburguesa (mobile)
  const btnMenu = document.getElementById('btn-menu');
  const navLinks = document.querySelector('.nav-links');
  if (btnMenu && navLinks) {
    btnMenu.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      btnMenu.classList.toggle('active', isOpen);
      btnMenu.setAttribute('aria-expanded', isOpen);
    });
    // Cerrar menú al hacer click en un enlace
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        btnMenu.classList.remove('active');
        btnMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }
});
