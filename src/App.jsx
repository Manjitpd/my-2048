
import React, { useEffect, useState, useCallback } from "react";

const SIZE = 4; 
const START_TILES = 2;


const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

const emptyMatrix = (size) => Array.from({ length: size }, () => Array(size).fill(0));

const addRandomTile = (matrix) => {
  const size = matrix.length;
  const empties = [];
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (matrix[i][j] === 0) empties.push([i, j]);
    }
  }
  if (empties.length === 0) return matrix;
  const [i, j] = randomChoice(empties);
  const value = Math.random() < 0.9 ? 2 : 4;
  const copy = matrix.map((r) => r.slice());
  copy[i][j] = value;
  return copy;
};

const transpose = (m) => m[0].map((_, i) => m.map((r) => r[i]));
const reverseRows = (m) => m.map((r) => r.slice().reverse());

const moveLeftPure = (matrix) => {
  const size = matrix.length;
  let moved = false;
  let scoreGain = 0;
  const out = matrix.map((row) => {
    const nonZero = row.filter((v) => v !== 0);
    const compressed = [];
    for (let i = 0; i < nonZero.length; i++) {
      if (nonZero[i] === nonZero[i + 1]) {
        compressed.push(nonZero[i] * 2);
        scoreGain += nonZero[i] * 2;
        i++;
        moved = true;
      } else {
        compressed.push(nonZero[i]);
      }
    }
    while (compressed.length < size) compressed.push(0);
    if (!moved) {
      for (let k = 0; k < size; k++) if (compressed[k] !== row[k]) moved = true;
    }
    return compressed;
  });
  return { matrix: out, moved, scoreGain };
};

const move = (matrix, direction) => {
  if (direction === 'left') return moveLeftPure(matrix);
  if (direction === 'right') {
    const rev = reverseRows(matrix);
    const { matrix: m2, moved, scoreGain } = moveLeftPure(rev);
    return { matrix: reverseRows(m2), moved, scoreGain };
  }
  if (direction === 'up') {
    const trans = transpose(matrix);
    const { matrix: m2, moved, scoreGain } = moveLeftPure(trans);
    return { matrix: transpose(m2), moved, scoreGain };
  }
  if (direction === 'down') {
    const trans = transpose(matrix);
    const rev = reverseRows(trans);
    const { matrix: m2, moved, scoreGain } = moveLeftPure(rev);
    return { matrix: transpose(reverseRows(m2)), moved, scoreGain };
  }
  return { matrix, moved: false, scoreGain: 0 };
};

const canMove = (matrix) => {
  const size = matrix.length;
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (matrix[i][j] === 0) return true;
  for (let i = 0; i < size; i++) for (let j = 0; j < size - 1; j++) if (matrix[i][j] === matrix[i][j + 1]) return true;
  for (let j = 0; j < size; j++) for (let i = 0; i < size - 1; i++) if (matrix[i][j] === matrix[i + 1][j]) return true;
  return false;
};

// --- Tile component with new colors ---
const Tile = ({ value }) => {
  const colors = {
    0: 'bg-gray-300 text-transparent',
    2: 'bg-[#d6f5d6] text-[#2e7d32] font-semibold',
    4: 'bg-[#b3e6b3] text-[#1b5e20] font-semibold',
    8: 'bg-[#ffcc80] text-[#e65100] font-bold',
    16: 'bg-[#ffb74d] text-[#bf360c] font-bold',
    32: 'bg-[#ff8a65] text-white font-bold',
    64: 'bg-[#ff7043] text-white font-bold',
    128: 'bg-[#9575cd] text-white font-bold text-sm',
    256: 'bg-[#7e57c2] text-white font-bold text-sm',
    512: 'bg-[#5e35b1] text-white font-bold text-sm',
    1024: 'bg-[#29b6f6] text-white font-bold text-xs',
    2048: 'bg-[#0288d1] text-white font-bold text-xs',
  };
  const cls = colors[value] || 'bg-[#424242] text-white font-bold text-xs';
  return (
    <div className={`w-20 h-20 flex items-center justify-center rounded-lg ${cls} shadow-md`}>
      {value !== 0 ? <span className="select-none">{value}</span> : <span />}
    </div>
  );
};

export default function App() {
  const [matrix, setMatrix] = useState(emptyMatrix(SIZE));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => parseInt(localStorage.getItem('best') || '0', 10));
  const [won, setWon] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = useCallback(() => {
    let m = emptyMatrix(SIZE);
    for (let i = 0; i < START_TILES; i++) m = addRandomTile(m);
    setMatrix(m);
    setScore(0);
    setWon(false);
    setOver(false);
  }, []);

  const handleMove = useCallback((dir) => {
    if (won || over) return;
    const { matrix: next, moved, scoreGain } = move(matrix, dir);
    if (!moved) return;
    let withTile = addRandomTile(next);
    setMatrix(withTile);
    setScore((s) => {
      const ns = s + scoreGain;
      if (ns > best) {
        setBest(ns);
        localStorage.setItem('best', String(ns));
      }
      return ns;
    });
    if (next.some((row) => row.includes(2048))) setWon(true);
    if (!canMove(withTile)) setOver(true);
  }, [matrix, won, over, best]);

  useEffect(() => {
    const handler = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'ArrowUp') handleMove('up');
        if (e.key === 'ArrowDown') handleMove('down');
        if (e.key === 'ArrowLeft') handleMove('left');
        if (e.key === 'ArrowRight') handleMove('right');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleMove]);

  return (
    <div className="min-h-screen flex items-start justify-center p-6 bg-[#faf8ef]">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#776e65]">My-2048</h1>
          </div>
          <div className="flex gap-3 items-center">
            <div className="bg-[#bbada0] text-white px-4 py-2 rounded-lg text-center">
              <div className="text-xs">SCORE</div>
              <div className="text-lg font-bold">{score}</div>
            </div>
            <div className="bg-[#bbada0] text-white px-4 py-2 rounded-lg text-center">
              <div className="text-xs">BEST</div>
              <div className="text-lg font-bold">{best}</div>
            </div>
            <button
              className="bg-[#8f7a66] text-white px-4 py-2 rounded-lg font-semibold"
              onClick={startNewGame}
            >
              Restart
            </button>
          </div>
        </div>

        <div className={`bg-[#bbada0] p-4 rounded-lg inline-block`}>
          <div
            className={`grid gap-4 p-3`}
            style={{
              gridTemplateColumns: `repeat(${SIZE}, 80px)`,
              gridTemplateRows: `repeat(${SIZE}, 80px)`,
            }}
          >
            {matrix.map((row, rIdx) =>
              row.map((v, cIdx) => (
                <div key={`${rIdx}-${cIdx}`} className="rounded-lg">
                  <Tile value={v} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-4 text-sm text-[#776e65]">
          <p>Use arrow keys to move tiles.</p>   
        </div>

        {(won || over) && (
          <div className="mt-4 p-4 rounded-lg bg-white shadow-md">
            {won && <div className="text-green-600 font-bold">You reached 2048 — you win!</div>}
            {over && <div className="text-red-600 font-bold">Game over — no more moves.</div>}
            <div className="mt-2">
              <button className="px-3 py-1 bg-[#8f7a66] text-white rounded" onClick={startNewGame}>Restart</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
