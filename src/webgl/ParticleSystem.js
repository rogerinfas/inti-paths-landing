/**
 * ParticleSystem.js — Motor de partículas WebGL (THREE.js) como clase ES Module.
 * Se suscribe al EventBus para reaccionar a cambios de destino y viento
 * sin acoplarse directamente a ningún componente de UI.
 *
 * @module webgl/ParticleSystem
 */
import { bus } from '../core/EventBus.js';

export class ParticleSystem {
  // ─── Constantes ───────────────────────────────────────────────────────────
  static PARTICLE_COUNT = 8000;

  // ─── Propiedades privadas ─────────────────────────────────────────────────
  #scene; #camera; #renderer;
  #geometry; #material; #points;

  #positions = {};  // { id: Float32Array }
  #colors    = {};  // { id: Float32Array }

  #activeId      = 'machu_picchu';
  #windStrength  = 0.1;
  #time          = 0;

  #mouse       = { x: -999, y: -999 };
  #targetMouse = { x: -999, y: -999 };
  #particleOffsets;

  // ─── Bootstrap ────────────────────────────────────────────────────────────

  mount(canvasEl) {
    this.#setupThree(canvasEl);
    this.#generateAllTargets();
    this.#buildPoints();
    this.#bindEvents();
    this.#animate();
    return this;
  }

  // ─── THREE.js Setup ───────────────────────────────────────────────────────

  #setupThree(canvasEl) {
    this.#scene = new THREE.Scene();
    this.#scene.fog = new THREE.FogExp2(0x0c0a08, 0.04);

