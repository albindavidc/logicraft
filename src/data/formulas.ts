import type { Topic } from '../types';
import { QUANT_POSTER_SHEETS } from './formulaSheetsQuant';
import { EXTENDED_QUANT_SHEETS, PERCENTAGE_CONVERSION_TABLE } from './formulaSheetsExtendedQuant';
import { ADVANCED_QUANT_SHEETS } from './formulaSheetsAdvancedQuant';
import { PREP_SHEETS } from './formulaSheetsPrep';

export type FormulaCategory = Topic['category'] | 'TCS NQT & Coding';

export interface FormulaEntry {
  id: string;
  concept: string;
  latex: string;
  copyText: string;
  note?: string;
  example?: string;
}

export interface ReferenceTable {
  title: string;
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface WorkedStep {
  label?: string;
  latex?: string;
  text?: string;
}

export interface ReferenceSection {
  id: string;
  code?: string;
  title: string;
  description?: string;
  bullets?: string[];
  steps?: WorkedStep[];
  table?: ReferenceTable;
  warning?: string;
}

export interface FormulaSheet {
  id: string;
  topicId?: string;
  number: number;
  title: string;
  subtitle?: string;
  category: FormulaCategory;
  posterUrl?: string;
  tips?: string[];
  commonMistakes?: string[];
  formulas: FormulaEntry[];
  sections?: ReferenceSection[];
  tables?: ReferenceTable[];
}

export const PERCENTAGES_SHEET: FormulaSheet = {
  id: 'percentages',
  topicId: 't1',
  number: 1,
  title: 'Percentages',
  subtitle: 'Core Percentage, Value, Total, Change Formulas & Fraction Conversions',
  category: 'Quantitative Aptitude',
  formulas: [
    {
      id: 'pct-basic',
      concept: 'Percentage',
      example: '450 out of 600 → (450/600) × 100 = 75%',
      latex: '\\frac{\\text{Value}}{\\text{Total}} \\times 100',
      copyText: 'Percentage = (Value / Total) × 100',
    },
    {
      id: 'pct-value',
      concept: 'Value',
      latex: '\\frac{\\text{Percentage} \\times \\text{Total}}{100}',
      copyText: 'Value = (Percentage × Total) / 100',
    },
    {
      id: 'pct-total',
      concept: 'Total',
      latex: '\\frac{\\text{Value} \\times 100}{\\text{Percentage}}',
      copyText: 'Total = (Value × 100) / Percentage',
    },
    {
      id: 'pct-increase',
      concept: 'Percentage Increase',
      note: 'Also written as (Increase / Original) × 100',
      latex: '\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100',
      copyText: 'Percentage Increase = ((New - Old) / Old) × 100',
    },
    {
      id: 'pct-decrease',
      concept: 'Percentage Decrease',
      note: 'Also written as (Decrease / Original) × 100',
      latex: '\\frac{\\text{Old} - \\text{New}}{\\text{Old}} \\times 100',
      copyText: 'Percentage Decrease = ((Old - New) / Old) × 100',
    },
    {
      id: 'pct-new-val',
      concept: 'New Value After ±x%',
      note: 'Increase: (1 + x/100) · Decrease: (1 − x/100)',
      latex: '\\text{New} = \\text{Original} \\times \\left(1 \\pm \\frac{x}{100}\\right)',
      copyText: 'New Value = Original × (1 ± x/100)',
    },
    {
      id: 'pct-successive-2',
      concept: 'Two Successive % Changes',
      note: 'Use negative sign for decrease · never simply add successive %',
      example: '+20% then −10%: 20 − 10 − 2 = +8% increase',
      latex: '\\text{Net \\%} = a + b + \\frac{ab}{100}',
      copyText: 'Net % change = a + b + ab/100',
    },
    {
      id: 'pct-inc-dec',
      concept: 'Increase a% Then Decrease b%',
      note: 'Positive result = net increase · negative = net decrease',
      example: '+20% then −10%: 20 − 10 − (20×10)/100 = +8% increase',
      latex: '\\text{Net Change \\%} = a - b - \\frac{ab}{100}',
      copyText: 'Net Change % (increase a%, decrease b%) = a - b - ab/100',
    },
    {
      id: 'pct-successive-3',
      concept: 'Three Successive % Changes',
      latex: '\\text{Final} = \\text{Initial}\\left(1 \\pm \\frac{a}{100}\\right)\\left(1 \\pm \\frac{b}{100}\\right)\\left(1 \\pm \\frac{c}{100}\\right)',
      copyText: 'Final = Initial × (1 ± a/100) × (1 ± b/100) × (1 ± c/100)',
    },
    {
      id: 'pct-symmetry',
      concept: 'Commutative Percentage Identity',
      note: 'Swap x and y to simplify mental math',
      example: '82% of 150 = 150% of 82 = 82 + 41 = 123',
      latex: 'x\\% \\text{ of } y = y\\% \\text{ of } x',
      copyText: 'x% of y = y% of x',
    },
    {
      id: 'pct-consumption',
      concept: 'Consumption Change (Fixed Expenditure)',
      note: 'Use +r for price hike (reduction %), −r for price drop (increase %)',
      example: 'Price +25% → reduce consumption by 25/125 × 100 = 20%',
      latex: '\\text{Change \\%} = \\frac{r}{100 \\pm r} \\times 100',
      copyText: 'Consumption Change % (constant expenditure) = (r / (100 ± r)) × 100',
    },
    {
      id: 'pct-marks-two',
      concept: 'Max Marks (Two Candidates)',
      note: 'When one fails by F marks at a% and another exceeds pass marks by E at b%',
      example: '30% fails by 10, 40% exceeds by 15 → Max = (10+15)/(40-30) × 100 = 250',
      latex: '\\text{Max Marks} = \\frac{F + E}{b - a} \\times 100',
      copyText: 'Max Marks = ((Fail Gap + Excess Marks) / (b - a)) × 100',
    },
    {
      id: 'pct-venn-2',
      concept: 'Venn Diagram (2-Set Union)',
      note: 'x = A only · y = B only · z = both · w = neither · Total = x + y + z + w',
      example: 'Failed Sci 15%, Math 25%, both 10% → failed ≥1 = 30%, passed both = 70%',
      latex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B) = x + y + z',
      copyText: 'n(A ∪ B) = n(A) + n(B) - n(A ∩ B) = x + y + z',
    },
    {
      id: 'pct-venn-3',
      concept: 'Venn Diagram (3-Set Inclusion-Exclusion)',
      note: 'Regions: Only A, Only B, Only C, pair-only overlaps, all three, and none (W)',
      latex: 'n(A \\cup B \\cup C) = \\sum n(A) - \\sum n(A \\cap B) + n(A \\cap B \\cap C)',
      copyText: 'n(A ∪ B ∪ C) = n(A)+n(B)+n(C) - n(A∩B)-n(B∩C)-n(C∩A) + n(A∩B∩C)',
    },
    {
      id: 'pct-population',
      concept: 'Population Growth / Depreciation',
      note: 'Divide by (1 ± r/100)ⁿ to find population n years ago',
      example: '50,000 at +10% p.a. for 3 yrs → 50,000 × 1.1³ = 66,550',
      latex: 'P_n = P_0\\left(1 \\pm \\frac{r}{100}\\right)^n',
      copyText: 'P_n = P_0 × (1 ± r/100)^n',
    },
    {
      id: 'pct-error',
      concept: 'Percentage Error',
      note: 'Always divide by the true / actual value',
      example: 'Entered 320 instead of 400 → (80/400) × 100 = 20%',
      latex: '\\text{\\% Error} = \\frac{|\\text{Actual} - \\text{Observed}|}{\\text{Actual}} \\times 100',
      copyText: '% Error = (|Actual - Observed| / Actual) × 100',
    },
  ],
  sections: [
    {
      id: 'pct-venn-regions',
      code: 'VENN',
      title: 'Venn Diagram Equations (2-Set & 3-Set Regions)',
      description: 'Break every survey or exam pass/fail question into disjoint regions before substituting totals.',
      bullets: [
        '2-Set notation: x = A only, y = B only, z = both A and B (A ∩ B), w = neither A nor B.',
        'n(A) = x + z  ·  n(B) = y + z  ·  n(A ∩ B) = z  ·  n(A ∪ B) = x + y + z.',
        'Total Elements = x + y + z + w (100% in percentage problems).',
        '3-Set regions: Only A, Only B, Only C, (A & B not C), (A & C not B), (B & C not A), (A, B & C), and W (none).',
      ],
    },
    {
      id: 'pct-extracted-equations',
      code: 'EQ',
      title: 'Key Algebraic Identities & Question Equations',
      description: 'Recurring equation patterns extracted from core aptitude problem sets.',
      steps: [
        {
          label: 'Commutative Pair',
          latex: 'A = x\\% \\text{ of } y \\quad \\text{and} \\quad B = y\\% \\text{ of } x \\implies A = B',
        },
        {
          label: 'Nested Variables',
          latex: '50\\% \\text{ of } a\\% \\text{ of } b = 75\\% \\text{ of } b\\% \\text{ of } c \\implies c = \\frac{2}{3}a',
        },
        {
          label: 'Linear Solve Example',
          latex: 'y\\% \\text{ of } 500 + 1256 + 25\\% \\text{ of } 656 = 1500 \\implies y = 16',
        },
      ],
    },
  ],
  tables: [
    PERCENTAGE_CONVERSION_TABLE,
    {
      title: 'Standard Fraction-to-Percentage Reference Table (1/1 to 1/20)',
      headers: ['Fraction', 'Percentage', 'Fraction', 'Percentage'],
      rows: [
        ['1/1', '100%', '1/11', '9.09%'],
        ['1/2', '50%', '1/12', '8.33%'],
        ['1/3', '33.33%', '1/13', '7.69%'],
        ['1/4', '25%', '1/14', '7.14%'],
        ['1/5', '20%', '1/15', '6.66%'],
        ['1/6', '16.66%', '1/16', '6.25%'],
        ['1/7', '14.2857%', '1/17', '5.88%'],
        ['1/8', '12.5%', '1/18', '5.55%'],
        ['1/9', '11.11%', '1/19', '5.26%'],
        ['1/10', '10%', '1/20', '5%'],
      ],
      caption: 'Core unit fractions (1/1 through 1/20) for rapid percentage calculations.',
    },
  ],
};

export const FORMULA_SHEETS: FormulaSheet[] = [
  PERCENTAGES_SHEET,
  ...QUANT_POSTER_SHEETS,
  ...EXTENDED_QUANT_SHEETS,
  ...ADVANCED_QUANT_SHEETS,
  ...PREP_SHEETS,
];

/** Simple in-app lookup map — all equations are bundled directly in code (no database). */
export const FORMULA_SHEETS_BY_ID: Record<string, FormulaSheet> = Object.fromEntries(
  FORMULA_SHEETS.map((sheet) => [sheet.id, sheet])
);

export function getFormulaSheetById(id: string): FormulaSheet | undefined {
  return FORMULA_SHEETS_BY_ID[id];
}

export function getFormulaSheetsByCategory(category: FormulaCategory): FormulaSheet[] {
  return FORMULA_SHEETS.filter((sheet) => sheet.category === category);
}

