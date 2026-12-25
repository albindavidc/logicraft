import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Brain, Target, Activity, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const MASTER_LIST = [
  {
    category: "Quantitative Aptitude",
    count: 26,
    color: "var(--accent-cyan)",
    items: [
      "Alligation & Mixtures",
      "Area & Volume (Mensuration)",
      "Arithmetic Aptitude & Word Problems",
      "Average",
      "Calendar",
      "Clock",
      "Compound Interest",
      "Data Interpretation",
      "Divisibility Rules & Remainder Theorem",
      "Geometry",
      "HCF LCM",
      "Logarithm",
      "Number System",
      "Percentage",
      "Permutation & Combination",
      "Pipes & Cisterns",
      "Power, Surds & Indices",
      "Simplification",
      "Probability",
      "Problems on Ages",
      "Problems on Boats",
      "Problems on Trains",
      "Profit Loss",
      "Quadratic Equations",
      "Ratio Proportion",
      "Simple Interest",
      "Speed Distance Time",
      "Time & Work, Inverse",
      "Trigonometry, Heights and Distances"
    ]
  },
  {
    category: "Logical Reasoning",
    count: 16,
    color: "var(--accent-amber)",
    items: [
      "Blood Relation / Family Tree",
      "Coding Decoding",
      "Course of Action",
      "Data Sufficiency",
      "Direction Sense",
      "Games and Puzzles",
      "Inequality",
      "Input and Output",
      "Letter Series",
      "Number Series",
      "Odd Man Out",
      "Pattern Recognition",
      "Seating Arrangements",
      "Spatial Reasoning",
      "Statement Argument",
      "Statement Assumption",
      "Syllogisms"
    ]
  },
  {
    category: "Verbal Ability",
    count: 13,
    color: "var(--accent-violet)",
    items: [
      "Active / Passive Voice",
      "Analogies",
      "Cloze Test",
      "Contextual Vocabulary",
      "Direct Indirect Speech",
      "Error Correction",
      "Error Detection",
      "Fill in the Blanks",
      "One Word Substitutes",
      "Para Jumble",
      "Reading Comprehension",
      "Sentence Completion",
      "Sentence Improvement",
      "Subject Verb Agreement",
      "Synonyms / Antonyms"
    ]
  }
];

export default function HomePage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring' as const, damping: 20 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-6xl mx-auto flex flex-col gap-12 pb-12"
    >
      {/* Hero Section */}
      <section className="relative pt-12 pb-8 flex flex-col items-center text-center">
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] font-medium text-sm border border-[var(--accent-violet)]/20 mb-6">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-violet)] animate-pulse"></span>
          New: Complete Master Curriculum
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Crack Aptitude. <br className="hidden md:block" />
          <span className="gradient-text">Land Your Dream Job.</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Master quantitative reasoning with our intensive 55-module program. Stop guessing. Start solving.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/topics" className="bg-white text-black font-semibold px-8 py-3.5 rounded-full hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            Start Bootcamp <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/problems" className="bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-white font-medium px-8 py-3.5 rounded-full hover:bg-white/5 transition-colors">
            Solve 450 Problems
          </Link>
        </motion.div>
      </section>

      {/* Stats / Value Props */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-cyan)] transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)] flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">Targeted Curriculum</h3>
          <p className="text-[var(--text-secondary)] text-sm">55 structured modules covering every facet of competitive aptitude tests.</p>
        </motion.div>
        
        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-violet)] transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] flex items-center justify-center">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">450 Handcrafted Problems</h3>
          <p className="text-[var(--text-secondary)] text-sm">From easy warmups to brain-melting hard problems. All with detailed solutions.</p>
        </motion.div>
        
        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-green)] transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-green)]/10 text-[var(--accent-green)] flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">Real-time Analytics</h3>
          <p className="text-[var(--text-secondary)] text-sm">Track your accuracy, streak, and visualize progress across topics via your dashboard.</p>
        </motion.div>
      </section>

      {/* Master Curriculum Section */}
      <motion.section variants={itemVariants} className="mt-8">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-[var(--accent-cyan)]" /> 
              Complete Master List
            </h2>
            <p className="text-[var(--text-secondary)] mt-2">Comprehensive syllabus covering all essential topics to succeed.</p>
          </div>
          <Link to="/topics" className="text-sm font-medium bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-white px-5 py-2.5 rounded-full hover:bg-white/5 transition-colors flex items-center gap-2">
            View Roadmaps <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MASTER_LIST.map((section, idx) => (
            <div key={idx} className="glass-card flex flex-col overflow-hidden">
              <div 
                className="p-5 border-b border-[var(--border-subtle)]"
                style={{ backgroundColor: `color-mix(in srgb, ${section.color} 10%, transparent)` }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-white" style={{ color: section.color }}>{section.category}</h3>
                  <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: `color-mix(in srgb, ${section.color} 20%, transparent)`, color: section.color }}>{section.count} Topics</span>
                </div>
              </div>
              <div className="p-5 flex-1 relative max-h-[400px] overflow-y-auto custom-scrollbar">
                <ul className="space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex gap-3 py-1 items-start">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: section.color, opacity: 0.7 }} />
                      <span className="text-[var(--text-secondary)] text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
