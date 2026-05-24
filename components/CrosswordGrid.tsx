'use client';

import React from 'react';
import { CellData, GRID_SIZE } from '@/lib/puzzleData';

interface CrosswordGridProps {
  gridData: CellData[][];
  userInput: Record<string, string>;
  selectedCell: { row: number; col: number } | null;
  direction: 'across' | 'down';
  checkedCells: Record<string, 'correct' | 'incorrect'>;
  revealedCells: Set<string>;
  isInActiveWord: (row: number, col: number) => boolean;
  onCellClick: (row: number, col: number) => void;
}

export default function CrosswordGrid({
  gridData,
  userInput,
  selectedCell,
  checkedCells,
  revealedCells,
  isInActiveWord,
  onCellClick,
}: CrosswordGridProps) {
  return (
    <div className="crossword-grid" role="grid" aria-label="Crossword puzzle grid">
      {Array.from({ length: GRID_SIZE }, (_, ri) =>
        Array.from({ length: GRID_SIZE }, (_, ci) => {
          const cell = gridData[ri][ci];

          if (!cell.isWhite) {
            return (
              <div
                key={`${ri}-${ci}`}
                className="cell cell-black"
                aria-hidden="true"
              />
            );
          }

          const key = `${ri},${ci}`;
          const isSelected = selectedCell?.row === ri && selectedCell?.col === ci;
          const isHighlighted = !isSelected && isInActiveWord(ri, ci);
          const checkStatus = checkedCells[key];
          const isRevealed = revealedCells.has(key);
          const userLetter = userInput[key] || '';

          const classes = [
            'cell',
            'cell-white',
            isSelected ? 'cell-selected' : '',
            isHighlighted ? 'cell-highlighted' : '',
            checkStatus === 'correct' ? 'cell-correct' : '',
            checkStatus === 'incorrect' ? 'cell-incorrect' : '',
            isRevealed ? 'cell-revealed' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={`${ri}-${ci}`}
              className={classes}
              onClick={() => onCellClick(ri, ci)}
              role="gridcell"
              tabIndex={isSelected ? 0 : -1}
              aria-label={`Row ${ri + 1} Col ${ci + 1}${cell.number ? ` clue ${cell.number}` : ''}${userLetter ? ` letter ${userLetter}` : ''}`}
              aria-selected={isSelected}
            >
              {cell.number && (
                <span className="cell-number">{cell.number}</span>
              )}
              <span className="cell-letter">{userLetter}</span>
            </div>
          );
        })
      )}
    </div>
  );
}
