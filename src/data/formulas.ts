import type { Topic } from '../types';

export interface FormulaEntry {
  id: string;
  concept: string;
  latex: string;
  copyText: string;
  note?: string;
}

export interface FormulaSheet {
  id: string;
  topicId: string;
  number: number;
  title: string;
  category: Topic['category'];
  formulas: FormulaEntry[];
}

export const FORMULA_SHEETS: FormulaSheet[] = [
  {
    id: 'percentages',
    topicId: 't1',
    number: 1,
    title: 'Percentages',
    category: 'Quantitative Aptitude',
    formulas: [
      {
        id: 'pct-basic',
        concept: 'Percentage',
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
        latex: '\\frac{\\text{New} - \\text{Old}}{\\text{Old}} \\times 100',
        copyText: 'Percentage Increase = ((New - Old) / Old) × 100',
      },
      {
        id: 'pct-decrease',
        concept: 'Percentage Decrease',
        latex: '\\frac{\\text{Old} - \\text{New}}{\\text{Old}} \\times 100',
        copyText: 'Percentage Decrease = ((Old - New) / Old) × 100',
      },
    ],
  },
];
