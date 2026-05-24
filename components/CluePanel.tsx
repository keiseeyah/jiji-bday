'use client';

import React from 'react';
import { ACROSS_WORDS, DOWN_WORDS, WordEntry, CellData, GRID_SIZE } from '@/lib/puzzleData';

interface CluePanelProps {
  userInput: Record<string, string>;
  gridData: CellData[][];
  activeWordId: number | undefined;
  onClueClick: (wordId: number) => void;
}

function wordProgress(word: WordEntry, userInput: Record<string, string>, gridData: CellData[][]): number {
  let filled = 0;
  for (let i = 0; i < word.word.length; i++) {
    const row = word.direction === 'down' ? word.row + i : word.row;
    const col = word.direction === 'across' ? word.col + i : word.col;
    if (userInput[`${row},${col}`]) filled++;
  }
  return filled;
}

function ClueItem({
  word,
  isActive,
  userInput,
  gridData,
  onClueClick,
}: {
  word: WordEntry;
  isActive: boolean;
  userInput: Record<string, string>;
  gridData: CellData[][];
  onClueClick: (id: number) => void;
}) {
  const filled = wordProgress(word, userInput, gridData);
  const total = word.word.length;
  const isDone = filled === total;

  return (
    <button
      className={`clue-item${isActive ? ' clue-active' : ''}${isDone ? ' clue-done' : ''}`}
      onClick={() => onClueClick(word.id)}
      aria-pressed={isActive}
      aria-label={`${word.number} ${word.direction === 'across' ? 'Across' : 'Down'}: ${word.clue}`}
    >
      <span className="clue-num">{word.number}</span>
      <span className="clue-text">{word.clue}</span>
      {isDone && <span className="clue-check" aria-label="Filled">✓</span>}
    </button>
  );
}

export default function CluePanel({ userInput, gridData, activeWordId, onClueClick }: CluePanelProps) {
  return (
    <div className="clue-panel">
      <div className="clue-section">
        <h2 className="clue-heading">
          <span className="heading-arrow">→</span> Across
        </h2>
        <div className="clue-list">
          {ACROSS_WORDS.map(word => (
            <ClueItem
              key={word.id}
              word={word}
              isActive={activeWordId === word.id}
              userInput={userInput}
              gridData={gridData}
              onClueClick={onClueClick}
            />
          ))}
        </div>
      </div>

      <div className="clue-section">
        <h2 className="clue-heading">
          <span className="heading-arrow">↓</span> Down
        </h2>
        <div className="clue-list">
          {DOWN_WORDS.map(word => (
            <ClueItem
              key={word.id}
              word={word}
              isActive={activeWordId === word.id}
              userInput={userInput}
              gridData={gridData}
              onClueClick={onClueClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
