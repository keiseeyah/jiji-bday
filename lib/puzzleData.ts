export type Direction = 'across' | 'down';

export interface WordEntry {
  id: number;
  number: number;
  word: string;
  displayWord: string;
  clue: string;
  row: number;
  col: number;
  direction: Direction;
}

export interface CellData {
  isWhite: boolean;
  letter: string;
  number?: number;
  acrossId?: number;
  downId?: number;
}

export const GRID_SIZE = 15;

/**
 * Crossword layout (15×15 grid):
 *
 * Intersections verified:
 *  CONFETTI(down) ∩ CANDLES(across)   → N  at (3,2)
 *  CONFETTI(down) ∩ ESCAPEROOM(across) → E  at (5,2)
 *  BALLOONS(down) ∩ ESCAPEROOM(across) → O  at (5,10)
 *  EMERALD(down)  ∩ MAY(across)        → M  at (8,5)
 *  EMERALD(down)  ∩ BIRTHDAY(across)   → R  at (10,5)
 *  BIRTHDAY(across) ∩ HAPPY(down)      → H  at (10,7)
 *  HAPPY(down)    ∩ PRESENTS(across)   → P  at (12,7)
 *  PRESENTS(across) ∩ GEMINI(down)     → N  at (12,12)
 */
export const WORDS: WordEntry[] = [
  {
    id: 1, number: 1,
    word: 'BALLOONS', displayWord: 'BALLOONS',
    clue: 'Plastic or rubber filled with air, usually attached to a stick or a string',
    row: 0, col: 10, direction: 'down',
  },
  {
    id: 2, number: 2,
    word: 'CONFETTI', displayWord: 'CONFETTI',
    clue: 'Tiny pieces of colorful paper thrown in celebration',
    row: 1, col: 2, direction: 'down',
  },
  {
    id: 3, number: 3,
    word: 'CANDLES', displayWord: 'CANDLES',
    clue: 'You blow these out to make a wish',
    row: 3, col: 0, direction: 'across',
  },
  {
    id: 4, number: 4,
    word: 'ESCAPEROOM', displayWord: 'ESCAPE ROOM',
    clue: "What we're gonna do later (2 words)",
    row: 5, col: 2, direction: 'across',
  },
  {
    id: 5, number: 5,
    word: 'EMERALD', displayWord: 'EMERALD',
    clue: 'Your birthstone',
    row: 7, col: 5, direction: 'down',
  },
  {
    id: 6, number: 6,
    word: 'MAY', displayWord: 'MAY',
    clue: 'Your birth month',
    row: 8, col: 5, direction: 'across',
  },
  {
    id: 7, number: 7,
    word: 'GEMINI', displayWord: 'GEMINI',
    clue: 'Your zodiac sign',
    row: 8, col: 12, direction: 'down',
  },
  {
    id: 8, number: 8,
    word: 'BIRTHDAY', displayWord: 'BIRTHDAY',
    clue: 'Today is your ___!',
    row: 10, col: 3, direction: 'across',
  },
  {
    id: 9, number: 9,
    word: 'HAPPY', displayWord: 'HAPPY',
    clue: 'Opposite of sad',
    row: 10, col: 7, direction: 'down',
  },
  {
    id: 10, number: 10,
    word: 'PRESENTS', displayWord: 'PRESENTS',
    clue: 'Wrapped boxes, usually for events, sometimes topped with bows',
    row: 12, col: 7, direction: 'across',
  },
];

export function buildGrid(): CellData[][] {
  const grid: CellData[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({ isWhite: false, letter: '' }))
  );

  for (const entry of WORDS) {
    for (let i = 0; i < entry.word.length; i++) {
      const row = entry.direction === 'down' ? entry.row + i : entry.row;
      const col = entry.direction === 'across' ? entry.col + i : entry.col;
      const cell = grid[row][col];
      cell.isWhite = true;
      cell.letter = entry.word[i];
      if (entry.direction === 'across') {
        cell.acrossId = entry.id;
      } else {
        cell.downId = entry.id;
      }
    }
  }

  // Assign clue numbers to starting cells
  for (const entry of WORDS) {
    grid[entry.row][entry.col].number = entry.number;
  }

  return grid;
}

export const ACROSS_WORDS = WORDS.filter(w => w.direction === 'across').sort((a, b) => a.number - b.number);
export const DOWN_WORDS = WORDS.filter(w => w.direction === 'down').sort((a, b) => a.number - b.number);
