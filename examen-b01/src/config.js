// =====================================================================
//  config.js  —  Constantes globales y datos del mundo
// ---------------------------------------------------------------------
//  Centraliza la configuración del juego para que las escenas no
//  repitan números mágicos. Cualquier ajuste de balance (velocidades,
//  cuota, tamaño de celda) o de mapa se hace aquí.
// =====================================================================

// ---- Parámetros de juego ----
export const TILE = 64; // tamaño en pantalla de cada celda (los PNG son 8x8 escalados)
export const PLAYER_SPEED = 200; // velocidad del jugador (px/s)
export const MONSTER_SPEED = 70; // velocidad del monstruo (lento, IA de persecución)
export const TOTAL_SCRAP = 5; // cuota de chatarra necesaria para escapar

// ---------------------------------------------------------------------
//  MAPA LÓGICO (array 2D)
//  0 = piso | 1 = pared (colisión) | 2 = chatarra | 3 = salida
//  13 columnas x 9 filas  ->  832 x 576 px
// ---------------------------------------------------------------------
export const MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 3, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const MAP_COLS = MAP[0].length;
export const MAP_ROWS = MAP.length;
export const WORLD_W = MAP_COLS * TILE;
export const WORLD_H = MAP_ROWS * TILE;

// ---- Paleta "terminal espacial" reutilizable en la UI ----
export const COLORS = {
  green: "#00ff66",
  greenSoft: "#7CFC9A",
  red: "#ff3b3b",
  gray: "#cccccc",
  black: "#000000",
};

export const FONT = "Courier New, monospace";

// Utilidad: centro en píxeles de una celda (col, fila)
export const cellCenter = (col, row) => ({
  x: col * TILE + TILE / 2,
  y: row * TILE + TILE / 2,
});
