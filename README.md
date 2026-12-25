# Logicraft - Aptitude Cracker

![Logicraft](public/favicon.svg)

**Logicraft** is a modern, Neon Noir themed platform designed to help users master aptitude topics through a structured, comprehensive curriculum. Whether preparing for competitive programming, placement drives, or entrance exams, Logicraft provides an intensive 55-module program covering Quantitative Aptitude, Logical Reasoning, and Verbal Ability.

## 🚀 Project Overview

The platform is built to eliminate guesswork and foster genuine problem-solving skills. By tracking progress, categorizing difficulties, and providing a clean, distraction-free glassmorphic UI, Logicraft offers an unparalleled learning experience. 

### Core Sections:
- **Quantitative Aptitude**: 26 core topics ranging from Number System to Trigonometry.
- **Logical Reasoning**: 16 topics covering puzzles, seating arrangements, syllogisms, and more.
- **Verbal Ability**: 13 topics focused on comprehension, grammar, and vocabulary.

## ✨ Key Features

- **Comprehensive Master Curriculum**: 55 meticulously structured modules across three core domains.
- **Advanced Filtering & Pagination**: Filter problems by Category, Topic, Difficulty (Easy, Medium, Hard), and Status (Solved, Unsolved). Seamless pagination controls with dynamic page sizing (10, 20, 50, 100, All).
- **Interactive Problem Workspace**: A distraction-free solving interface with integrated hints, step-by-step solutions, and immediate feedback (powered by `canvas-confetti` and `react-hot-toast`).
- **Mathematical Rendering**: Native support for complex mathematical formulas and equations using KaTeX.
- **Progress Tracking**: A personalized Dashboard to monitor your curriculum progress, track solved problems, and visualize daily activity.
- **Modern UI/UX**: Features a "Neon Noir" aesthetic with glassmorphic cards, smooth page transitions using Framer Motion, and fully responsive design for mobile and desktop.
- **Local Persistence**: State management built with Zustand to seamlessly track your problem-solving journey across sessions.

## 📁 Project Structure

```text
├── public/                 # Static assets (including favicon)
├── src/                    # Main source code
│   ├── components/         # Reusable UI components
│   │   └── layout/         # Sidebar, TopNavbar, Main Layout wrappers
│   ├── data/               # Static data sources (topics, problems lists)
│   ├── pages/              # Application views
│   │   ├── DashboardPage   # Overview of user progress
│   │   ├── HomePage        # Landing page and platform introduction
│   │   ├── ProblemsPage    # Filterable and paginated problem bank
│   │   ├── ProblemDetailPage # Individual problem view & solving interface
│   │   ├── TopicsPage      # Complete master curriculum and roadmap
│   │   ├── LeaderboardPage # User rankings
│   │   └── ProfilePage     # User profile and settings
│   ├── store/              # Zustand state management
│   │   ├── useFilterStore  # Manages table filters and pagination state
│   │   └── useUserStore    # Manages user progress and solved problems
│   ├── utils/              # Utility functions (e.g., classname merging)
│   ├── App.tsx             # Main routing configuration
│   └── main.tsx            # Application entry point
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind CSS configuration (if ejected, else via vite/css)
└── vite.config.ts          # Vite configuration
```

## 🛠️ Setup and Installation

### Prerequisites
Make sure you have Node.js (v18 or higher recommended) and npm installed.

### Installation Steps

1. **Clone or Download the Repository:**
   ```bash
   git clone <repository-url>
   cd logicraft
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The application will run on `http://localhost:3000` by default.

4. **Build for Production:**
   ```bash
   npm run build
   ```
   The compiled assets will be available in the `dist/` directory.

## 📖 Usage Guidelines

1. **Explore the Curriculum:** Start at the **Home** or **Topics** page to view the 55-module master list. Each topic is color-coded by category (Cyan for Quants, Amber for Logical, Violet for Verbal).
2. **Practice Problems:** Navigate to the **Problems** section. Use the dropdown filters at the top to narrow down by category or difficulty. You can customize how many problems you see per page using the pagination options at the bottom.
3. **Track Your Progress:** Once you solve a problem, mark it as completed. Your **Dashboard** will automatically update to reflect your completion percentage and overall progression through the curriculum.

## 📦 Tech Stack & Dependencies

Logicraft is built with a modern, robust React ecosystem:

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Routing**: [React Router DOM](https://reactrouter.com/) (v7)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v4)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts & Visualization**: [Recharts](https://recharts.org/)
- **UI Primitives**: Radix UI
- **Typography & Markdown**: React Markdown, Remark Math, Rehype Katex (for rendering mathematical formulas)

---

*Built for those who want to stop guessing and start solving.*
