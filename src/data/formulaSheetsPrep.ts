import type { FormulaSheet } from './formulas';

export const PREP_SHEETS: FormulaSheet[] = [
  {
    id: 'verbal-ability-guide',
    topicId: 't37_m',
    number: 23,
    title: 'Verbal Ability — Key Topics',
    subtitle: 'Reading Comprehension, Grammar, Error Correction, Vocabulary & Confused Words',
    category: 'Verbal Ability',
    formulas: [],
    sections: [
      {
        id: 'va-14-1',
        code: '14.1',
        title: 'Reading Comprehension',
        bullets: [
          'Read the passage carefully, identify the main idea, focus on keywords and tone.',
          'Eliminate clearly wrong options.',
          'Question types: Main idea · Inference · Vocabulary · True/False · Author’s view.',
        ],
      },
      {
        id: 'va-14-2',
        code: '14.2',
        title: 'Grammar Essentials',
        bullets: [
          'Subject–Verb Agreement.',
          'Tenses (Present, Past, Future).',
          'Articles (a, an, the).',
          'Prepositions (in, on, at, by, with).',
          'Conjunctions (and, but, or, because).',
          'Punctuation (., , ; : ? !).',
        ],
      },
      {
        id: 'va-14-3',
        code: '14.3',
        title: 'Error Correction & Sentence Rearrangement',
        bullets: [
          'Check grammatical, tense, and subject–verb errors.',
          'Look for extra or missing words; verify articles and prepositions.',
          'For rearrangement: spot connecting words (however, therefore, moreover) and identify opening & closing sentences.',
        ],
      },
    ],
    tables: [
      {
        title: 'Vocabulary Reference (14.5)',
        headers: ['Topic', 'Meaning', 'Example'],
        rows: [
          ['Synonyms', 'Words with similar meaning', 'Brave → Courageous'],
          ['Antonyms', 'Words with opposite meaning', 'Ancient → Modern'],
          ['One Word Substitution', 'Single word for a group of words', 'One who loves books → Bibliophile'],
          ['Idioms & Phrases', 'Fixed expressions with special meaning', 'Break the ice → Start a conversation'],
        ],
      },
      {
        title: 'Commonly Confused Words (14.6)',
        headers: ['Word', 'Meaning', 'Example'],
        rows: [
          ['Affect', 'To influence', 'The weather can affect your mood.'],
          ['Effect', 'Result', 'The effect was immediate.'],
          ['Accept', 'To receive', 'I will accept the offer.'],
          ['Except', 'Other than', 'Everyone was there except him.'],
          ['Principle', 'Fundamental rule', 'He followed the principle of honesty.'],
          ['Principal', 'Head of an institution', 'The principal addressed the students.'],
        ],
      },
    ],
    tips: [
      'Improve reading speed with regular practice.',
      'Learn common idioms, phrases, and word pairs; revise tenses, articles, and prepositions.',
      'Practice error spotting, sentence rearrangement, and frequently asked vocabulary.',
    ],
  },
  {
    id: 'reasoning-ability-guide',
    topicId: 't30_m',
    number: 24,
    title: 'Reasoning Ability — Quick Reference',
    subtitle: 'Logical, Analytical, Non-Verbal Reasoning & Data Sufficiency',
    category: 'Logical Reasoning',
    formulas: [],
    sections: [
      {
        id: 'ra-15-1',
        code: '15.1',
        title: 'Logical Reasoning',
        bullets: [
          'Blood Relations — Use family tree diagrams.',
          'Direction & Distance — Always sketch a compass diagram.',
          'Seating Arrangement — Linear / circular placement.',
          'Puzzles — Use tables and step-wise filling.',
          'Order & Ranking.',
        ],
      },
      {
        id: 'ra-15-2',
        code: '15.2',
        title: 'Analytical Reasoning',
        bullets: [
          'Syllogism — Solve using Venn diagrams.',
          'Venn Diagrams — Set representation.',
          'Statement–Assumption · Statement–Conclusion · Cause & Effect.',
        ],
      },
      {
        id: 'ra-15-3',
        code: '15.3',
        title: 'Non-Verbal Reasoning',
        bullets: [
          'Series (figure, pattern, rotation).',
          'Analogy (figure based) · Classification (odd one out).',
          'Mirror & Water Images · Paper Folding & Cutting.',
        ],
      },
      {
        id: 'ra-15-4',
        code: '15.4',
        title: 'Data Sufficiency',
        description: 'Check statements (I) and (II) separately before combining.',
        bullets: [
          '1. Statement I alone is sufficient.',
          '2. Statement II alone is sufficient.',
          '3. Both I and II together are sufficient.',
          '4. Neither I nor II is sufficient.',
        ],
      },
    ],
    tips: [
      'Use clean rough diagrams for directions, blood relations, and syllogisms to avoid careless errors.',
    ],
  },
  {
    id: 'programming-coding-prep',
    number: 25,
    title: 'Programming & Coding Prep',
    subtitle: 'Core Language Topics, Question Types, Logic & Dry-Run Checklist',
    category: 'TCS NQT & Coding',
    formulas: [],
    sections: [
      {
        id: 'cp-15-5',
        code: '15.5',
        title: 'Key Coding Topics',
        bullets: [
          'C / C++ / Java / Python basics.',
          'Loops, Conditions & Functions (plus Recursion).',
          'Arrays & Strings (frequently asked).',
          'Basic Searching & Sorting (DSA).',
          'Simple problem solving (1–2 coding questions).',
        ],
      },
      {
        id: 'cp-types',
        code: '15.5b',
        title: 'Common Question Types',
        bullets: [
          'Find output of the given code (dry run carefully).',
          'Fill in the blanks · Spot error in code.',
          'Basic logic implementation: count, reverse, palindrome, prime checks.',
        ],
      },
    ],
    tips: [
      'Keep coding logic simple, correct, and dry-run edge cases.',
      'Practice Easy problems regularly on HackerRank or LeetCode.',
    ],
  },
  {
    id: 'tcs-nqt-revision',
    number: 26,
    title: 'TCS NQT — Syllabus & Final Revision',
    subtitle: 'Test Pattern, 5-Day Plan, High-Frequency Topics & Key Quant Summary',
    category: 'TCS NQT & Coding',
    formulas: [],
    tables: [
      {
        title: 'Test Pattern (As Shown in Source Image)',
        headers: ['Section', 'No. of Questions', 'Duration', 'Focus Areas'],
        rows: [
          ['Numerical Ability', '20', '40 min', 'Percentages, Ratio, Average, Time & Work, etc.'],
          ['Verbal Ability', '20', '40 min', 'RC, Grammar, Vocabulary, Error Correction, etc.'],
          ['Reasoning Ability', '20', '40 min', 'Blood Relation, Seating, Puzzles, Syllogism, etc.'],
          ['Programming / Coding', '2', '40 min', 'Basic coding, Arrays, Strings, Logic'],
        ],
        caption: 'Source note: Verify latest official exam pattern and negative marking rules before exam day.',
      },
      {
        title: 'High Frequency Topics (16.3)',
        headers: ['Section', 'Important Topics'],
        rows: [
          ['Numerical', 'Percentages, Ratio, Profit & Loss, Time & Work, Averages'],
          ['Verbal', 'Reading Comprehension, Grammar, Error Correction, Vocabulary'],
          ['Reasoning', 'Blood Relations, Direction & Distance, Seating, Puzzles, Syllogism'],
          ['Coding', 'Loops, Conditions, Arrays, Strings, Basic DSA'],
        ],
      },
      {
        title: 'Suggested 5-Day Preparation Plan (16.5)',
        headers: ['Day', 'Task'],
        rows: [
          ['Day 1', 'Revise all key formulas (Numerical).'],
          ['Day 2', 'Practice Verbal (RC + Grammar).'],
          ['Day 3', 'Solve Reasoning (Puzzles, Seating, etc.).'],
          ['Day 4', 'Practice Coding (1–2 problems).'],
          ['Day 5', 'Take a full-length mock test.'],
        ],
      },
      {
        title: 'Quantitative Aptitude — Quick Summary (17.1)',
        headers: ['Topic', 'Formula'],
        rows: [
          ['Percentage', 'x% = x / 100'],
          ['New Value', 'Old × (1 + x/100)'],
          ['Profit & Loss', 'Profit = SP − CP · Loss = CP − SP'],
          ['Ratio & Proportion', 'a:b = c:d ⇒ ad = bc'],
          ['Time & Work', 'A + B = 1/m + 1/n = (m+n)/mn'],
          ['Time & Distance', 'Speed = Distance / Time'],
          ['Average Speed', '2uv / (u + v)'],
          ['Simple Interest', 'SI = PRT / 100 · Amount = P(1 + RT/100)'],
          ['Compound Interest', 'CI = P(1 + R/100)^T − P · Amount = P(1 + R/100)^T'],
          ['Average', 'Sum / Number of Values'],
          ['Mixtures', '(C1·Q1 + C2·Q2) / (Q1 + Q2)'],
        ],
      },
    ],
    sections: [
      {
        id: 'tcs-18-1',
        code: '18.1',
        title: 'Overview & Score Guidance',
        bullets: [
          'TCS NQT hires freshers for Software Engineer, IT, BPS, and related roles.',
          'NQT Score range: 0–1000 · 650+ is generally considered good (varies by role & cycle).',
        ],
      },
      {
        id: 'tcs-16-2',
        code: '16.2',
        title: 'Time Management & Key Reminders',
        bullets: [
          'Attempt easy questions first and allocate time section-wise.',
          'Don’t get stuck on one question; keep minutes for review.',
          'Use rough work for calculations and stay calm & focused.',
          'Check whether the latest cycle uses adaptive sections or negative marking.',
        ],
      },
    ],
    tips: [
      'Take 1–2 full-length mock tests before the actual exam and revise short notes regularly.',
    ],
  },
];