    this.#camera = new THREE.PerspectiveCamera(
      60, window.innerWidth / window.innerHeight, 0.1, 100,
    );
    this.#camera.position.z = 15;

    this.#renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: false });
    this.#renderer.setSize(window.innerWidth, window.innerHeight);
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.#renderer.setClearColor(this.#scene.fog.color, 1);
  }

  #buildPoints() {
    const N = ParticleSystem.PARTICLE_COUNT;
    this.#particleOffsets = new Float32Array(N);
    for (let i = 0; i < N; i++) this.#particleOffsets[i] = Math.random() * Math.PI * 2;

    this.#geometry = new THREE.BufferGeometry();
    this.#geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.#positions.machu_picchu), 3));
    this.#geometry.setAttribute('color',    new THREE.BufferAttribute(new Float32Array(this.#colors.machu_picchu),    3));

    this.#material = new THREE.PointsMaterial({
      size: 0.16,
      map: this.#createGlowTexture(),
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.#points = new THREE.Points(this.#geometry, this.#material);
    this.#scene.add(this.#points);
  }

  #createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0,   'rgba(255,255,255,1)');
    grad.addColorStop(0.2, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.15)');
    grad.addColorStop(1,   'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  // ─── EventBus Bindings ────────────────────────────────────────────────────

  #bindEvents() {
    bus.on('state:destination', dest => this.#morphTo(dest.id));
    bus.on('state:wind',        val  => { this.#windStrength = val; });

    window.addEventListener('resize', () => {
      this.#camera.aspect = window.innerWidth / window.innerHeight;
      this.#camera.updateProjectionMatrix();
      this.#renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('mousemove', e => {
      this.#targetMouse.x =  (e.clientX / window.innerWidth)  * 2 - 1;
      this.#targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
  }

  // ─── Animation Loop ───────────────────────────────────────────────────────

  #animate() {
    requestAnimationFrame(() => this.#animate());
    this.#time += 0.004;

    this.#mouse.x += (this.#targetMouse.x - this.#mouse.x) * 0.08;
    this.#mouse.y += (this.#targetMouse.y - this.#mouse.y) * 0.08;

    const N          = ParticleSystem.PARTICLE_COUNT;
    const posAttr    = this.#geometry.attributes.position;
    const colAttr    = this.#geometry.attributes.color;
    const pos        = posAttr.array;
    const col        = colAttr.array;
    const targetPos  = this.#positions[this.#activeId];
    const targetCol  = this.#colors[this.#activeId];
    const windScale  = this.#windStrength * 0.28;
    const mx         = this.#mouse.x * 12;
    const my         = this.#mouse.y * 7;

    for (let i = 0; i < N; i++) {
      const idx = i * 3;
      const off = this.#particleOffsets[i];

      // Morphing suave hacia posición objetivo
      let cx = pos[idx]     + (targetPos[idx]     - pos[idx])     * 0.035;
      let cy = pos[idx + 1] + (targetPos[idx + 1] - pos[idx + 1]) * 0.035;
      let cz = pos[idx + 2] + (targetPos[idx + 2] - pos[idx + 2]) * 0.035;

      // Viento ondulante
      cx += Math.sin(this.#time * 2.5 + off) * windScale;
      cy += Math.cos(this.#time * 2.0 + off) * windScale;
      cz += Math.sin(this.#time * 1.2 + off) * windScale;

      // Repulsión por mouse
      const dx = cx - mx, dy = cy - my, dz = cz;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq < 17.64) { // influenceRadius² = 4.2²
        const dist  = Math.sqrt(distSq);
        const force = (1.0 - dist / 4.2) * 0.75;
        cx += (dx / dist) * force;
        cy += (dy / dist) * force;
        cz += (dz / dist) * force;
      }

      pos[idx] = cx; pos[idx + 1] = cy; pos[idx + 2] = cz;

      // Color interpolation
      col[idx]     += (targetCol[idx]     - col[idx])     * 0.05;
      col[idx + 1] += (targetCol[idx + 1] - col[idx + 1]) * 0.05;
      col[idx + 2] += (targetCol[idx + 2] - col[idx + 2]) * 0.05;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    this.#points.rotation.y =  this.#mouse.x * 0.08;
    this.#points.rotation.x = -this.#mouse.y * 0.05;
    this.#renderer.render(this.#scene, this.#camera);
  }

  #morphTo(id) {
    if (this.#positions[id]) this.#activeId = id;
  }

  // ─── Geometry Generators ──────────────────────────────────────────────────

  #generateAllTargets() {
    const N = ParticleSystem.PARTICLE_COUNT;
    ['machu_picchu', 'nazca', 'amazonas', 'titicaca'].forEach(id => {
      this.#positions[id] = new Float32Array(N * 3);
      this.#colors[id]    = new Float32Array(N * 3);
    });

    this.#genMachuPicchu();
    this.#genNazca();
    this.#genAmazonas();
    this.#genTiticaca();
  }

  // Helper de color con ruido
  #rgb(arr, idx, r, g, b, noise = 0.08) {
    const n = () => (Math.random() - 0.5) * noise;
    arr[idx]     = Math.min(1, Math.max(0, r + n()));
    arr[idx + 1] = Math.min(1, Math.max(0, g + n()));
    arr[idx + 2] = Math.min(1, Math.max(0, b + n()));
  }

  #genMachuPicchu() {
    const N = ParticleSystem.PARTICLE_COUNT;
    const pos = this.#positions.machu_picchu;
    const col = this.#colors.machu_picchu;
    let pi = 0;

    // Sol Inti
    for (let i = 0; i < 1500; i++, pi++) {
      const u = Math.random(), v = Math.random();
      const theta = u * 2 * Math.PI, phi = Math.acos(2 * v - 1);
      const r = Math.random() < 0.3 ? 1.5 + Math.random() * 2.0 : 1.5;
      pos[pi*3]   = r * Math.sin(phi) * Math.cos(theta) - 5;
      pos[pi*3+1] = r * Math.sin(phi) * Math.sin(theta) + 4;
      pos[pi*3+2] = r * Math.cos(phi) - 3;
      this.#rgb(col, pi*3, 1.0, 0.75 + Math.random() * 0.15, 0.2, 0.05);
    }

    // Montaña Huayna Picchu
    for (let i = 0; i < 3000; i++, pi++) {
      const h = Math.random();
      const radius = (1.0 - h) * 3.5;
      const angle  = Math.random() * Math.PI * 2;
      pos[pi*3]   = 3.2 + Math.cos(angle) * radius * (0.8 + Math.random() * 0.4);
      pos[pi*3+1] = -4 + h * 8.5;
      pos[pi*3+2] = Math.sin(angle) * radius * 0.8 - 1.0;
      this.#rgb(col, pi*3, 0.2 + h*0.1, 0.45 + (1-h)*0.15, 0.22 + h*0.05);
    }

    // Terrazas Inca (5 niveles)
    const terracePPT = Math.floor((N - pi) / 5);
    for (let tier = 0; tier < 5; tier++) {
      const tierY = -4 + tier * 0.75;
      const maxX  = -1 - tier * 1.2;
      for (let i = 0; i < terracePPT && pi < N; i++, pi++) {
        const t = i / (terracePPT - 1);
        pos[pi*3]   = -10 + t * (maxX + 10);
        pos[pi*3+1] = tierY + (Math.random() - 0.5) * 0.15;
        pos[pi*3+2] = (Math.random() - 0.5) * 3 - 0.5;
        Math.random() < 0.4
          ? this.#rgb(col, pi*3, 0.85, 0.65, 0.15, 0.05)
          : this.#rgb(col, pi*3, 0.15, 0.5, 0.2, 0.05);
      }
    }

    // Relleno
    for (; pi < N; pi++) {
      pos[pi*3] = -6 + Math.random()*4; pos[pi*3+1] = -3 + Math.random()*2; pos[pi*3+2] = -1;
      this.#rgb(col, pi*3, 0.15, 0.5, 0.2);
    }
  }

  #genNazca() {
    const N = ParticleSystem.PARTICLE_COUNT;
    const pos = this.#positions.nazca;
    const col = this.#colors.nazca;
    let pi = 0;

    // Colibrí (segmentos)
    const segs = [
      [[0,1.8],[0,4.8]], [[0,1.8],[0,0.8]],
      [[0,0.8],[-3.8,2.5]], [[-3.8,2.5],[-3.5,2.1]], [[-3.5,2.1],[-0.2,0.5]],
      [[-0.2,0.5],[-3.2,1.7]], [[-3.2,1.7],[-2.9,1.3]], [[-2.9,1.3],[-0.3,0.2]],
      [[-0.3,0.2],[-2.6,0.9]], [[-2.6,0.9],[-2.3,0.5]], [[-2.3,0.5],[-0.4,-0.2]],
      [[0,0.8],[3.8,2.5]], [[3.8,2.5],[3.5,2.1]], [[3.5,2.1],[0.2,0.5]],
      [[0.2,0.5],[3.2,1.7]], [[3.2,1.7],[2.9,1.3]], [[2.9,1.3],[0.3,0.2]],
      [[0.3,0.2],[2.6,0.9]], [[2.6,0.9],[2.3,0.5]], [[2.3,0.5],[0.4,-0.2]],
      [[0,-0.2],[0,-2.0]],
      [[0,-2.0],[-1.5,-3.8]], [[-1.5,-3.8],[-0.8,-4.0]], [[-0.8,-4.0],[0,-2.0]],
      [[0,-2.0],[1.5,-3.8]], [[1.5,-3.8],[0.8,-4.0]], [[0.8,-4.0],[0,-2.0]],
    ];
    const pps = Math.floor(2500 / segs.length);
    segs.forEach(([p1, p2]) => {
      for (let i = 0; i < pps && pi < N; i++, pi++) {
        const t = i / (pps - 1);
        const w = Math.sin(t * 15) * 0.03;
        pos[pi*3]   = p1[0] + (p2[0]-p1[0])*t + w;
        pos[pi*3+1] = p1[1] + (p2[1]-p1[1])*t + w;
        pos[pi*3+2] = (Math.random() - 0.5) * 0.1;
        this.#rgb(col, pi*3, 1.0, 0.95, 0.8, 0.02);
      }
    });

    // Pistas
    [[-12,-4,12,-2],[-10,5,8,-5],[-8,-6,10,6]].forEach(([sx,sy,ex,ey]) => {
      const ppl = Math.floor(1200 / 3);
      for (let i = 0; i < ppl && pi < N; i++, pi++) {
        const t = i / (ppl - 1);
        pos[pi*3]   = sx + (ex-sx)*t; pos[pi*3+1] = sy + (ey-sy)*t; pos[pi*3+2] = -0.1;
        this.#rgb(col, pi*3, 0.95, 0.8, 0.6, 0.05);
      }
    });

    // Arena de fondo
    const rem  = N - pi;
    const cols = Math.floor(Math.sqrt(rem));
    const rows = Math.floor(rem / cols);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols && pi < N; c++, pi++) {
        const u = (c/(cols-1))*2-1, v = (r/(rows-1))*2-1;
        pos[pi*3]   = u*15; pos[pi*3+1] = v*8-2.5;
        pos[pi*3+2] = Math.sin(u*4+v*2)*0.8 - 3.5;
        this.#rgb(col, pi*3, 0.85+(v+1)/2*0.1, 0.55, 0.3);
      }
    }
    for (; pi < N; pi++) {
      pos[pi*3]=(Math.random()-0.5)*32; pos[pi*3+1]=(Math.random()-0.5)*16-3; pos[pi*3+2]=-4;
      this.#rgb(col, pi*3, 0.85, 0.55, 0.3);
    }
  }

  #genAmazonas() {
    const N = ParticleSystem.PARTICLE_COUNT;
    const pos = this.#positions.amazonas;
    const col = this.#colors.amazonas;
    let pi = 0;

    // Río
    for (let i = 0; i < 4000; i++, pi++) {
      const t = i / 3999;
      const x = -15 + t*30;
      const y = Math.sin(x*0.4)*Math.cos(x*0.15)*2.8 - 1.5;
      const w = (1.8 + Math.sin(x*0.2)*0.4) * (Math.random()-0.5);
      pos[pi*3]=x; pos[pi*3+1]=y+w; pos[pi*3+2]=-1.2+(Math.random()-0.5)*0.1;
      Math.random() < 0.2
        ? this.#rgb(col, pi*3, 1.0, 0.65, 0.3, 0.05)
        : this.#rgb(col, pi*3, 0.0, 0.55, 0.78, 0.05);
    }

    // Árboles
    const trees = Array.from({length:24}, () => {
      const tx = -14 + Math.random()*28;
      const ry = Math.sin(tx*0.4)*Math.cos(tx*0.15)*2.8-1.5;
      const side = Math.random()<0.5 ? 1 : -1;
      return { x:tx, y:ry+side*(2.8+Math.random()*3.5), r:1.8+Math.random()*1.5 };
    });
    for (; pi < N; pi++) {
      const tr = trees[Math.floor(Math.random()*trees.length)];
      const u=Math.random(), v=Math.random();
      const theta=u*2*Math.PI, phi=Math.acos(2*v-1), r=Math.random()*tr.r;
      pos[pi*3]=tr.x+r*Math.sin(phi)*Math.cos(theta);
      pos[pi*3+1]=tr.y+r*Math.sin(phi)*Math.sin(theta);
      pos[pi*3+2]=r*Math.cos(phi)-1.8;
      this.#rgb(col, pi*3, 0.05, 0.45+Math.random()*0.25, 0.18, 0.05);
    }
  }

  #genTiticaca() {
    const N = ParticleSystem.PARTICLE_COUNT;
    const pos = this.#positions.titicaca;
    const col = this.#colors.titicaca;
    let pi = 0;

    // Isla 1
    for (let i = 0; i < 1200; i++, pi++) {
      const a=Math.random()*Math.PI*2, r=Math.random();
      pos[pi*3]=-4.5+Math.cos(a)*r*4.2; pos[pi*3+1]=-2.8+Math.sin(a)*r*1.5; pos[pi*3+2]=-1+(Math.random()-0.5)*0.15;
      this.#rgb(col, pi*3, 0.9, 0.72, 0.25, 0.08);
    }
    // Isla 2
    for (let i = 0; i < 1200; i++, pi++) {
      const a=Math.random()*Math.PI*2, r=Math.random();
      pos[pi*3]=4.5+Math.cos(a)*r*3.8; pos[pi*3+1]=-3.2+Math.sin(a)*r*1.3; pos[pi*3+2]=-1+(Math.random()-0.5)*0.15;
      this.#rgb(col, pi*3, 0.81, 0.65, 0.23, 0.08);
    }
    // Balsa de totora
    for (let i = 0; i < 900; i++, pi++) {
      const t=(i/900)*2-1;
      let px=t*2.8, py, pz;
      if (Math.random()<0.7) { py=-2.1+0.12*px*px; pz=-0.8+(Math.random()-0.5)*0.1; }
      else { px=(Math.random()-0.5)*0.2; py=-1.8+Math.random()*2.5; pz=-0.8; }
      pos[pi*3]=px; pos[pi*3+1]=py; pos[pi*3+2]=pz;
      Math.random()<0.15 ? this.#rgb(col, pi*3, 0.5, 0.35, 0.15, 0.05) : this.#rgb(col, pi*3, 0.95, 0.8, 0.3, 0.05);
    }
    // Agua
    const rem=N-pi, cols=Math.floor(Math.sqrt(rem)), rows=Math.floor(rem/cols);
    for (let r=0; r<rows; r++) {
      for (let c=0; c<cols && pi<N; c++, pi++) {
        const u=(c/(cols-1))*2-1, v=(r/(rows-1))*2-1;
        const x=u*16, y=v*6-2.8;
        const d1=Math.sqrt((x+4.5)**2+(y+2.8)**2), d2=Math.sqrt((x-4.5)**2+(y+3.2)**2);
        pos[pi*3]=x; pos[pi*3+1]=y; pos[pi*3+2]=Math.sin(d1*2)*0.2+Math.cos(d2*2)*0.2-2.8;
        this.#rgb(col, pi*3, 0.05+(v+1)/2*0.1, 0.3, 0.7);
      }
    }
    for (; pi<N; pi++) {
      pos[pi*3]=(Math.random()-0.5)*32; pos[pi*3+1]=(Math.random()-0.5)*12-3; pos[pi*3+2]=-3;
      this.#rgb(col, pi*3, 0.05, 0.3, 0.7);
    }
  }
}
