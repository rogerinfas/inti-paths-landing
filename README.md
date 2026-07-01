# Inti Paths - Agencia de Viajes de Lujo en Perú

Portal web inmersivo interactivo diseñado para una agencia de viajes premium en Perú. Cuenta con un sistema interactivo de partículas WebGL que reacciona a los movimientos del mouse y al viento, y un motor de síntesis de audio procedural.

## Características

- **WebGL Particles**: Sistema de partículas interactivo en 3D que dibuja las formas icónicas de los destinos (Machu Picchu, Líneas de Nazca, Río Amazonas y Lago Titicaca).
- **Audio Procedural**: Sonidos ambientales generados en tiempo real usando la API de Web Audio (sin archivos de audio pesados).
- **Carrusel de Itinerario**: Transiciones cinemáticas fluidas con imágenes temáticas por cada día del itinerario al pasar el mouse.
- **Arquitectura Modular**: Frontend estructurado con ES Modules nativos para escalabilidad y fácil migración a frameworks como React o Next.js.

## Estructura de Carpetas

```text
├── index.html
├── assets/
│   └── images/
├── lib/
│   ├── three.min.js
│   └── gsap.min.js
└── src/
    ├── data/
    ├── core/
    ├── components/
    ├── webgl/
    └── main.js
```

## Ejecución Local

Puedes levantar un servidor web simple en el directorio raíz:

```bash
# Con Python
python3 -m http.server 8080
```
Abre `http://localhost:8080` en tu navegador.
