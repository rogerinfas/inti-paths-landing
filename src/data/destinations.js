/**
 * destinations.js — Fuente única de verdad para todos los destinos.
 * Para agregar un destino: añadir un objeto al array.
 * @module data/destinations
 */

export const DESTINATIONS = [
  {
    id: 'machu_picchu',
    num: '01',
    name: 'Machu Picchu',
    subtitle: 'Santuario Inca · Cusco',
    tag: 'Cultura & Arqueología',
    title: 'Santuario Sagrado de Machu Picchu',
    description:
      'Camina por las nubes en la legendaria ciudadela inca. Un viaje espiritual de lujo que combina traslados en el tren exclusivo Hiram Bingham, hospedaje boutique al borde del cañón y un guía privado para descubrir los misterios arqueológicos de los Andes.',
    color: '#d4af37',
    glow: 'rgba(212, 175, 55, 0.4)',
    duration: '5 Días / 4 Noches',
    price: 'Desde $2,400 USD',
    image: 'assets/images/machu_picchu.png',
    included: [
      'Tren de lujo Hiram Bingham (Ida/Vuelta)',
      'Alojamiento en Belmond Sanctuary Lodge',
      'Entradas VIP y guías privados locales',
      'Almuerzo gourmet en Tinkuy Restaurant',
    ],
    excluded: [
      'Vuelos internacionales a Lima',
      'Gastos personales y propinas',
    ],
    itinerary: [
      { day: 'DÍA 1', title: 'Recepción en Cusco & Valle Sagrado', desc: 'Bienvenida en el aeropuerto, traslado directo al Valle Sagrado a menor altitud. Aclimatación y cena gourmet en hotel boutique.', image: 'assets/images/machu_picchu_day1.png' },
      { day: 'DÍA 2', title: 'Tren Hiram Bingham & Tarde en Ciudadela', desc: 'Abordaje del tren de lujo con bar abierto. Tour arqueológico guiado privado en Machu Picchu al atardecer, sin multitudes.', image: 'assets/images/machu_picchu_day2.png' },
      { day: 'DÍA 3', title: 'Amanecer en Santuario & Retorno', desc: 'Oportunidad opcional de segundo ingreso al amanecer. Caminata guiada hacia la Puerta del Sol (Intipunku) y retorno en tren de lujo a Cusco.', image: 'assets/images/machu_picchu_day3.png' },
    ],
  },
  {
    id: 'nazca',
    num: '02',
    name: 'Líneas de Nazca',
    subtitle: 'Geoglifos Misteriosos · Ica',
    tag: 'Misterio & Aventura',
    title: 'Los Enigmas de las Líneas de Nazca',
    description:
      'Sobrevuela en avioneta privada los milenarios geoglifos trazados en las pampas de Nazca. Combina esta aventura con paseos en buggy privado por el oasis de la Huacachina y catas exclusivas de pisco artesanal en viñedos históricos.',
    color: '#d87a43',
    glow: 'rgba(216, 122, 67, 0.4)',
    duration: '3 Días / 2 Noches',
    price: 'Desde $1,800 USD',
    image: 'assets/images/nazca.png',
    included: [
      'Vuelo privado de sobrevuelo (35 min)',
      'Hospedaje en Viñas Queirolo con cata privada',
      'Traslados terrestres privados desde Lima',
      'Buggy y sandboarding en Huacachina',
    ],
    excluded: [
      'Impuesto de aeropuerto de Nazca (Tasa local)',
      'Cenas libres en Paracas',
    ],
    itinerary: [
      { day: 'DÍA 1', title: 'Lima a Ica & Descanso en Viñedo', desc: 'Traslado privado a Ica. Hospedaje en Hotel Viñas Queirolo. Tour vinícola exclusivo con cata y maridaje al atardecer.', image: 'assets/images/nazca_day1.png' },
      { day: 'DÍA 2', title: 'Sobrevuelo de Geoglifos & Dunas', desc: 'Vuelo privado de 35 minutos sobre las líneas de Nazca. Almuerzo y paseo privado en tubulares (buggies) con sandboarding en Huacachina.', image: 'assets/images/nazca_day2.png' },
      { day: 'DÍA 3', title: 'Islas Ballestas & Retorno', desc: 'Navegación en yate privado a las Islas Ballestas en Paracas para observar lobos marinos y pingüinos. Retorno privado a Lima.', image: 'assets/images/nazca_day3.png' },
    ],
  },
  {
    id: 'amazonas',
    num: '03',
    name: 'Río Amazonas',
    subtitle: 'Crucero de Selva · Iquitos',
    tag: 'Naturaleza & Selva',
    title: 'Inmersión en el Río Amazonas',
    description:
      'Navega por las aguas del Amazonas a bordo de un crucero boutique de cinco estrellas con suites de vidrio panorámicas. Explora la Reserva Pacaya Samiria, avista delfines rosados y duerme arrullado por el canto místico de la selva profunda.',
    color: '#1e8d53',
    glow: 'rgba(30, 141, 83, 0.4)',
    duration: '6 Días / 5 Noches',
    price: 'Desde $3,900 USD',
    image: 'assets/images/amazonas.png',
    included: [
      'Estadía todo incluido en suite de lujo',
      'Guías naturalistas certificados y botes auxiliares',
      'Traslados en Iquitos (Aeropuerto - Embarcadero)',
      'Equipamiento completo para excursiones fluviales',
    ],
    excluded: [
      'Vuelos domésticos Lima - Iquitos',
      'Propinas sugeridas al personal del crucero',
    ],
    itinerary: [
      { day: 'DÍA 1', title: 'Embarque en Iquitos', desc: 'Vuelo a Iquitos, traslado al puerto y abordaje del crucero boutique de 5 estrellas. Cóctel de bienvenida e inicio de navegación por el Amazonas.', image: 'assets/images/amazonas_day1.png' },
      { day: 'DÍA 2', title: 'Reserva Pacaya Samiria & Delfines', desc: 'Excursión matutina en botes auxiliares para buscar delfines rosados y aves exóticas. Caminata guiada nocturna en selva virgen.', image: 'assets/images/amazonas_day2.png' },
      { day: 'DÍA 3', title: 'Pesca de Pirañas & Visita local', desc: 'Actividad recreativa de pesca de pirañas en río Ucayali. Visita a comunidad nativa para conocer sus costumbres medicinales ancestrales.', image: 'assets/images/amazonas_day3.png' },
    ],
  },
  {
    id: 'titicaca',
    num: '04',
    name: 'Lago Titicaca',
    subtitle: 'Islas Flotantes · Puno',
    tag: 'Misticismo & Tradición',
    title: 'Misticismo en el Lago Titicaca',
    description:
      'Navega por el lago navegable más alto del mundo. Descubre las islas flotantes de los Uros y la isla de Taquile, hospedándote en un hotel de lujo privado situado en una península exclusiva con vistas de 360 grados al horizonte azul andino.',
    color: '#237bbd',
    glow: 'rgba(35, 123, 189, 0.4)',
    duration: '4 Días / 3 Noches',
    price: 'Desde $2,100 USD',
    image: 'assets/images/titicaca.png',
    included: [
      'Hospedaje en Titilaka Luxury Lodge Relais & Châteaux',
      'Excursiones y lanchas privadas rápidas',
      'Todas las comidas y degustaciones de vino local',
      'Traslados Juliaca - Península de Titilaka',
    ],
    excluded: [
      'Vuelos domésticos a Juliaca (Puno)',
      'Tratamientos de spa o bebidas importadas',
    ],
    itinerary: [
      { day: 'DÍA 1', title: 'Arribo a Puno & Descanso en Península', desc: 'Traslado privado desde aeropuerto de Juliaca hasta el exclusivo hotel Titilaka. Tarde libre de relajación o canotaje en muelles privados.', image: 'assets/images/titicaca_day1.png' },
      { day: 'DÍA 2', title: 'Islas Uros & Taquile', desc: 'Navegación privada a bordo de lancha rápida. Visita a los comuneros de las islas flotantes de Uros y caminata en la isla de Taquile.', image: 'assets/images/titicaca_day2.png' },
      { day: 'DÍA 3', title: 'Cultura Aymara & Atardecer Andino', desc: 'Visita a las chullpas arqueológicas de Sillustani o caminatas por el sendero Aymara. Cena de gala frente a la fogata del lago.', image: 'assets/images/titicaca_day3.png' },
    ],
  },
];
