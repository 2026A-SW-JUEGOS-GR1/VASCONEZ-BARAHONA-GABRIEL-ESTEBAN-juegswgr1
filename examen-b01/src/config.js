// =====================================================================
//  config.js  —  Constantes globales y datos del mundo
// ---------------------------------------------------------------------
//  Centraliza la configuración del juego para que las escenas no
//  repitan números mágicos. El balance (velocidades, tamaño de celda)
//  vive aquí; el diseño de cada nivel vive en levels.js.
// ---------------------------------------------------------------------
//  NOTA: Todos los niveles comparten la misma cuadrícula (GRID_COLS x
//  GRID_ROWS) para que los límites del mundo, la cámara y la física no
//  cambien entre niveles. Solo varían el contenido del mapa, la
//  cantidad de chatarra y el número de monstruos.
// =====================================================================

// ---- Parámetros de juego ----
export const TILE = 64; // tamaño en pantalla de cada celda (los PNG son 8x8 escalados)
export const PLAYER_SPEED = 200; // velocidad del jugador (px/s)
export const MONSTER_SPEED = 70; // velocidad base del monstruo (IA de persecución)

// ---- Dimensiones de la cuadrícula (constantes para todos los niveles) ----
export const GRID_COLS = 13; // 13 columnas
export const GRID_ROWS = 9; //  9 filas
export const WORLD_W = GRID_COLS * TILE; // 832 px
export const WORLD_H = GRID_ROWS * TILE; // 576 px

// ---- Celda de aparición del jugador (abierta en todos los mapas) ----
export const PLAYER_START_COL = 1;
export const PLAYER_START_ROW = 1;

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
