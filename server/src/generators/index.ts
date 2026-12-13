export type GridMode = 'add' | 'sub' | 'mixed';
export type CalcMode = 'squares' | 'cubes' | 'sqrt' | 'cbrt' | 'fractions' | 'vedic';

export interface DailyGridPayload {
  date: string;
  mode: GridMode;
  seed: string;
  matrix: number[][];
  rowTargets: number[];
  colTargets: number[];
}

export interface CalcPromptPayload {
  id: string;
  mode: CalcMode;
  prompt: string;
  answer: number;
  hint: string;
  unit?: string;
}

export interface GeneratedShortcutQuestion {
  generatorKey: string;
  question: string;
  answer: string;
  steps: string[];
  difficulty: 'foundation' | 'moderate' | 'advanced';
}

function mulberry32(seedNum: number): () => number {
  let a = seedNum >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}

export function generateDailyGrid(date: string, mode: GridMode): DailyGridPayload {
  const seed = `${date}:${mode}`;
  const rng = mulberry32(hashSeed(seed));
  const matrix: number[][] = [];

  for (let r = 0; r < 4; r++) {
    const row: number[] = [];
    for (let c = 0; c < 4; c++) {
      const base = randInt(rng, 12, 89);
      if (mode === 'add') {
        row.push(base);
      } else if (mode === 'sub') {
        row.push(c === 0 ? randInt(rng, 60, 99) : -randInt(rng, 11, 29));
      } else {
        row.push(rng() < 0.35 ? -randInt(rng, 11, 39) : base);
      }
    }
    matrix.push(row);
  }

  const rowTargets = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const colTargets = [0, 1, 2, 3].map((c) =>
    matrix.reduce((sum, row) => sum + row[c], 0)
  );

  return { date, mode, seed, matrix, rowTargets, colTargets };
}

const FRACTION_TABLE: Array<[string, number, string]> = [
  ['1/6', 16.67, 'Half of 1/3 (33.33%)'],
  ['1/7', 14.28, 'Anchor 7 × 14.28 ≈ 100'],
  ['1/8', 12.5, 'Half of 25%'],
  ['1/9', 11.11, 'Repeating 11.11%'],
  ['1/11', 9.09, 'Repeating 09.09%'],
  ['1/12', 8.33, 'Half of 1/6 (16.67%)'],
  ['1/14', 7.14, 'Half of 1/7 (14.28%)'],
  ['1/15', 6.67, '20% ÷ 3'],
  ['1/16', 6.25, 'Half of 12.5%'],
  ['3/8', 37.5, '3 × 12.5%'],
  ['5/8', 62.5, '5 × 12.5%'],
  ['5/6', 83.33, '100% − 16.67%'],
];

export function generateCalcBatch(mode: CalcMode, count = 10, seedStr?: string): CalcPromptPayload[] {
  const rng = mulberry32(hashSeed(seedStr ?? `${Date.now()}:${mode}`));
  const items: CalcPromptPayload[] = [];

  for (let i = 0; i < count; i++) {
    if (mode === 'squares') {
      const n = randInt(rng, 13, 49);
      items.push({
        id: `${mode}-${i}-${n}`,
        mode,
        prompt: `${n}²`,
        answer: n * n,
        hint: `Near 50? Use (25 ± d) | d², or base (a+b)²`,
      });
    } else if (mode === 'cubes') {
      const n = randInt(rng, 7, 24);
      items.push({
        id: `${mode}-${i}-${n}`,
        mode,
        prompt: `${n}³`,
        answer: n * n * n,
        hint: `Memorize RBI core cubes 1³–25³`,
      });
    } else if (mode === 'sqrt') {
      const n = randInt(rng, 14, 65);
      items.push({
        id: `${mode}-${i}-${n}`,
        mode,
        prompt: `√${n * n}`,
        answer: n,
        hint: `Split last 2 digits; check nearest lower square`,
      });
    } else if (mode === 'cbrt') {
      const n = randInt(rng, 8, 29);
      items.push({
        id: `${mode}-${i}-${n}`,
        mode,
        prompt: `∛${n * n * n}`,
        answer: n,
        hint: `Last digit maps uniquely (2↔8, 3↔7); drop last 3 digits`,
      });
    } else if (mode === 'fractions') {
      const [frac, pct, hint] = pick(rng, FRACTION_TABLE);
      items.push({
        id: `${mode}-${i}-${frac}`,
        mode,
        prompt: `${frac} as %`,
        answer: pct,
        hint,
        unit: '%',
      });
    } else {
      const a = randInt(rng, 12, 89);
      const b = pick(rng, [11, 15, 25, 12, 99]);
      items.push({
        id: `${mode}-${i}-${a}x${b}`,
        mode,
        prompt: `${a} × ${b}`,
        answer: a * b,
        hint:
          b === 11
            ? 'Split digits and sum middle'
            : b === 25
            ? 'Divide by 4 and multiply by 100'
            : b === 99
            ? 'Multiply by 100 and subtract the number'
            : 'Split into ×10 + remainder',
      });
    }
  }
  return items;
}

