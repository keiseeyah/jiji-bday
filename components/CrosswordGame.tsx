'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  WORDS,
  buildGrid,
  GRID_SIZE,
  type Direction,
  type WordEntry,
} from '@/lib/puzzleData';
import CrosswordGrid from './CrosswordGrid';
import CluePanel from './CluePanel';
import WinModal from './WinModal';

const GRID_DATA = buildGrid();

export default function CrosswordGame() {
  const [userInput, setUserInput] = useState<Record<string, string>>({});
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [checkedCells, setCheckedCells] = useState<Record<string, 'correct' | 'incorrect'>>({});
  const [revealedCells, setRevealedCells] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedCell) {
      hiddenInputRef.current?.focus();
    }
  }, [selectedCell]);

  // ─── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const startTimer = useCallback(() => {
    if (!timerRunning && !isComplete) setTimerRunning(true);
  }, [timerRunning, isComplete]);

  // ─── Word / Cell Helpers ──────────────────────────────────────────────────
  const getWordForCell = useCallback((row: number, col: number, dir: Direction): WordEntry | undefined => {
    return WORDS.find(w => {
      if (w.direction !== dir) return false;
      if (dir === 'across') return w.row === row && col >= w.col && col < w.col + w.word.length;
      return w.col === col && row >= w.row && row < w.row + w.word.length;
    });
  }, []);

  const getActiveWord = useCallback((): WordEntry | undefined => {
    if (!selectedCell) return undefined;
    return getWordForCell(selectedCell.row, selectedCell.col, direction);
  }, [selectedCell, direction, getWordForCell]);

  const isInActiveWord = useCallback((row: number, col: number): boolean => {
    const word = getActiveWord();
    if (!word) return false;
    if (word.direction === 'across') {
      return row === word.row && col >= word.col && col < word.col + word.word.length;
    }
    return col === word.col && row >= word.row && row < word.row + word.word.length;
  }, [getActiveWord]);

  const getNextCell = useCallback((row: number, col: number): { row: number; col: number } | null => {
    const word = getWordForCell(row, col, direction);
    if (!word) return null;
    if (direction === 'across' && col + 1 < word.col + word.word.length) return { row, col: col + 1 };
    if (direction === 'down' && row + 1 < word.row + word.word.length) return { row: row + 1, col };
    return null;
  }, [direction, getWordForCell]);

  const getPrevCell = useCallback((row: number, col: number): { row: number; col: number } | null => {
    const word = getWordForCell(row, col, direction);
    if (!word) return null;
    if (direction === 'across' && col - 1 >= word.col) return { row, col: col - 1 };
    if (direction === 'down' && row - 1 >= word.row) return { row: row - 1, col };
    return null;
  }, [direction, getWordForCell]);

  // ─── Completion Check ─────────────────────────────────────────────────────
  const checkCompletion = useCallback((input: Record<string, string>, revealed: Set<string>) => {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = GRID_DATA[r][c];
        if (!cell.isWhite) continue;
        const key = `${r},${c}`;
        const letter = revealed.has(key) ? cell.letter : (input[key] ?? '');
        if (letter !== cell.letter) return;
      }
    }
    setIsComplete(true);
    setTimerRunning(false);
  }, []);

  // ─── Cell Click ───────────────────────────────────────────────────────────
  const handleCellClick = useCallback((row: number, col: number) => {
    const cell = GRID_DATA[row][col];
    if (!cell.isWhite) return;
    startTimer();

    if (selectedCell?.row === row && selectedCell?.col === col) {
      // Toggle direction when same cell clicked
      if (cell.acrossId && cell.downId) {
        setDirection(d => d === 'across' ? 'down' : 'across');
      }
    } else {
      setSelectedCell({ row, col });
      // Auto-pick direction based on availability
      if (cell.acrossId && !cell.downId) setDirection('across');
      else if (!cell.acrossId && cell.downId) setDirection('down');
      // else keep current direction (both available)
    }
  }, [selectedCell, startTimer]);

  // ─── Typing Logic ─────────────────────────────────────────────────────────
  const typeLetter = useCallback((char: string) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const upper = char.toUpperCase();
    startTimer();
    const cellKey = `${row},${col}`;

    if (!revealedCells.has(cellKey)) {
      const newInput = { ...userInput, [cellKey]: upper };
      setUserInput(newInput);
      setCheckedCells(prev => { const n = { ...prev }; delete n[cellKey]; return n; });
      // Advance to next unfilled cell in word
      let next = getNextCell(row, col);
      // Skip already-filled cells to continue forward flow
      while (next && newInput[`${next.row},${next.col}`]) {
        const further = getNextCell(next.row, next.col);
        if (!further) break;
        next = further;
      }
      if (next) setSelectedCell(next);
      checkCompletion(newInput, revealedCells);
    }
  }, [selectedCell, userInput, revealedCells, startTimer, getNextCell, checkCompletion]);

  const pressBackspace = useCallback(() => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const cellKey = `${row},${col}`;
    if (!revealedCells.has(cellKey) && userInput[cellKey]) {
      const newInput = { ...userInput };
      delete newInput[cellKey];
      setUserInput(newInput);
      setCheckedCells(prev => { const n = { ...prev }; delete n[cellKey]; return n; });
    } else {
      const prev = getPrevCell(row, col);
      if (prev) {
        setSelectedCell(prev);
        const prevKey = `${prev.row},${prev.col}`;
        if (!revealedCells.has(prevKey)) {
          const newInput = { ...userInput };
          delete newInput[prevKey];
          setUserInput(newInput);
          setCheckedCells(c => { const n = { ...c }; delete n[prevKey]; return n; });
        }
      }
    }
  }, [selectedCell, userInput, revealedCells, getPrevCell]);

  // ─── Keyboard Handler ─────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const key = e.key;
    const upper = key.toUpperCase();

    if (upper.length === 1 && upper >= 'A' && upper <= 'Z') {
      e.preventDefault();
      typeLetter(upper);
    } else if (key === 'Backspace') {
      e.preventDefault();
      pressBackspace();
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      if (direction === 'across') {
        const next = getNextCell(row, col);
        if (next) setSelectedCell(next);
      } else {
        const cell = GRID_DATA[row][col];
        if (cell.acrossId) setDirection('across');
      }

    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      if (direction === 'across') {
        const prev = getPrevCell(row, col);
        if (prev) setSelectedCell(prev);
      } else {
        const cell = GRID_DATA[row][col];
        if (cell.acrossId) setDirection('across');
      }

    } else if (key === 'ArrowDown') {
      e.preventDefault();
      if (direction === 'down') {
        const next = getNextCell(row, col);
        if (next) setSelectedCell(next);
      } else {
        const cell = GRID_DATA[row][col];
        if (cell.downId) setDirection('down');
      }

    } else if (key === 'ArrowUp') {
      e.preventDefault();
      if (direction === 'down') {
        const prev = getPrevCell(row, col);
        if (prev) setSelectedCell(prev);
      } else {
        const cell = GRID_DATA[row][col];
        if (cell.downId) setDirection('down');
      }

    } else if (key === 'Tab') {
      e.preventDefault();
      const sorted = [...WORDS].sort((a, b) => a.number - b.number);
      const current = getActiveWord();
      if (current) {
        const idx = sorted.findIndex(w => w.id === current.id);
        const next = sorted[e.shiftKey ? (idx - 1 + sorted.length) % sorted.length : (idx + 1) % sorted.length];
        setSelectedCell({ row: next.row, col: next.col });
        setDirection(next.direction);
      } else if (sorted.length) {
        setSelectedCell({ row: sorted[0].row, col: sorted[0].col });
        setDirection(sorted[0].direction);
      }

    } else if (key === 'Enter') {
      e.preventDefault();
      const cell = GRID_DATA[row][col];
      if (cell.acrossId && cell.downId) {
        setDirection(d => d === 'across' ? 'down' : 'across');
      }
    }
  }, [selectedCell, direction, getNextCell, getPrevCell, getActiveWord, typeLetter, pressBackspace]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // ─── Toolbar Actions ──────────────────────────────────────────────────────
  const handleCheck = useCallback(() => {
    const newChecked: Record<string, 'correct' | 'incorrect'> = {};
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = GRID_DATA[r][c];
        if (!cell.isWhite) continue;
        const key = `${r},${c}`;
        if (userInput[key] && !revealedCells.has(key)) {
          newChecked[key] = userInput[key] === cell.letter ? 'correct' : 'incorrect';
        }
      }
    }
    setCheckedCells(newChecked);
  }, [userInput, revealedCells]);

  const handleRevealWord = useCallback(() => {
    const word = getActiveWord();
    if (!word) return;
    const newInput = { ...userInput };
    const newRevealed = new Set(revealedCells);
    for (let i = 0; i < word.word.length; i++) {
      const r = word.direction === 'down' ? word.row + i : word.row;
      const c = word.direction === 'across' ? word.col + i : word.col;
      const k = `${r},${c}`;
      newInput[k] = word.word[i];
      newRevealed.add(k);
    }
    setUserInput(newInput);
    setRevealedCells(newRevealed);
    setCheckedCells({});
    checkCompletion(newInput, newRevealed);
  }, [getActiveWord, userInput, revealedCells, checkCompletion]);

  const handleRevealAll = useCallback(() => {
    const newInput = { ...userInput };
    const newRevealed = new Set(revealedCells);
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = GRID_DATA[r][c];
        if (cell.isWhite) {
          const k = `${r},${c}`;
          newInput[k] = cell.letter;
          newRevealed.add(k);
        }
      }
    }
    setUserInput(newInput);
    setRevealedCells(newRevealed);
    setCheckedCells({});
    checkCompletion(newInput, newRevealed);
  }, [userInput, revealedCells, checkCompletion]);

  const handleReset = useCallback(() => {
    setUserInput({});
    setCheckedCells({});
    setRevealedCells(new Set());
    setIsComplete(false);
    setTimer(0);
    setTimerRunning(false);
    setSelectedCell(null);
  }, []);

  const handleClueClick = useCallback((wordId: number) => {
    const word = WORDS.find(w => w.id === wordId);
    if (!word) return;
    setSelectedCell({ row: word.row, col: word.col });
    setDirection(word.direction);
  }, []);

  // ─── Progress ─────────────────────────────────────────────────────────────
  const progress = (() => {
    let total = 0, filled = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!GRID_DATA[r][c].isWhite) continue;
        total++;
        const k = `${r},${c}`;
        if (userInput[k] || revealedCells.has(k)) filled++;
      }
    }
    return total > 0 ? Math.round((filled / total) * 100) : 0;
  })();

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const activeWord = getActiveWord();

  return (
    <div className="game-wrapper">
      {/* ── Header ── */}
      <header className="game-header">
        <div className="header-inner">
          <h1 className="game-title">Amiel&apos;s Birthday Crossword Puzzle</h1>
          <p className="game-subtitle">Happy Birthday! Here&apos;s something to jog up your mind today ^^</p>
        </div>
      </header>

      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="timer-display">
            <span className="timer-icon">⏱</span>
            <span className="timer-value">{formatTime(timer)}</span>
          </div>
          <div className="progress-wrap">
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="progress-label">{progress}%</span>
          </div>
        </div>
        <div className="toolbar-right">
          <button id="btn-check" className="btn btn-check" onClick={handleCheck} title="Highlight correct and incorrect letters">
            Check
          </button>
          <button
            id="btn-reveal-word"
            className="btn btn-reveal"
            onClick={handleRevealWord}
            disabled={!activeWord}
            title="Reveal current word"
          >
            Reveal Word
          </button>
          <button id="btn-reveal-all" className="btn btn-reveal-all" onClick={handleRevealAll} title="Reveal entire puzzle">
            Reveal All
          </button>
          <button id="btn-reset" className="btn btn-reset" onClick={handleReset} title="Reset puzzle">
            Reset
          </button>
        </div>
      </div>

      {/* ── Active Clue Banner ── */}
      <div className={`active-clue-banner${activeWord ? ' visible' : ''}`}>
        {activeWord && (
          <>
            <span className="active-clue-tag">
              {activeWord.number}{direction === 'across' ? 'A' : 'D'}
            </span>
            <span className="active-clue-text">{activeWord.clue}</span>
          </>
        )}
      </div>

      {/* ── Body: Grid + Clues ── */}
      <main className="game-body">
        <section className="grid-section" aria-label="Crossword grid">
          <input
            ref={hiddenInputRef}
            type="text"
            className="mobile-hidden-input"
            defaultValue=" "
            onChange={(e) => {
              const val = e.target.value;
              if (val.length === 0) {
                pressBackspace();
              } else if (val.length > 1) {
                const char = val.slice(-1).toUpperCase();
                if (char >= 'A' && char <= 'Z') {
                  typeLetter(char);
                }
              }
              // Reset to a space so we can catch backspace again
              e.target.value = ' ';
            }}
            style={{
              position: 'fixed',
              top: '-1000px',
              left: '-1000px',
              opacity: 0,
              pointerEvents: 'none',
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck="false"
            aria-hidden="true"
            tabIndex={-1}
          />
          <CrosswordGrid
            gridData={GRID_DATA}
            userInput={userInput}
            selectedCell={selectedCell}
            direction={direction}
            checkedCells={checkedCells}
            revealedCells={revealedCells}
            isInActiveWord={isInActiveWord}
            onCellClick={handleCellClick}
          />
        </section>

        <aside className="clues-section" aria-label="Crossword clues">
          <CluePanel
            userInput={userInput}
            gridData={GRID_DATA}
            activeWordId={activeWord?.id}
            onClueClick={handleClueClick}
          />
        </aside>
      </main>

      {/* ── Win Modal ── */}
      {isComplete && <WinModal time={formatTime(timer)} onPlayAgain={handleReset} />}
    </div>
  );
}
