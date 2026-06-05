// =====================================================================
//  levels.js  —  Definición de niveles (datos, no lógica)
// ---------------------------------------------------------------------
//  Cada nivel es un objeto:
//    - name:     etiqueta mostrada en el banner y el HUD
//    - map:      cuadrícula lógica 13x9
//                0 = piso | 1 = pared | 2 = chatarra | 3 = salida
//    - monsters: posiciones [col, fila] donde aparece cada monstruo
//
//  La CUOTA de cada nivel NO se escribe a mano: se deduce contando las
//  piezas de chatarra (2) del mapa (ver countScrap). Así, editar el
//  mapa actualiza la cuota automáticamente y evita inconsistencias.
//
//  PROGRESIÓN (dificultad creciente):
//    Nivel 1 → 3 chatarra · 1 monstruo
//    Nivel 2 → 4 chatarra · 1 monstruo
//    Nivel 3 → 5 chatarra · 2 monstruos
//    Nivel 4 → 6 chatarra · 2 monstruos
//    Nivel 5 → 7 chatarra · 3 monstruos
//
//  DISEÑO SEGURO: en todos los mapas las filas impares (1,3,5,7) son
//  pasillos totalmente abiertos y la chatarra/salida/monstruos se
//  colocan sobre ellas. Esto garantiza que el nivel siempre sea
//  transitable y resoluble, sin importar el patrón de pilares de las
//  filas pares.
// =====================================================================

export const LEVELS = [
  // ---------------- NIVEL 1 — Cubierta de Carga ----------------
  {
    name: "Cubierta de Carga",
    monsters: [[11, 1]],
    map: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },

  // ---------------- NIVEL 2 — Sala de Máquinas ----------------
  {
    name: "Sala de Maquinas",
    monsters: [[11, 1]],
    map: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 1],
      [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
      [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },

  // ---------------- NIVEL 3 — Laberinto de Conductos ----------------
  {
    name: "Laberinto de Conductos",
    monsters: [[11, 1], [6, 5]],
    map: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
      [1, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 1],
      [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },

  // ---------------- NIVEL 4 — Bodega Colapsada ----------------
  {
    name: "Bodega Colapsada",
    monsters: [[11, 1], [6, 3]],
    map: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1],
      [1, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },

  // ---------------- NIVEL 5 — Núcleo de Reciclaje ----------------
  {
    name: "Nucleo de Reciclaje",
    monsters: [[11, 1], [11, 5], [6, 3]],
    map: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 1],
      [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1],
      [1, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 1],
      [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
      [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
];

export const TOTAL_LEVELS = LEVELS.length;

// Cuenta las piezas de chatarra (tile 2) de un mapa -> cuota del nivel.
export const countScrap = (map) =>
  map.reduce(
    (total, row) => total + row.filter((tile) => tile === 2).length,
    0
  );
