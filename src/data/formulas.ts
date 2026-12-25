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
  ],
  tables: [PERCENTAGE_CONVERSION_TABLE],
};

export const FORMULA_SHEETS: FormulaSheet[] = [
  PERCENTAGES_SHEET,
  ...QUANT_POSTER_SHEETS,
  ...EXTENDED_QUANT_SHEETS,
  ...ADVANCED_QUANT_SHEETS,
  ...PREP_SHEETS,
];