export function generateShortcutQuestion(
  generatorKey: string,
  seedStr?: string
): GeneratedShortcutQuestion {
  const rng = mulberry32(hashSeed(seedStr ?? `${Date.now()}:${generatorKey}:${Math.random()}`));

  switch (generatorKey) {
    case 'di_percent_change': {
      const baseUnit = pick(rng, [5, 6, 7, 8, 9, 12]);
      const mult = randInt(rng, 4, 15) * 10;
      const a = baseUnit * mult;
      const b = (baseUnit + 1) * mult;
      const pct = +(100 / baseUnit).toFixed(2);
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `RBI Zone A sanctioned ₹${a} Cr and Zone B sanctioned ₹${b} Cr. By what % is Zone B higher than Zone A?`,
        answer: `${pct}%`,
        steps: [
          `Cancel ${mult} from both values: ${a} : ${b} = ${baseUnit} : ${baseUnit + 1}.`,
          `Difference = 1 on base ${baseUnit} → fraction = 1/${baseUnit}.`,
          `From the fraction table, 1/${baseUnit} = ${pct}%.`,
        ],
      };
    }

    case 'di_pie_degree': {
      const diffPct = pick(rng, [5, 10, 15, 20, 25]);
      const diffDeg = +(diffPct * 3.6).toFixed(1);
      const degY = pick(rng, [36, 43.2, 54, 61.2]);
      const degX = +(degY + diffDeg).toFixed(1);
      const total = pick(rng, [3600, 4500, 6000, 7200, 9000]);
      const ans = (total * diffPct) / 100;
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `Total credit pool is ₹${total.toLocaleString('en-IN')} Cr. Pie sectors are X = ${degX}° and Y = ${degY}°. Find (X − Y).`,
        answer: `₹${ans.toLocaleString('en-IN')} Cr`,
        steps: [
          `Subtract angles first: ${degX}° − ${degY}° = ${diffDeg}°.`,
          `Since 36° = 10% (18° = 5%), ${diffDeg}° = ${diffPct}%.`,
          `${diffPct}% of ₹${total.toLocaleString('en-IN')} Cr = ₹${ans.toLocaleString('en-IN')} Cr.`,
        ],
      };
    }

    case 'quad_sign_roots': {
      const r1 = randInt(rng, 3, 9);
      const r2 = randInt(rng, 4, 10);
      const s1 = randInt(rng, 2, 8);
      const s2 = randInt(rng, 3, 9);
      return {
        generatorKey,
        difficulty: 'foundation',
        question: `I: x² − ${r1 + r2}x + ${r1 * r2} = 0    II: y² + ${s1 + s2}y + ${s1 * s2} = 0. Compare x and y.`,
        answer: 'x > y',
        steps: [
          `Equation I has signs (−, +) → both roots of x are strictly positive (+${r1}, +${r2}).`,
          `Equation II has signs (+, +) → both roots of y are strictly negative (−${s1}, −${s2}).`,
          `Every positive root beats every negative root → x > y without factoring.`,
        ],
      };
    }

    case 'approx_pct_swap': {
      const a = pick(rng, [24, 32, 36, 48, 56, 64]);
      const b = pick(rng, [28, 36, 44, 52, 68]);
      const ans = a * 2.5 + b * 1.25;
      return {
        generatorKey,
        difficulty: 'foundation',
        question: `Evaluate mentally: ${a}% of 250 + ${b}% of 125`,
        answer: `${ans}`,
        steps: [
          `Swap ${a}% of 250 → 250% of ${a} = 2.5 × ${a} = ${a * 2.5}.`,
          `Swap ${b}% of 125 → 125% of ${b} = (5/4) × ${b} = ${b * 1.25}.`,
          `Sum: ${a * 2.5} + ${b * 1.25} = ${ans}.`,
        ],
      };
    }

    case 'pct_ab_rule': {
      const d = pick(rng, [3, 4, 5, 7, 8, 9]);
      const risePct = +(100 / d).toFixed(2);
      const dropPct = +(100 / (d + 1)).toFixed(2);
      return {
        generatorKey,
        difficulty: 'foundation',
        question: `Commodity price rises by ${risePct}%. By what % must consumption drop to keep expenditure constant?`,
        answer: `${dropPct}%`,
        steps: [
          `Recognize +${risePct}% = +1/${d}.`,
          `Apply AB rule: drop = 1 / (${d} + 1) = 1/${d + 1}.`,
          `Convert 1/${d + 1} → ${dropPct}%.`,
        ],
      };
    }

    case 'profit_loss_ratio': {
      const D = pick(rng, [10, 15, 20, 25]);
      const P = pick(rng, [20, 25, 35, 50]);
      const unit = randInt(rng, 10, 30);
      const mp = (100 + P) * unit;
      const cp = (100 - D) * unit;
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `After a ${D}% discount, a dealer still earns ${P}% profit. If Marked Price is ₹${mp.toLocaleString('en-IN')}, find Cost Price.`,
        answer: `₹${cp.toLocaleString('en-IN')}`,
        steps: [
          `Use CP / MP = (100 − D) / (100 + P) = ${100 - D} / ${100 + P}.`,
          `${100 + P} units = ₹${mp.toLocaleString('en-IN')} → 1 unit = ₹${unit}.`,
          `CP = ${100 - D} × ₹${unit} = ₹${cp.toLocaleString('en-IN')}.`,
        ],
      };
    }

    case 'si_ci_diff': {
      const R = pick(rng, [5, 10, 15, 20]);
      const P = pick(rng, [8000, 12000, 16000, 20000, 24000]);
      const diff = (P * R * R) / 10000;
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `The CI − SI difference on a sum for 2 years at ${R}% p.a. is ₹${diff}. Find the Principal.`,
        answer: `₹${P.toLocaleString('en-IN')}`,
        steps: [
          `Apply 2-year shortcut: D = P × (R / 100)².`,
          `${diff} = P × (${R}/100)² = P × ${R * R} / 10000.`,
          `P = (${diff} × 10000) / ${R * R} = ₹${P.toLocaleString('en-IN')}.`,
        ],
      };
    }

    case 'time_work_lcm': {
      const [a, b, lcm] = pick(rng, [
        [10, 15, 30],
        [12, 18, 36],
        [12, 24, 24],
        [15, 20, 60],
        [20, 30, 60],
      ]);
      const ea = lcm / a;
      const eb = lcm / b;
      const days = +(lcm / (ea + eb)).toFixed(2);
      return {
        generatorKey,
        difficulty: 'foundation',
        question: `Analyst A completes a report in ${a} days and B in ${b} days. In how many days will they finish working together?`,
        answer: `${days} days`,
        steps: [
          `Set Total Work = LCM(${a}, ${b}) = ${lcm} units.`,
          `Efficiencies: A = ${ea} u/day, B = ${eb} u/day → combined = ${ea + eb} u/day.`,
          `Time = ${lcm} / ${ea + eb} = ${days} days.`,
        ],
      };
    }

    case 'speed_time_ratio': {
      const num = pick(rng, [3, 4, 5]);
      const den = num + 1;
      const lateMin = pick(rng, [8, 10, 12, 15]);
      const usual = num * lateMin;
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `Walking at ${num}/${den} of usual speed, a candidate reaches the exam center ${lateMin} min late. Find usual travel time.`,
        answer: `${usual} minutes`,
        steps: [
          `Speed ratio = ${den} : ${num} → Inverse Time ratio = ${num} : ${den}.`,
          `Ratio gap = ${den} − ${num} = 1 unit = ${lateMin} minutes.`,
          `Usual time = ${num} × ${lateMin} = ${usual} minutes.`,
        ],
      };
    }

    case 'mixtures_alligation': {
      const cheap = pick(rng, [10, 12, 14, 15]);
      const dear = cheap + pick(rng, [8, 10, 12]);
      const mean = cheap + pick(rng, [3, 4, 5]);
      const left = dear - mean;
      const right = mean - cheap;
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `In what ratio must ${cheap}% and ${dear}% solutions be blended to obtain a ${mean}% mixture?`,
        answer: `${left} : ${right}`,
        steps: [
          `Place ${cheap}% (Cheap) and ${dear}% (Dear) above Mean ${mean}%.`,
          `Cross-subtract: (${dear} − ${mean}) = ${left} and (${mean} − ${cheap}) = ${right}.`,
          `Required ratio = ${left} : ${right}.`,
        ],
      };
    }

    case 'boats_streams': {
      const B = randInt(rng, 9, 18);
      const S = randInt(rng, 2, 5);
      const D = B + S;
      const U = B - S;
      return {
        generatorKey,
        difficulty: 'foundation',
        question: `A boat covers ${D * 2} km downstream in 2 hr and ${U * 2} km upstream in 2 hr. Find boat speed in still water and stream speed.`,
        answer: `Boat ${B} km/h, Stream ${S} km/h`,
        steps: [
          `Downstream D = ${D * 2}/2 = ${D} km/h; Upstream U = ${U * 2}/2 = ${U} km/h.`,
          `Still-water speed B = (D + U)/2 = (${D} + ${U})/2 = ${B} km/h.`,
          `Stream speed S = (D − U)/2 = (${D} − ${U})/2 = ${S} km/h.`,
        ],
      };
    }

    case 'pipes_cisterns': {
      const [a, b, c, lcm] = pick(rng, [
        [10, 15, 30, 30],
        [12, 15, 20, 60],
        [12, 20, 30, 60],
      ]);
      const net = lcm / a + lcm / b - lcm / c;
      const hrs = +(lcm / net).toFixed(2);
      return {
        generatorKey,
        difficulty: 'moderate',
        question: `Inlets A (${a} hr) and B (${b} hr) fill a tank while outlet C empties it in ${c} hr. Find total fill time with all open.`,
        answer: `${hrs} hours`,
        steps: [
          `Tank capacity = LCM(${a}, ${b}, ${c}) = ${lcm} units.`,
          `Signed rates: A = +${lcm / a}, B = +${lcm / b}, C = −${lcm / c} → Net = +${net} u/hr.`,
          `Time to fill = ${lcm} / ${net} = ${hrs} hours.`,
        ],
      };
    }

    default: {
      const base = pick(rng, [12, 16, 20, 24]);
      const t2 = base * 0.5 + 1;
      const t3 = t2 * 1 + 1;
      const t4 = t3 * 1.5 + 1.5;
      const t5Right = t4 * 2 + 2;
      const t5Wrong = t5Right + 2;
      const t6 = t5Right * 2.5 + 2.5;
      return {
        generatorKey: 'number_series_decimal',
        difficulty: 'moderate',
        question: `Find the wrong term in the series: ${base}, ${t2}, ${t3}, ${t4}, ${t5Wrong}, ${t6}`,
        answer: `${t5Wrong} (should be ${t5Right})`,
        steps: [
          `Notice the drop near half from ${base} to ${t2} → test ×0.5 + 1.`,
          `Check ladder: ${t2}×1+1=${t3}, ${t3}×1.5+1.5=${t4}, so next must be ${t4}×2+2=${t5Right}.`,
          `Verify next term: ${t5Right}×2.5+2.5=${t6} → ${t5Wrong} is the wrong number.`,
        ],
      };
    }
  }
}
