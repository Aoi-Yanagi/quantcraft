export type GridMode = 'rows' | 'cols' | 'diags' | 'alt';

export interface GridTarget {
  label: string;
  cells: string[];
  expr: string;
  answer: number;
}

export function getTodaySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function seededRandom(seed: number): () => number {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generate4x4Matrix(seed: number): number[][] {
  const rng = seededRandom(seed);
  return Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => Math.floor(rng() * 78) + 12),
  );
}

export function buildGridTargets(matrix: number[][], mode: GridMode): GridTarget[] {
  if (mode === 'rows') {
    return matrix.map((row, r) => ({
      label: `Row ${r + 1}`,
      cells: [0, 1, 2, 3].map((c) => `${r}-${c}`),
      expr: row.join(' + '),
      answer: row.reduce((a, b) => a + b, 0),
    }));
  }
  if (mode === 'cols') {
    return [0, 1, 2, 3].map((c) => {
      const vals = [0, 1, 2, 3].map((r) => matrix[r][c]);
      return {
        label: `Col ${c + 1}`,
        cells: [0, 1, 2, 3].map((r) => `${r}-${c}`),
        expr: vals.join(' + '),
        answer: vals.reduce((a, b) => a + b, 0),
      };
    });
  }
  if (mode === 'diags') {
    const d1 = [0, 1, 2, 3].map((i) => matrix[i][i]);
    const d2 = [0, 1, 2, 3].map((i) => matrix[i][3 - i]);
    return [
      { label: 'Main Diagonal', cells: ['0-0', '1-1', '2-2', '3-3'], expr: d1.join(' + '), answer: d1.reduce((a, b) => a + b, 0) },
      { label: 'Anti-Diagonal', cells: ['0-3', '1-2', '2-1', '3-0'], expr: d2.join(' + '), answer: d2.reduce((a, b) => a + b, 0) },
      { label: '4 Corners', cells: ['0-0', '0-3', '3-0', '3-3'], expr: [matrix[0][0], matrix[0][3], matrix[3][0], matrix[3][3]].join(' + '), answer: matrix[0][0] + matrix[0][3] + matrix[3][0] + matrix[3][3] },
      { label: 'Center 2×2', cells: ['1-1', '1-2', '2-1', '2-2'], expr: [matrix[1][1], matrix[1][2], matrix[2][1], matrix[2][2]].join(' + '), answer: matrix[1][1] + matrix[1][2] + matrix[2][1] + matrix[2][2] },
    ];
  }
  return matrix.map((row, r) => ({
    label: `Row ${r + 1} (+ − + −)`,
    cells: [0, 1, 2, 3].map((c) => `${r}-${c}`),
    expr: `${row[0]} − ${row[1]} + ${row[2]} − ${row[3]}`,
    answer: row[0] - row[1] + row[2] - row[3],
  }));
}

export type CalcCategory = 'squares' | 'cubes' | 'sqroot' | 'cuberoot' | 'fractions' | 'vedic';

export interface CalcDrill {
  prompt: string;
  answer: string;
  hint: string;
}

const FRACTIONS = [
  { f: '1/6', p: '16.67', hint: 'Half of 33.33%' },
  { f: '1/7', p: '14.28', hint: '7×2 = 14, 14×2 = 28 → 14.28%' },
  { f: '1/8', p: '12.5', hint: 'Half of 25%' },
  { f: '3/8', p: '37.5', hint: '3 × 12.5%' },
  { f: '5/6', p: '83.33', hint: '100% − 16.67%' },
  { f: '1/12', p: '8.33', hint: 'Half of 16.67%' },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateCalcDrill(tab: CalcCategory): CalcDrill {
  if (tab === 'squares') {
    const n = randInt(14, 49);
    const d = 50 - n;
    return { prompt: `${n}²`, answer: String(n * n), hint: `Base-50: (25 − ${d}) | ${d}².` };
  }
  if (tab === 'cubes') {
    const n = randInt(7, 25);
    return { prompt: `${n}³`, answer: String(n * n * n), hint: `${n}² = ${n * n}, then × ${n}.` };
  }
  if (tab === 'sqroot') {
    const r = randInt(22, 89);
    return { prompt: `√${(r * r).toLocaleString('en-IN')}`, answer: String(r), hint: `Split last 2 digits; anchor tens to ${Math.floor(r / 10)}².` };
  }
  if (tab === 'cuberoot') {
    const r = randInt(12, 46);
    return { prompt: `∛${(r * r * r).toLocaleString('en-IN')}`, answer: String(r), hint: `Ignore last 3 digits; unit digit maps directly to ${r % 10}.` };
  }
  if (tab === 'fractions') {
    const x = FRACTIONS[randInt(0, FRACTIONS.length - 1)];
    return { prompt: `${x.f} → %`, answer: x.p, hint: x.hint };
  }
  const base = Math.random() > 0.5 ? 50 : 100;
  const d = randInt(2, 8);
  return { prompt: `${base - d} × ${base + d}`, answer: String((base - d) * (base + d)), hint: `${base}² − ${d}² = ${base * base} − ${d * d}.` };
}
