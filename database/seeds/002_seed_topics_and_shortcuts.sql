-- QuantCraft Seed Data: Default User + All 16 RBI-First & Bank Topics + 48 Exam-Tested Shortcuts
-- Idempotent (ON CONFLICT DO UPDATE) so re-running safely refreshes curriculum content.

INSERT INTO users (email, display_name, exam_track, theme, daily_drill_goal, streak_days, last_active_date)
VALUES ('aspirant@quantcraft.app', 'RBI Aspirant', 'RBI Grade B', 'light', 30, 7, CURRENT_DATE)
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- 16 PRIORITY-RANKED TOPICS (RBI FIRST -> BANK PO/CLERK)
-- ============================================================================
INSERT INTO topics (id, rank, tier, name, rbi_weight, bank_weight, tagline) VALUES
  ('di',              1, 1, 'Data Interpretation (DI)',          '10–15 Qs · RBI Grade B Core', '10–15 Qs', 'Caselets, Missing Tables, Bar/Line/Pie & Arithmetic DI'),
  ('number-series',   2, 1, 'Number Series (Wrong & Missing)',   '5 Qs · Heavy Wrong Series',   '5 Qs',     'Decimal ladders, double-difference scans & cube anchors'),
  ('quadratic',       3, 1, 'Quadratic Equations',               '5 Qs · Speed Anchor',         '5 Qs',     'Sign-table bypass & split-factoring without formula'),
  ('approximation',   4, 1, 'Simplification & Approximation',    '5–10 Qs · RBI Asst Core',     '5–15 Qs',  'Digit-sum, unit-digit & BODMAS rounding windows'),
  ('percentage',      5, 2, 'Percentage & Ratio-Proportion',     '2–3 Qs + Powers All DI',      '2–3 Qs',   '1/2–1/20 fraction table, AB rule & cross-ratio shifts'),
  ('profit-loss',     6, 2, 'Profit, Loss & Discount',           '2–3 Qs · High RBI Yield',     '2–3 Qs',   'CP:MP direct ratio, dishonest dealer & successive discount'),
  ('si-ci',           7, 2, 'Simple & Compound Interest',        '2–3 Qs · RBI Banking Core',   '1–2 Qs',   '2-yr/3-yr CI-SI difference formulas & ratio tree method'),
  ('time-work',       8, 2, 'Time, Work & Wages',                '1–2 Qs · Caselet Favorite',   '1–2 Qs',   'LCM total-work units, leaving-early & MDH chain rule'),
  ('tsd',             9, 2, 'Time, Speed & Distance',            '1–2 Qs · Trains & Relative',  '1–2 Qs',   '5/18 conversion, inverse speed-time ratio & harmonic mean'),
  ('mixtures',       10, 2, 'Mixtures & Alligation',             '1–2 Qs · Replacement Focus',  '1–2 Qs',   'Cross-alligation ratio & repeated replacement power formula'),
  ('averages',       11, 2, 'Averages & Ages',                   '1–2 Qs · Deviation Speed',    '1–2 Qs',   'Zero-sum deviation from assumed mean & constant age gap'),
  ('partnership',    12, 2, 'Partnership',                       '1 Q · Clean Ratio Pick',      '1 Q',      'Capital × Time ratio reduction before multiplication'),
  ('boats',          13, 3, 'Boats & Streams',                   '1 Q · Upstream/Downstream',   '1 Q',      'Midpoint sum/diff trick & fixed-distance time ratio'),
  ('pipes',          14, 3, 'Pipes & Cisterns',                  '1 Q · Negative Efficiency',   '1 Q',      'Signed LCM flow units & alternate-hour cycle grouping'),
  ('pnc-prob',       15, 3, 'Permutation, Combination & Prob.',  '1–2 Qs · RBI Grade B Twist',  '1–2 Qs',   'Complementary 1 − P(none), tie-together & gap method'),
  ('mensuration',    16, 3, 'Mensuration (2D & 3D)',             '1–2 Qs · 11-Divisibility',    '1–2 Qs',   'π = 22/7 divisibility scan, scale-factor k²/k³ & recast volume')
ON CONFLICT (id) DO UPDATE SET
  rank = EXCLUDED.rank,
  tier = EXCLUDED.tier,
  name = EXCLUDED.name,
  rbi_weight = EXCLUDED.rbi_weight,
  bank_weight = EXCLUDED.bank_weight,
  tagline = EXCLUDED.tagline;

