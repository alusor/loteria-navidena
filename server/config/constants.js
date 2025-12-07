const GAME_STATUS = {
  WAITING: 'WAITING',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  FINISHED: 'FINISHED'
};

// Patrones de victoria (posiciones del tablero 4x4)
// [0]  [1]  [2]  [3]
// [4]  [5]  [6]  [7]
// [8]  [9]  [10] [11]
// [12] [13] [14] [15]
const WIN_PATTERNS = {
  // Lineas horizontales
  ROW_1: [0, 1, 2, 3],
  ROW_2: [4, 5, 6, 7],
  ROW_3: [8, 9, 10, 11],
  ROW_4: [12, 13, 14, 15],

  // Lineas verticales
  COL_1: [0, 4, 8, 12],
  COL_2: [1, 5, 9, 13],
  COL_3: [2, 6, 10, 14],
  COL_4: [3, 7, 11, 15],

  // Diagonales
  DIAGONAL_1: [0, 5, 10, 15],
  DIAGONAL_2: [3, 6, 9, 12],

  // Cuatro esquinas
  CORNERS: [0, 3, 12, 15],

  // Centro (2x2)
  CENTER: [5, 6, 9, 10],

  // Tablero completo
  FULL_BOARD: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
};

// Todas las lineas posibles para el patron ANY_LINE
const ALL_LINES = [
  WIN_PATTERNS.ROW_1,
  WIN_PATTERNS.ROW_2,
  WIN_PATTERNS.ROW_3,
  WIN_PATTERNS.ROW_4,
  WIN_PATTERNS.COL_1,
  WIN_PATTERNS.COL_2,
  WIN_PATTERNS.COL_3,
  WIN_PATTERNS.COL_4,
  WIN_PATTERNS.DIAGONAL_1,
  WIN_PATTERNS.DIAGONAL_2
];

const CANTOR_SPEEDS = {
  SLOW: 8000,
  NORMAL: 5000,
  FAST: 3000,
  TURBO: 1500
};

const ROOM_SETTINGS = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 12,
  DEFAULT_MAX_PLAYERS: 8,
  ROOM_CODE_LENGTH: 6
};

const BOARD_SIZE = 16; // 4x4
const TOTAL_CARDS = 54;

module.exports = {
  GAME_STATUS,
  WIN_PATTERNS,
  ALL_LINES,
  CANTOR_SPEEDS,
  ROOM_SETTINGS,
  BOARD_SIZE,
  TOTAL_CARDS
};
