export interface ShortcutItem {
  id: string;
  title: string;
  tradTime: string;
  fastTime: string;
  cue: string;
  rule: string;
  exampleQuestion: string;
  exampleSteps: string[];
  generatorKey?: string;
}

export interface TopicModule {
  id: string;
  rank: number;
  tier: 1 | 2 | 3;
  name: string;
  rbiWeight: string;
  bankWeight: string;
  tagline: string;
  shortcuts: ShortcutItem[];
}

export const TOPICS: TopicModule[] = [
  {
    id: 'di', rank: 1, tier: 1, name: 'Data Interpretation (DI)',
    rbiWeight: '10–15 Qs · RBI Grade B Core', bankWeight: '10–15 Qs',
    tagline: 'Caselets, Missing Tables, Bar/Line/Pie & Arithmetic DI',
    shortcuts: [
      {
        id: 'di-frac', title: 'Fraction-Base Percentage Change', tradTime: '65s', fastTime: '14s',
        cue: 'Comparing two bars or table cells for "% more or less".',
        rule: 'Reduce A : B first, then read (Diff / Base) directly from your 1/2–1/20 fraction table.',
        exampleQuestion: 'Branch A disbursed ₹840 Cr and Branch B disbursed ₹960 Cr. By what % is B higher?',
        exampleSteps: ['Cancel 120: 840 : 960 = 7 : 8.', 'Diff = 1, Base = 7 → 1/7 = 14.28%.'],
      },
      {
        id: 'di-deg', title: 'Pie Degree-to-% Anchor (18° = 5%)', tradTime: '50s', fastTime: '10s',
        cue: 'Pie chart sectors labeled in degrees.',
        rule: '36° = 10%, 18° = 5%, 3.6° = 1%. Subtract angles before multiplying by the total.',
        exampleQuestion: 'Budget ₹4,500 Cr. Sector X = 79.2°, Sector Y = 43.2°. Find their difference.',
        exampleSteps: ['79.2° − 43.2° = 36° = 10%.', '10% of ₹4,500 Cr = ₹450 Cr.'],
      },
    ],
  },
  {
    id: 'number-series', rank: 2, tier: 1, name: 'Number Series (Wrong & Missing)',
    rbiWeight: '5 Qs · Heavy Wrong Series', bankWeight: '5 Qs',
    tagline: 'Decimal ladders, double-difference scans & cube anchors',
    shortcuts: [
      {
        id: 'ns-dec', title: '0.5× Decimal Multiplier Ladder', tradTime: '70s', fastTime: '20s',
        cue: 'Term 2 drops near half of Term 1, then climbs with .5 endings.',
        rule: 'Test ×0.5, ×1, ×1.5, ×2, ×2.5, ×3 with a matching additive offset.',
        exampleQuestion: 'Find the wrong number: 16, 9, 10, 16.5, 36, 90, 273',
        exampleSteps: ['Rule is ×k + k starting at k = 0.5.', '16.5×2 + 2 = 35 (36 is wrong).'],
      },
      {
        id: 'ns-dd', title: 'Double-Difference Scan', tradTime: '60s', fastTime: '18s',
        cue: 'Smooth growth with irregular 1st differences.',
        rule: 'Take 1st differences, then 2nd differences (typically clean AP or prime gaps).',
        exampleQuestion: 'Find the missing term: 12, 20, 38, 70, 120, ?',
        exampleSteps: ['1st diffs: 8, 18, 32, 50. 2nd diffs: 10, 14, 18 → next is 22.', '50 + 22 = 72 → 120 + 72 = 192.'],
      },
    ],
  },
  {
    id: 'quadratics', rank: 3, tier: 1, name: 'Quadratic Equations',
    rbiWeight: '5 Qs · Grade B & Asst.', bankWeight: '5 Qs',
    tagline: 'Zero-solve sign table & cross-multiply root comparison',
    shortcuts: [
      {
        id: 'quad-sign', title: 'Zero-Solve Constant Sign Rule', tradTime: '45s', fastTime: '3s',
        cue: 'Both constant terms c₁ and c₂ are negative.',
        rule: 'Both equations yield (+, −) roots → ALWAYS CND (No Relation).',
        exampleQuestion: '7x² + 19x − 126 = 0 and 5y² − 23y − 144 = 0',
        exampleSteps: ['c₁ < 0 and c₂ < 0 → CND in 3 seconds.'],
      },
      {
        id: 'quad-cross', title: 'Cross-Multiply Leading Coefficients', tradTime: '55s', fastTime: '18s',
        cue: 'Both equations have a ≠ 1.',
        rule: 'Multiply x-roots by a₂ and y-roots by a₁ instead of dividing into fractions.',
        exampleQuestion: '3x² − 14x + 15 = 0 and 2y² − 11y + 15 = 0',
        exampleSteps: ['x raw (+9,+5)×2 = (18,10); y raw (+6,+5)×3 = (18,15) → CND.'],
      },
    ],
  },
  {
    id: 'simplification', rank: 4, tier: 1, name: 'Simplification & Approximation',
    rbiWeight: '10–15 Qs · RBI Asst.', bankWeight: '10–15 Qs · Clerk',
    tagline: 'Percentage swap & balanced rounding pairs',
    shortcuts: [
      {
        id: 'simp-swap', title: 'Percentage Swap (A% of B = B% of A)', tradTime: '45s', fastTime: '10s',
        cue: 'Ugly % of a clean number like 48% of 625.',
        rule: 'Flip the % sign to whichever number yields a clean fraction.',
        exampleQuestion: '48% of 625 + 37 × 14 − 19² = ?',
        exampleSteps: ['625% of 48 = (25/4) × 48 = 300.', '300 + 518 − 361 = 457.'],
      },
    ],
  },
  {
    id: 'percentage', rank: 5, tier: 2, name: 'Percentage',
    rbiWeight: 'High · Powers DI', bankWeight: '2–3 Qs',
    tagline: 'AB-Rule inverse proportion & ratio chains',
    shortcuts: [
      {
        id: 'pct-ab', title: 'AB-Rule (Constant Expenditure)', tradTime: '45s', fastTime: '10s',
        cue: 'Price rises by X%; find % consumption cut.',
        rule: '+1/n increase pairs with −1/(n+1) decrease.',
        exampleQuestion: 'Fuel rises by 25%. Find % cut in consumption to keep spend unchanged.',
        exampleSteps: ['+25% = +1/4 → drop 1/5 = 20%.'],
      },
    ],
  },
  {
    id: 'ratio', rank: 6, tier: 2, name: 'Ratio & Partnership',
    rbiWeight: 'High', bankWeight: '2–3 Qs',
    tagline: 'Cross-product unequal shift & investment trimming',
    shortcuts: [
      {
        id: 'rat-cross', title: 'Cross-Product Shift', tradTime: '60s', fastTime: '18s',
        cue: 'A:B shifts to C:D after unequal changes.',
        rule: '|A·D − B·C| units = |D·Δ₁ − C·Δ₂|.',
        exampleQuestion: 'Incomes 5:4; savings ₹4k & ₹2k leave exp 3:2. Find A’s income.',
        exampleSteps: ['2 units = ₹2,000 → 1 unit = ₹1,000 → A = ₹5,000.'],
      },
    ],
  },
  {
    id: 'profit-loss', rank: 7, tier: 2, name: 'Profit, Loss & Discount',
    rbiWeight: 'High', bankWeight: '2–3 Qs',
    tagline: 'Direct CP:MP ratio & false-weight inversion',
    shortcuts: [
      {
        id: 'pl-cpmp', title: 'Direct CP : MP Ratio', tradTime: '65s', fastTime: '15s',
        cue: 'Discount % & Profit % given; SP unneeded.',
        rule: 'CP / MP = (100 − D) / (100 + P).',
        exampleQuestion: '16% discount on ₹1,890 MP yields 26% profit. Find CP.',
        exampleSteps: ['84/126 = 2/3. 3 units = ₹1,890 → CP = ₹1,260.'],
      },
    ],
  },
  {
    id: 'si-ci', rank: 8, tier: 2, name: 'Simple & Compound Interest',
    rbiWeight: 'High · RBI Favorite', bankWeight: '2 Qs',
    tagline: 'Pascal 3:3:1 ratio & 2-year CI−SI square',
    shortcuts: [
      {
        id: 'ci-pascal', title: '3-Year Pascal Ratio (3 : 3 : 1)', tradTime: '95s', fastTime: '22s',
        cue: '3-year CI at fraction-friendly rate.',
        rule: 'Apply rate 3 times (A, B, C), then CI = 3A + 3B + C.',
        exampleQuestion: '3-year CI on ₹16,000 at 12.5% p.a.',
        exampleSteps: ['1/8 → A=2000, B=250, C=31.25.', 'CI = 6000 + 750 + 31.25 = ₹6,781.25.'],
      },
    ],
  },
  {
    id: 'time-work', rank: 9, tier: 2, name: 'Time & Work / Pipes',
    rbiWeight: 'Medium–High', bankWeight: '2 Qs',
    tagline: 'LCM Total-Work units & negative leak tags',
    shortcuts: [
      {
        id: 'tw-lcm', title: 'LCM Total-Work Units', tradTime: '75s', fastTime: '22s',
        cue: '2–3 workers with mid-way leaves.',
        rule: 'Total Work = LCM(days) → clean integer daily efficiencies.',
        exampleQuestion: 'A in 12d, B in 15d. Both work 4d, then A leaves. Days left for B?',
        exampleSteps: ['LCM=60 → Eff A=5, B=4. 4d=36u; 24/4 = 6d.'],
      },
    ],
  },
  {
    id: 'tsd', rank: 10, tier: 2, name: 'Time, Speed & Distance',
    rbiWeight: 'Medium–High', bankWeight: '2 Qs',
    tagline: 'Speed-time inversion & stream half-diff',
    shortcuts: [
      {
        id: 'tsd-inv', title: 'Constant-Distance Ratio Inversion', tradTime: '60s', fastTime: '12s',
        cue: 'Walking at a/b speed causes T min delay.',
        rule: 'Speed a:b → Time b:a; |b−a| equals delay.',
        exampleQuestion: 'At 4/5 usual speed, 12 min late. Usual time?',
        exampleSteps: ['Time 4:5 (gap 1u = 12m) → 48 mins.'],
      },
    ],
  },
  {
    id: 'mixture', rank: 11, tier: 2, name: 'Mixture & Alligation',
    rbiWeight: 'Medium–High', bankWeight: '1–2 Qs',
    tagline: 'Constant-component locking & criss-cross alligation',
    shortcuts: [
      {
        id: 'mix-lock', title: 'Constant-Component Locking', tradTime: '55s', fastTime: '15s',
        cue: 'Only water added to shift ratio.',
        rule: 'Equalize untouched liquid units; diff = added volume.',
        exampleQuestion: '60L mix milk:water 3:1 → make 3:2.',
        exampleSteps: ['4u = 60L → 1u = 15L water added.'],
      },
    ],
  },
  {
    id: 'averages', rank: 12, tier: 2, name: 'Averages & Ages',
    rbiWeight: 'Medium', bankWeight: '1–2 Qs',
    tagline: 'Replacement deviation jump',
    shortcuts: [
      {
        id: 'avg-rep', title: 'Replacement Deviation Jump', tradTime: '45s', fastTime: '10s',
        cue: '1 person replaced shifts avg by Δ.',
        rule: 'New = Old ± (N × Δ).',
        exampleQuestion: '12 people avg +1.5 kg when 58 kg replaced.',
        exampleSteps: ['58 + 12×1.5 = 76 kg.'],
      },
    ],
  },
  {
    id: 'quantity-comp', rank: 13, tier: 3, name: 'Quantity Comparison (Q1 vs Q2)',
    rbiWeight: 'High · RBI Grade B', bankWeight: '3–5 Qs · Mains',
    tagline: 'Early magnitude dominance',
    shortcuts: [
      {
        id: 'qc-dom', title: 'Magnitude Dominance Cut-Off', tradTime: '90s', fastTime: '32s',
        cue: 'Two multi-step expressions.',
        rule: 'Solve Q1 cleanly, bound Q2 early.',
        exampleQuestion: 'Q1: 2-yr CI 10% on ₹10k. Q2: 2-yr SI 8% on ₹12k.',
        exampleSteps: ['Q1=₹2,100, Q2=₹1,920 → Q1 > Q2.'],
      },
    ],
  },
  {
    id: 'data-sufficiency', rank: 14, tier: 3, name: 'Data Sufficiency',
    rbiWeight: '3–5 Qs · Grade B', bankWeight: '3–5 Qs · Mains',
    tagline: 'Independent equation count',
    shortcuts: [
      {
        id: 'ds-eq', title: 'Independent Equation Count', tradTime: '80s', fastTime: '24s',
        cue: 'Testing solvability of Stmt I & II.',
        rule: 'Count unknowns vs independent equations without computing the final value.',
        exampleQuestion: '2-digit number: (I) sum=9 (II) reverse adds 27.',
        exampleSteps: ['2 unknowns, 2 linear eqns → Both I & II sufficient.'],
      },
    ],
  },
  {
    id: 'pnc-prob', rank: 15, tier: 3, name: 'P&C and Probability',
    rbiWeight: '1–2 Qs', bankWeight: '1–2 Qs',
    tagline: 'At-least-one complement rule',
    shortcuts: [
      {
        id: 'prob-comp', title: 'At-Least-One Complement', tradTime: '70s', fastTime: '18s',
        cue: 'Probability of "at least one".',
        rule: 'Compute 1 − P(None).',
        exampleQuestion: '4 red, 5 blue balls. Draw 2. Find P(≥1 red).',
        exampleSteps: ['1 − C(5,2)/C(9,2) = 1 − 10/36 = 13/18.'],
      },
    ],
  },
  {
    id: 'mensuration', rank: 16, tier: 3, name: 'Mensuration (2D & 3D)',
    rbiWeight: '1–2 Qs', bankWeight: '1–2 Qs',
    tagline: 'Divisibility-by-11 π scan & Pythagorean triplets',
    shortcuts: [
      {
        id: 'mens-11', title: 'Divisibility-by-11 Scan', tradTime: '65s', fastTime: '14s',
        cue: 'π = 22/7 exact options.',
        rule: 'Check alternating digit sum = 0 or 11.',
        exampleQuestion: 'Cylinder CSA r=14 cm, h=15 cm.',
        exampleSteps: ['2×(22/7)×14×15 = 1,320 cm².'],
      },
    ],
  },
];
