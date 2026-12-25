import { create } from 'zustand';

interface FilterState {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  difficultyFilter: string;
  setDifficultyFilter: (diff: string) => void;
  
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  
  topicFilter: string;
  setTopicFilter: (topic: string) => void;
  
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  
  dayFilter: number | null;
  setDayFilter: (day: number | null) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  difficultyFilter: 'All',
  setDifficultyFilter: (diff) => set({ difficultyFilter: diff }),
  
  statusFilter: 'All',
  setStatusFilter: (status) => set({ statusFilter: status }),
  
  topicFilter: 'All',
  setTopicFilter: (topic) => set({ topicFilter: topic }),
  
  categoryFilter: 'All',
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  
  dayFilter: null,
  setDayFilter: (day) => set({ dayFilter: day }),
}));