-- ============================================================================
-- 48 EXAM-TESTED SHORTCUTS (3 PER TOPIC ACROSS ALL 16 TOPICS)
-- ============================================================================
INSERT INTO shortcuts (
  id, topic_id, title, priority_order, difficulty,
  trad_time_sec, fast_time_sec, exam_cue, shortcut_rule,
  example_question, example_steps, generator_key, tags
) VALUES
  -- 1. DATA INTERPRETATION (3)
  (
    'di-frac', 'di', 'Fraction-Base Percentage Change', 1, 'moderate', 65, 14,
    'Comparing two bars or table cells for "% more or less".',
    'Reduce A : B first, then read (Diff / Base) directly from your 1/2–1/20 fraction table.',
    'Branch A disbursed ₹840 Cr and Branch B disbursed ₹960 Cr. By what % is B higher than A?',
    '["Cancel 120 from both values: 840 : 960 = 7 : 8.", "Difference = 8 − 7 = 1 on base 7.", "Recall 1/7 = 14.28% directly without long division."]'::jsonb,
    'di_percent_change', ARRAY['rbi-core', 'di', 'percentage']
  ),
  (
    'di-deg', 'di', 'Pie Degree-to-% Anchor (18° = 5%)', 2, 'foundation', 50, 10,
    'Pie chart sectors labeled in degrees instead of percentages.',
    'Anchor 36° = 10%, 18° = 5%, 3.6° = 1%. Subtract/add angles before multiplying by the total.',
    'Total RBI liquidity allocation is ₹4,500 Cr. Sector X = 79.2° and Sector Y = 43.2°. Find their difference.',
    '["Subtract degrees first: 79.2° − 43.2° = 36°.", "Convert 36° directly to 10% (since 360° = 100%).", "10% of ₹4,500 Cr = ₹450 Cr."]'::jsonb,
    'di_pie_degree', ARRAY['rbi-core', 'di', 'pie']
  ),
  (
    'di-avg-dev', 'di', 'Assumed-Mean DI Average', 3, 'moderate', 75, 18,
    'Finding the average of 5–6 large 3- or 4-digit bar values.',
    'Pick a clean round base B near the middle, sum signed deviations, divide by N, and add to B.',
    'Quarterly deposits (₹ Cr): 412, 396, 428, 404, 415. Find the average.',
    '["Pick base B = 410.", "Deviations: +2, −14, +18, −6, +5 → sum = +5.", "Average = 410 + (5 / 5) = 411 ₹ Cr."]'::jsonb,
    NULL, ARRAY['di', 'average']
  ),

  -- 2. NUMBER SERIES (3)
  (
    'ns-dec', 'number-series', '0.5× Decimal Multiplier Ladder', 1, 'moderate', 70, 20,
    'Term 2 drops near half of Term 1, then climbs smoothly with .5 endings.',
    'Test ×0.5, ×1, ×1.5, ×2, ×2.5, ×3 with a matching additive offset (+0.5, +1, +1.5…).',
    'Find the wrong number: 16, 9, 10, 16.5, 36, 90, 273',
    '["Check 16 × 0.5 + 1 = 9, then 9 × 1 + 1 = 10, then 10 × 1.5 + 1.5 = 16.5.", "Pattern is ×k + k from k = 1 onward; next should be 16.5 × 2 + 2 = 35.", "Verify: 35 × 2.5 + 2.5 = 90 and 90 × 3 + 3 = 273 → 36 is wrong."]'::jsonb,
    'number_series_decimal', ARRAY['rbi-core', 'wrong-series']
  ),
  (
    'ns-dd', 'number-series', 'Double-Difference Scan', 2, 'moderate', 60, 18,
    'Steady growth where 1st differences look irregular.',
    'Compute 1st differences, then 2nd differences—RBI/Bank series almost always reveal a clean AP or prime gap.',
    'Find the missing term: 12, 20, 38, 70, 120, ?',
    '["1st differences: 8, 18, 32, 50.", "2nd differences: 10, 14, 18 (AP with +4) → next 2nd diff = 22.", "Next 1st diff = 50 + 22 = 72 → Answer = 120 + 72 = 192."]'::jsonb,
    NULL, ARRAY['missing-series', 'bank-core']
  ),
  (
    'ns-cube', 'number-series', 'n³ ± n² / n² ± n Anchor Recognition', 3, 'advanced', 75, 22,
    'Numbers sit 1–12 units away from perfect cubes (8, 27, 64, 125, 216, 343).',
    'Map each term against nearest n³ or n² to expose n³ − n², n³ + n, or prime² ± 1 instantly.',
    'Find the missing term: 0, 4, 18, 48, 100, ?',
    '["Spot proximity to cubes: 1³−1²=0, 2³−2²=4, 3³−3²=18, 4³−4²=48, 5³−5²=100.", "Next term is 6³ − 6² = 216 − 36.", "Answer = 180."]'::jsonb,
    NULL, ARRAY['rbi-core', 'cubes']
  ),

  -- 3. QUADRATIC EQUATIONS (3)
  (
    'quad-sign', 'quadratic', 'Instant Sign-Table Bypass', 1, 'foundation', 45, 6,
    'Comparing roots of two quadratics ax² + bx + c = 0.',
    '(+,+) → (−,−); (−,+) → (+,+). If both constants c₁, c₂ < 0, answer is immediately CND (Cannot Be Determined).',
    'I: x² − 13x + 42 = 0   II: y² + 9y + 20 = 0. Compare x and y.',
    '["Equation I has signs (−, +) → both x roots are strictly positive.", "Equation II has signs (+, +) → both y roots are strictly negative.", "Without factoring a single number: x > y."]'::jsonb,
    'quad_sign_roots', ARRAY['bank-core', 'speed-anchor']
  ),
  (
    'quad-coeff', 'quadratic', 'Cross-Multiply Leading Coefficient', 2, 'moderate', 55, 16,
    'Non-unit leading coefficients a₁ ≠ 1 or a₂ ≠ 1 in quadratic comparisons.',
    'Instead of dividing roots by a₁ and a₂, multiply x-roots by a₂ and y-roots by a₁ to keep integers.',
    'I: 2x² − 7x + 6 = 0   II: 3y² − 10y + 8 = 0.',
    '["Raw split factors: x → (+4, +3) before ÷2; y → (+6, +4) before ÷3.", "Cross-multiply by opposite leading coeffs: x×3 → (+12, +9); y×2 → (+12, +8).", "Compare {12, 9} vs {12, 8}: 9 > 8 and 9 < 12 → CND (No relation)."]'::jsonb,
    'quad_sign_roots', ARRAY['bank-core', 'quadratic']
  ),
  (
    'quad-square', 'quadratic', 'Even-Power vs Radical Trap', 3, 'foundation', 30, 5,
    'x² = k versus y = √k.',
    'x² = k yields TWO roots (+√k, −√k), while y = √k yields ONLY the principal positive root (+√k) → x ≤ y.',
    'I: x² = 289   II: y = √289. Compare x and y.',
    '["From x² = 289, x = +17 or −17.", "From y = √289, y = +17 only.", "Comparing {+17, −17} against +17 gives x ≤ y."]'::jsonb,
    NULL, ARRAY['trap-buster', 'quadratic']
  ),

  -- 4. SIMPLIFICATION & APPROXIMATION (3)
  (
    'app-pct-swap', 'approximation', 'Percentage Commutative Swap (a% of b = b% of a)', 1, 'foundation', 40, 8,
    'Ugly percentage of a clean number (e.g., 48% of 250 or 64% of 125).',
    'Swap a% of b into b% of a whenever b/100 is a clean fraction (250% = 2.5×, 125% = 5/4×).',
    'Evaluate: 48% of 250 + 36% of 125',
    '["Swap 48% of 250 → 250% of 48 = 2.5 × 48 = 120.", "Swap 36% of 125 → 125% of 36 = (5/4) × 36 = 45.", "Sum: 120 + 45 = 165."]'::jsonb,
    'approx_pct_swap', ARRAY['rbi-asst', 'simplification']
  ),
  (
    'app-unit', 'approximation', 'Unit-Digit & Digit-Sum Elimination', 2, 'foundation', 45, 10,
    'Exact simplification with 5 options ending in distinct last digits.',
    'Compute only the last digit (mod 10) or digital root (mod 9) across operations before full arithmetic.',
    'Find the exact value: 347 × 18 + 629 − 412',
    '["Unit digits: (7 × 8) = 56 → 6.", "6 + 9 − 2 = 13 → unit digit is 3.", "Cross-check digital root (mod 9): (5 × 0) + 8 − 7 = 1 → pick the unique option ending in 3 with digit-sum 1."]'::jsonb,
    NULL, ARRAY['rbi-asst', 'speed-calc']
  ),
  (
    'app-round', 'approximation', 'Compensated Rounding Window', 3, 'moderate', 50, 14,
    'Approximation questions with decimals like 24.92% × 799.8 ÷ 19.94.',
    'Round to nearest friendly integers and balance upward/downward nudges so errors cancel.',
    'Approximate: 24.92% of 799.84 + √624.9 × 11.96',
    '["Round cleanly: 25% of 800 + √625 × 12.", "Compute: 200 + 25 × 12 = 200 + 300.", "Answer ≈ 500."]'::jsonb,
    NULL, ARRAY['rbi-asst', 'approximation']
  ),

  -- 5. PERCENTAGE & RATIO (3)
  (
    'pct-ab', 'percentage', 'Constant-Product AB Rule', 1, 'foundation', 50, 8,
    'Price rises by x%, by what % must consumption fall to keep expenditure constant?',
    'If A rises by +n/d, B must fall by −n/(d+n). If A falls by −n/d, B rises by +n/(d−n).',
    'Fuel price rises by 25%. By what % must a household cut consumption to keep spend unchanged?',
    '["Convert +25% to fraction: +1/4.", "Apply AB rule: drop = 1 / (4 + 1) = 1/5.", "Convert 1/5 → 20% reduction."]'::jsonb,
    'pct_ab_rule', ARRAY['percentage', 'rbi-core']
  ),
  (
    'pct-succ', 'percentage', 'Net Successive % Formula (a + b + ab/100)', 2, 'foundation', 45, 10,
    'Two consecutive percentage changes (price hike + discount, or 2-year growth).',
    'Net change = a + b + (a×b)/100, keeping signs (+ for increase, − for decrease).',
    'A bank''s NPA rose 20% in Q1 and fell 15% in Q2. Find the net % change.',
    '["Plug a = +20, b = −15 into a + b + ab/100.", "20 − 15 + (20 × −15)/100 = 5 − 3.", "Net change = +2% increase."]'::jsonb,
    NULL, ARRAY['percentage', 'successive']
  ),
  (
    'ratio-cross', 'percentage', 'Cross-Multiplication Ratio Shift', 3, 'moderate', 65, 18,
    'Initial ratio a:b changes to c:d after adding/subtracting k to both terms.',
    'Equalize the gap (b − a) and (d − c) when the same value k is added to both; 1 unit = k / shift.',
    'Ratio of officers to clerks is 3 : 5. Adding 12 to each makes it 5 : 7. Find original officers.',
    '["Check gaps: (5 − 3) = 2 and (7 − 5) = 2 — already equal!", "Shift per term = 5 − 3 = 2 units = 12 → 1 unit = 6.", "Original officers = 3 × 6 = 18."]'::jsonb,
    NULL, ARRAY['ratio', 'arithmetic']
  ),

  -- 6. PROFIT, LOSS & DISCOUNT (3)
  (
    'pl-cpmp', 'profit-loss', 'Direct CP : MP Ratio Formula', 1, 'moderate', 65, 12,
    'Given discount D% and profit P%, find Cost Price or Marked Price.',
    'CP / MP = (100 − D) / (100 + P). Plug values directly without assuming CP = 100.',
    'After giving a 20% discount, a merchant earns 25% profit. If MP = ₹1,250, find CP.',
    '["CP / MP = (100 − 20) / (100 + 25) = 80 / 125 = 16 / 25.", "Since 25 units = ₹1,250 → 1 unit = ₹50.", "CP = 16 × 50 = ₹800."]'::jsonb,
    'profit_loss_ratio', ARRAY['rbi-core', 'profit-loss']
  ),
  (
    'pl-dishonest', 'profit-loss', 'Dishonest Dealer Multiplier Chain', 2, 'moderate', 60, 15,
    'Seller uses false weight (e.g., 800g for 1kg) and/or marks up price.',
    'Net factor = (Price Received / Price Paid) × (Claimed Weight / Actual Weight).',
    'A trader marks up goods by 20% and uses an 800g weight instead of 1,000g. Find profit %.',
    '["Price multiplier = 120 / 100 = 6/5; Weight multiplier = 1000 / 800 = 5/4.", "Total factor = (6/5) × (5/4) = 6/4 = 3/2 = 1.50.", "Profit = (1.50 − 1) × 100 = 50%."]'::jsonb,
    NULL, ARRAY['profit-loss', 'bank-core']
  ),
  (
    'pl-same-sp', 'profit-loss', 'Same SP, Equal Gain & Loss % (−x²/100)', 3, 'foundation', 40, 6,
    'Two articles sold at the exact same SP, one at +x% profit and one at −x% loss.',
    'Always results in a net LOSS of (x² / 100)%.',
    'Two bonds are sold for ₹9,900 each — one at 10% gain and one at 10% loss. Find net % gain/loss.',
    '["Apply −x² / 100 with x = 10.", "−(10² / 100) = −1%.", "Net result: 1% loss."]'::jsonb,
    NULL, ARRAY['profit-loss', 'speed-anchor']
  ),

  -- 7. SIMPLE & COMPOUND INTEREST (3)
  (
    'sici-diff2', 'si-ci', '2-Year & 3-Year CI − SI Difference', 1, 'moderate', 75, 14,
    'Given difference between CI and SI for 2 or 3 years at R% p.a.',
    '2 yrs: D = P(R/100)².  3 yrs: D = P(R/100)² × (300 + R)/100.',
    'The CI − SI difference on a sum for 2 years at 10% p.a. is ₹240. Find the Principal.',
    '["Write 240 = P × (10 / 100)² = P / 100.", "Solve for P: P = 240 × 100.", "Principal = ₹24,000."]'::jsonb,
    'si_ci_diff', ARRAY['rbi-core', 'si-ci']
  ),
  (
    'sici-tree', 'si-ci', 'Fraction-Power Principal Assumption', 2, 'moderate', 70, 18,
    'Compound interest with fractional rate (12.5%, 16.67%, 20%) over t years.',
    'Convert R% to 1/n and assume Principal = n^t so every year''s interest stays a clean integer.',
    'Find CI on ₹6,400 at 12.5% p.a. for 2 years.',
    '["12.5% = 1/8 → ratio per year is 8 → 9.", "For 2 years: 8² : 9² = 64 : 81 (CI = 17 units).", "Since 64 units = ₹6,400 → 1 unit = ₹100 → CI = ₹1,700."]'::jsonb,
    NULL, ARRAY['si-ci', 'ratio']
  ),
  (
    'sici-double', 'si-ci', 'CI Exponential Doubling/Tripling Cycle', 3, 'foundation', 45, 7,
    'A sum doubles/triples in T years under compound interest; when does it reach k^m times?',
    'If a sum becomes k× in T years, it becomes k^m× in m × T years.',
    'A deposit triples in 4 years at CI. In how many years will it become 27 times?',
    '["Express 27 as a power of 3: 27 = 3³ (so m = 3).", "Multiply cycle time by exponent: 3 × 4 years.", "Answer = 12 years."]'::jsonb,
    NULL, ARRAY['si-ci', 'bank-core']
  ),

  -- 8. TIME, WORK & WAGES (3)
  (
    'tw-lcm', 'time-work', 'LCM Total-Work Units', 1, 'foundation', 60, 14,
    'A and B finish a job in a and b days; find combined or staggered completion.',
    'Set Total Work = LCM(a, b). Efficiency = Work / Days. Never work with 1/a + 1/b fractions.',
    'A completes an audit in 12 days and B in 18 days. How long together?',
    '["Take Total Work = LCM(12, 18) = 36 units.", "Efficiencies: A = 3 units/day, B = 2 units/day → combined = 5 units/day.", "Time = 36 / 5 = 7.2 days."]'::jsonb,
    'time_work_lcm', ARRAY['time-work', 'rbi-core']
  ),
  (
    'tw-leave', 'time-work', 'Leaving-Before-Completion Add-Back Trick', 2, 'moderate', 75, 16,
    'A leaves k days before the work finishes.',
    'Do NOT let A leave: add (A''s efficiency × k) to Total Work, then divide by combined efficiency.',
    'A (10d) and B (15d) start together; A leaves 2 days before completion. Find total days.',
    '["Total Work = LCM(10, 15) = 30 units (A = 3/d, B = 2/d).", "Add A''s 2 missed days: 30 + (3 × 2) = 36 units.", "Divide by combined rate (5/d): 36 / 5 = 7.2 days."]'::jsonb,
    NULL, ARRAY['time-work', 'caselet']
  ),
  (
    'tw-mdh', 'time-work', 'MDH / W Chain Rule', 3, 'foundation', 50, 12,
    'Men, Days, Hours, and Work changing between two scenarios.',
    'Use (M₁ × D₁ × H₁) / W₁ = (M₂ × D₂ × H₂) / W₂ and cancel common factors before multiplying.',
    '15 analysts clear 300 files in 8 days. How many days for 20 analysts to clear 500 files?',
    '["Set up: (15 × 8) / 300 = (20 × D) / 500.", "Simplify both sides: 120 / 300 = 2/5, and 20D / 500 = D / 25.", "D = 25 × (2/5) = 10 days."]'::jsonb,
    NULL, ARRAY['time-work', 'chain-rule']
  ),

  -- 9. TIME, SPEED & DISTANCE (3)
  (
    'tsd-ratio', 'tsd', 'Inverse Speed–Time Ratio', 1, 'moderate', 65, 12,
    'Same distance covered at two speeds, arriving early/late by Δt minutes.',
    'For fixed distance, S₁ : S₂ = T₂ : T₁. Map the ratio gap directly to Δt.',
    'Walking at 4/5 of usual speed, a commuter is 12 min late. Find usual travel time.',
    '["Speed ratio = 5 : 4 → Time ratio = 4 : 5.", "Gap = 5 − 4 = 1 unit = 12 minutes.", "Usual time = 4 × 12 = 48 minutes."]'::jsonb,
    'speed_time_ratio', ARRAY['tsd', 'bank-core']
  ),
  (
    'tsd-avg', 'tsd', 'Harmonic Mean Equal-Distance Average Speed', 2, 'foundation', 45, 9,
    'Equal distance covered onward at x km/h and back at y km/h.',
    'Average Speed = 2xy / (x + y) — never (x + y)/2.',
    'A van travels from Branch A to B at 40 km/h and returns at 60 km/h. Find average speed.',
    '["Plug x = 40, y = 60 into 2xy / (x + y).", "2 × 40 × 60 / (40 + 60) = 4800 / 100.", "Average speed = 48 km/h."]'::jsonb,
    NULL, ARRAY['tsd', 'average-speed']
  ),
  (
    'tsd-train', 'tsd', 'Train Crossing 5/18 Instant Conversion', 3, 'foundation', 50, 12,
    'Train in km/h crossing a pole, platform, or another train in seconds.',
    'Multiply km/h by 5/18 for m/s. Sum lengths for platform/train; add speeds for opposite, subtract for same direction.',
    'A 180 m train at 72 km/h crosses a 220 m platform. Find crossing time.',
    '["Convert speed: 72 × (5/18) = 20 m/s.", "Total distance = 180 + 220 = 400 m.", "Time = 400 / 20 = 20 seconds."]'::jsonb,
    NULL, ARRAY['tsd', 'trains']
  ),

  -- 10. MIXTURES & ALLIGATION (3)
  (
    'mix-allig', 'mixtures', 'Cross-Alligation Ratio', 1, 'moderate', 60, 12,
    'Blending two items/rates/solutions to hit a target mean.',
    'Write Cheap (C) and Dear (D) on top, Mean (M) in center → Quantity ratio = (D − M) : (M − C).',
    'In what ratio must 12% and 20% saline solutions be mixed to get a 15% solution?',
    '["Compute cross-differences: (20 − 15) = 5 and (15 − 12) = 3.", "Ratio of 12% : 20% = 5 : 3."]'::jsonb,
    'mixtures_alligation', ARRAY['mixtures', 'rbi-core']
  ),
  (
    'mix-replace', 'mixtures', 'Repeated Replacement Power Formula', 2, 'moderate', 75, 16,
    'Draw x litres from a V-litre vessel and replace with water, repeated n times.',
    'Remaining pure liquid = V × (1 − x/V)^n.',
    'From 40 L of pure milk, 4 L is drawn and replaced with water twice. Find milk left.',
    '["Fraction remaining per cycle = 1 − 4/40 = 9/10.", "After 2 cycles: 40 × (9/10)² = 40 × 0.81.", "Milk remaining = 32.4 litres."]'::jsonb,
    NULL, ARRAY['mixtures', 'replacement']
  ),
  (
    'mix-const', 'mixtures', 'Unchanged-Component Ratio Lock', 3, 'moderate', 55, 14,
    'Only water (or only milk) is added to change a mixture ratio.',
    'Equalize the ratio units of the UNCHANGED component; the jump in the other component equals added litres.',
    'In 60 L of milk:water = 3:2, how much water makes it 3:4?',
    '["Milk units are already equal (3 in both 3:2 and 3:4).", "Initial total = 5 units = 60 L → 1 unit = 12 L.", "Water jumps from 2 to 4 units (+2 units) = 24 L."]'::jsonb,
    NULL, ARRAY['mixtures', 'ratio']
  ),

  -- 11. AVERAGES & AGES (3)
  (
    'avg-replace', 'averages', 'Replacement Weight Shift (New = Old ± N×Δ)', 1, 'foundation', 50, 8,
    'One member is replaced in a group of N, shifting the average by Δ.',
    'New value = Replaced value + (N × Δ) for increase, or − (N × Δ) for decrease.',
    'Replacing a 54 kg member in an 8-person team raises the average by 1.5 kg. Find the new member''s weight.',
    '["Total weight gain = 8 × 1.5 = +12 kg.", "New weight = 54 + 12 = 66 kg."]'::jsonb,
    NULL, ARRAY['averages', 'speed-anchor']
  ),
  (
    'age-gap', 'averages', 'Constant Age-Difference Ratio Lock', 2, 'moderate', 60, 14,
    'Ratio of two ages given at two different points in time.',
    'Age difference never changes: scale both ratios so their internal gaps match, then map unit shift to years.',
    'A : B is 3 : 5 now. After 6 years it becomes 2 : 3. Find A''s present age.',
    '["Gaps: (5 − 3) = 2 and (3 − 2) = 1 → multiply 2:3 by 2 to get 4:6.", "Shift from 3:5 to 4:6 is +1 unit = 6 years.", "A''s present age = 3 × 6 = 18 years."]'::jsonb,
    NULL, ARRAY['ages', 'ratio']
  ),
  (
    'avg-consec', 'averages', 'Consecutive Series Middle-Term Rule', 3, 'foundation', 35, 6,
    'Average of N consecutive integers, evens, or odds.',
    'Average equals the exact middle term (or midpoint of the two middle terms).',
    'The average of 7 consecutive odd numbers is 39. Find the largest number.',
    '["Middle (4th) term = 39.", "Step +2 three times to reach the 7th term: 39 + 6.", "Largest number = 45."]'::jsonb,
    NULL, ARRAY['averages', 'bank-core']
  ),

  -- 12. PARTNERSHIP (3)
  (
    'part-ct', 'partnership', 'Reduce C × T Before Multiplying', 1, 'foundation', 55, 12,
    'Partners invest large capitals (e.g., ₹45,000, ₹60,000) for different months.',
    'Strip trailing zeros and common factors from capitals and months first, then multiply C × T.',
    'A invests ₹45,000 for 8 months; B invests ₹60,000 for 6 months. Find profit share ratio.',
    '["Cancel ₹15,000 from capitals: 45k : 60k → 3 : 4.", "Cancel 2 from months: 8 : 6 → 4 : 3.", "Profit ratio = (3×4) : (4×3) = 12 : 12 = 1 : 1."]'::jsonb,
    NULL, ARRAY['partnership', 'ratio']
  ),
  (
    'part-work', 'partnership', 'Working-Partner Salary Deduct-First', 2, 'moderate', 65, 16,
    'Active partner receives x% of total profit as salary; remainder split by capital.',
    'Compute remaining (100 − x)% pool once, split by capital ratio, then add x% back to active partner.',
    'A (active) gets 20% of ₹50,000 profit; rest is split 3:2 between A and B. Find A''s total share.',
    '["A''s salary = 20% of ₹50,000 = ₹10,000; remaining = ₹40,000.", "A''s capital share = (3/5) × ₹40,000 = ₹24,000.", "A''s total = ₹10,000 + ₹24,000 = ₹34,000."]'::jsonb,
    NULL, ARRAY['partnership', 'arithmetic']
  ),
  (
    'part-change', 'partnership', 'Mid-Year Capital Slab Units', 3, 'moderate', 70, 18,
    'Partner adds or withdraws capital after m months.',
    'Compute unit-months in two slabs: (C₁ × m) + (C₂ × (12 − m)) after dividing all capitals by their GCD.',
    'A starts with ₹20k; after 4 months adds ₹10k. B invests ₹30k for 12 months. Find annual profit ratio.',
    '["Divide all capitals by ₹10k: A puts 2 for 4m, then 3 for 8m → 8 + 24 = 32.", "B puts 3 for 12m → 36.", "Profit ratio = 32 : 36 = 8 : 9."]'::jsonb,
    NULL, ARRAY['partnership']
  ),

  -- 13. BOATS & STREAMS (3)
  (
    'boat-mid', 'boats', 'Midpoint Sum/Diff (B = (D+U)/2, S = (D−U)/2)', 1, 'foundation', 40, 8,
    'Given downstream speed D and upstream speed U.',
    'Boat in still water B = (D + U)/2; Stream speed S = (D − U)/2.',
    'A boat goes 24 km downstream in 2 hr and 16 km upstream in 2 hr. Find still-water and stream speeds.',
    '["D = 24/2 = 12 km/h; U = 16/2 = 8 km/h.", "Boat speed B = (12 + 8)/2 = 10 km/h.", "Stream speed S = (12 − 8)/2 = 2 km/h."]'::jsonb,
    'boats_streams', ARRAY['boats', 'speed-anchor']
  ),
  (
    'boat-round', 'boats', 'Round-Trip Distance Formula', 2, 'moderate', 65, 14,
    'Total time T given for a round trip to a point and back.',
    'Distance d = T × (B² − S²) / (2B).',
    'Boat speed is 10 km/h, stream is 2 km/h. Round trip takes 5 hours. Find one-way distance.',
    '["Plug B = 10, S = 2, T = 5 into T × (B² − S²) / (2B).", "d = 5 × (100 − 4) / 20 = 5 × 96 / 20.", "One-way distance = 24 km."]'::jsonb,
    NULL, ARRAY['boats', 'bank-core']
  ),
  (
    'boat-ratio', 'boats', 'Upstream-to-Downstream Time Ratio', 3, 'moderate', 55, 12,
    'Boat takes k times as long upstream as downstream for the same distance.',
    'B / S = (k + 1) / (k − 1) directly via componendo-dividendo.',
    'A boat takes 3× as long upstream as downstream. If stream is 4 km/h, find boat speed.',
    '["Use B / S = (k + 1) / (k − 1) with k = 3 → (3+1)/(3−1) = 4/2 = 2/1.", "Since S = 4 km/h → B = 2 × 4 = 8 km/h."]'::jsonb,
    NULL, ARRAY['boats', 'ratio']
  ),

  -- 14. PIPES & CISTERNS (3)
  (
    'pipe-signed', 'pipes', 'Signed LCM Flow Units', 1, 'foundation', 55, 14,
    'Inlet pipes (+ve) combined with outlet/leak pipes (−ve).',
    'Set tank capacity = LCM(times); inlets get +rate, outlets get −rate; net rate = sum.',
    'Pipe A fills in 12 hr, B fills in 15 hr, Leak C empties in 20 hr. Find fill time with all open.',
    '["Capacity = LCM(12, 15, 20) = 60 units.", "Rates: A = +5, B = +4, C = −3 → Net = +6 units/hr.", "Fill time = 60 / 6 = 10 hours."]'::jsonb,
    'pipes_cisterns', ARRAY['pipes', 'lcm']
  ),
  (
    'pipe-alt', 'pipes', 'Alternate-Hour Cycle with Top-Fill Guard', 2, 'advanced', 80, 22,
    'Inlet and outlet open on alternate hours.',
    'Subtract the inlet''s single-hour fill BEFORE dividing by 2-hour net cycle so you do not overshoot full tank.',
    'Inlet fills in 6 hr (+2/hr on 12u tank), outlet empties in 12 hr (−1/hr). Opened alternately starting with inlet.',
    '["2-hr cycle adds +2 − 1 = +1 unit. Reserve last +2 units for final inlet turn → target 10 units.", "10 cycles = 20 hours reaches 10 units.", "Hour 21 (inlet) adds +2 → tank full in 21 hours."]'::jsonb,
    NULL, ARRAY['pipes', 'trap-buster']
  ),
  (
    'pipe-leak', 'pipes', 'Leak-Only Empty Time (ab / (b − a))', 3, 'foundation', 45, 9,
    'Pipe fills in a hours normally, but takes b hours with a bottom leak.',
    'Leak alone empties full tank in (a × b) / (b − a) hours.',
    'A tap fills a tank in 8 hr, but due to a leak it takes 10 hr. How long for the leak alone to empty it?',
    '["Plug a = 8, b = 10 into (a × b) / (b − a).", "(8 × 10) / (10 − 8) = 80 / 2.", "Leak empties full tank in 40 hours."]'::jsonb,
    NULL, ARRAY['pipes', 'speed-anchor']
  ),

  -- 15. PERMUTATION, COMBINATION & PROBABILITY (3)
  (
    'pnc-comp', 'pnc-prob', 'Complementary "At Least One" (1 − P(none))', 1, 'moderate', 70, 14,
    'Probability questions asking for "at least one red/defective/pass".',
    'Never sum 1, 2, 3… cases; compute 1 − P(zero successes) in one step.',
    'A bag has 4 red and 6 blue balls. 2 balls are drawn. Find P(at least 1 red).',
    '["P(no red = both blue) = C(6,2) / C(10,2) = 15 / 45 = 1/3.", "P(at least 1 red) = 1 − 1/3 = 2/3."]'::jsonb,
    NULL, ARRAY['rbi-core', 'probability']
  ),
  (
    'pnc-tie', 'pnc-prob', 'Tie-Together & Gap Method', 2, 'moderate', 60, 15,
    'Arranging letters/people where vowels stay together or never sit adjacent.',
    'Together: bundle as 1 block → (blocks)! × (internal)!. Never together: arrange others first, then pick gaps.',
    'In how many ways can letters of BANKER be arranged so vowels (A, E) stay together?',
    '["Bundle (AE) as 1 block + 4 consonants = 5 blocks → 5! = 120.", "Internal vowel swap: 2! = 2.", "Total arrangements = 120 × 2 = 240."]'::jsonb,
    NULL, ARRAY['pnc', 'arrangements']
  ),
  (
    'pnc-balls', 'pnc-prob', 'Sequential Without-Replacement Fraction', 3, 'foundation', 50, 11,
    'Drawing 2 or 3 items of specific colors without replacement.',
    'Multiply shrinking conditional fractions directly instead of expanding full factorials.',
    'From 5 green and 3 yellow tokens, 2 are drawn at random. Find P(both green).',
    '["1st draw green = 5/8; 2nd draw green = 4/7.", "Multiply & cancel: (5/8) × (4/7) = 5/14."]'::jsonb,
    NULL, ARRAY['probability', 'bank-core']
  ),

  -- 16. MENSURATION (3)
  (
    'mens-11', 'mensuration', 'π = 22/7 → 11-Divisibility Option Scan', 1, 'foundation', 60, 8,
    'Circle, cylinder, cone, or sphere area/volume where radius is not a multiple of 11.',
    'Since π = 22/7 introduces a factor of 11, check alternating digit-sum divisibility by 11 among the options first.',
    'Find the area of a circle of radius 14 cm (use π = 22/7).',
    '["Area = (22/7) × 14 × 14 = 22 × 28 = 616 cm².", "Quick 11-check on 616: (6 + 6) − 1 = 11 → divisible by 11!"]'::jsonb,
    NULL, ARRAY['mensuration', 'speed-anchor']
  ),
  (
    'mens-scale', 'mensuration', 'Scale Factor k → Area k² → Volume k³', 2, 'moderate', 50, 9,
    'Radius or side increases by p%; find % change in area or volume.',
    'Linear factor k = 1 + p/100 → Area scales by k², Volume scales by k³.',
    'If the radius of a sphere increases by 20%, find the % increase in its volume.',
    '["k = 1.2 (or 6/5).", "Volume factor = k³ = (6/5)³ = 216/125 = 1.728.", "Volume increases by +72.8%."]'::jsonb,
    NULL, ARRAY['mensuration', 'scaling']
  ),
  (
    'mens-recast', 'mensuration', 'Recast / Melted Volume Cancellation', 3, 'moderate', 65, 16,
    'A sphere/cylinder is melted and recast into N smaller cones/spheres.',
    'Write V_large = N × V_small symbolically and cancel π and common fractions before plugging numbers.',
    'A metallic sphere of radius 6 cm is melted into spheres of radius 2 cm. How many small spheres?',
    '["Cancel (4/3)π on both sides: N = R³ / r³ = (R / r)³.", "N = (6 / 2)³ = 3³.", "Answer = 27 small spheres."]'::jsonb,
    NULL, ARRAY['mensuration', '3d']
  )
ON CONFLICT (id) DO UPDATE SET
  topic_id = EXCLUDED.topic_id,
  title = EXCLUDED.title,
  priority_order = EXCLUDED.priority_order,
  difficulty = EXCLUDED.difficulty,
  trad_time_sec = EXCLUDED.trad_time_sec,
  fast_time_sec = EXCLUDED.fast_time_sec,
  exam_cue = EXCLUDED.exam_cue,
  shortcut_rule = EXCLUDED.shortcut_rule,
  example_question = EXCLUDED.example_question,
  example_steps = EXCLUDED.example_steps,
  generator_key = EXCLUDED.generator_key,
  tags = EXCLUDED.tags;
