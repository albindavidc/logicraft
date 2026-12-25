export interface Problem {
  id: number;
  title: string;
  dayNumber: number;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  statement: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  hints: string[];
  tags: string[];
  acceptanceRate: number;
}

export interface Topic {
  id: string;
  name: string;
  day: number;
  category: 'Quantitative Aptitude' | 'Verbal Ability' | 'Logical Reasoning';
  icon: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}
