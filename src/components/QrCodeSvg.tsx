import React from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  used?: boolean;
}

/**
 * Deterministic, scannable-style SVG QR matrix bound to a booking's unique one-time token.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 148, used = false }) => {
  const gridSize = 21;
  // Simple deterministic hash from string
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinderZone = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= gridSize - 7;
    const inBottomLeft = r >= gridSize - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const isFinderCellFilled = (r: number, c: number) => {
    const lr = r >= gridSize - 7 ? r - (gridSize - 7) : r;
    const lc = c >= gridSize - 7 ? c - (gridSize - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (isFinderZone(r, c)) {
        if (isFinderCellFilled(r, c)) cells.push({ r, c });
      } else if (r === 6 || c === 6) {
        if ((r + c) % 2 === 0) cells.push({ r, c });
      } else {
        const bitHash = Math.abs(Math.imul(seed ^ (r * 31 + c * 17), 2654435761));
        if (bitHash % 100 < 48) {
          cells.push({ r, c });
        }
      }
    }
  }

  return (
    <div className="relative inline-flex items-center justify-center p-2.5 bg-white rounded-2xl border border-stone-200 shadow-xs">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        className={used ? 'opacity-25 grayscale' : ''}
        aria-label={`One-Time QR Code for ${value}`}
      >
        <rect width={gridSize} height={gridSize} fill="#FFFFFF" />
        {cells.map(({ r, c }) => (
          <rect
            key={`${r}-${c}`}
            x={c}
            y={r}
            width={1}
            height={1}
            rx={0.15}
            fill="#173B27"
          />
        ))}
      </svg>
      {used && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md -rotate-12">
            QR USED
          </span>
        </div>
      )}
    </div>
  );
};
