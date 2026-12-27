import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { syncUserProgressToCloud } from '../lib/firebase';
import { format } from 'date-fns';
import { normalizeUsername } from '../utils/streak';

export interface ActivityEntry {
  date: string;
  count: number;
}

const STORAGE_KEY = `logicraft-user-storage:${firebaseConfig.projectId}:${firebaseConfig.firestoreDatabaseId || 'default'}`;

interface UserState {
  authUser: User | null;
  lastSyncedUid: string;
  username: string;
  bio: string;
  solvedProblems: number[];
  solvedCount: number;
  attemptedProblems: number[];
  topicProgress: Record<string, number>;
  streak: number;
  xp: number;
  accuracy: number;
  totalAttempts: number;
  correctAttempts: number;
  activityLog: ActivityEntry[];
  
  setProfileMeta: (meta: { username?: string; bio?: string }) => void;
  setLastSyncedUid: (uid: string) => void;
  resetProgress: (keepProfileMeta?: boolean) => void;
  hydrateFromCloud: (data: {
    xp?: number;
    streak?: number;
    solvedCount?: number;
    solvedProblems?: number[];
    attemptedProblems?: number[];
    accuracy?: number;
    totalAttempts?: number;
    activityLog?: ActivityEntry[];
    lastSyncedUid?: string;
    replace?: boolean;
  }) => void;
  markSolved: (problemId: number, isCorrect: boolean, topicId: string, totalProblemsInTopic: number, xpReward?: number) => void;
  getTopicProgress: (topicId: string) => number;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      authUser: null,
      lastSyncedUid: '',
      username: '',
      bio: 'Aspiring Logic Master',
      solvedProblems: [],
      solvedCount: 0,
      attemptedProblems: [],
      topicProgress: {},
      streak: 0,
      xp: 0,
      accuracy: 0,
      totalAttempts: 0,
      correctAttempts: 0,
      activityLog: [],

      setProfileMeta: (meta) => {
        set((state) => ({
          username: meta.username !== undefined ? (meta.username === '' ? '' : normalizeUsername(meta.username) || state.username) : state.username,
          bio: meta.bio !== undefined ? meta.bio.trim().slice(0, 160) : state.bio,
        }));
      },

      setLastSyncedUid: (uid) => {
        set({ lastSyncedUid: uid });
      },

      resetProgress: (keepProfileMeta = false) => {
        set((state) => ({
          lastSyncedUid: keepProfileMeta ? state.lastSyncedUid : '',
          username: keepProfileMeta ? state.username : '',
          bio: keepProfileMeta ? state.bio : 'Aspiring Logic Master',
          solvedProblems: [],
          solvedCount: 0,
          attemptedProblems: [],
          topicProgress: {},
          streak: 0,
          xp: 0,
          accuracy: 0,
          totalAttempts: 0,
          correctAttempts: 0,
          activityLog: [],
        }));
      },

      hydrateFromCloud: (data) => {
        set((state) => {
          if (data.replace) {
            const nextSolvedProblems =
              data.solvedProblems !== undefined ? data.solvedProblems : state.solvedProblems;
            const nextAttemptedProblems =
              data.attemptedProblems !== undefined
                ? data.attemptedProblems
                : state.attemptedProblems;
            const hydratedSolvedCount =
              data.solvedCount !== undefined
                ? Math.max(data.solvedCount, nextSolvedProblems.length)
                : nextSolvedProblems.length;
            return {
              xp: data.xp !== undefined ? Math.max(0, data.xp) : 0,
              streak: data.streak !== undefined ? Math.max(0, data.streak) : 0,
              solvedProblems: nextSolvedProblems,
              attemptedProblems: nextAttemptedProblems,
              solvedCount: hydratedSolvedCount,
              accuracy: data.accuracy !== undefined ? Math.min(100, Math.max(0, data.accuracy)) : 0,
              totalAttempts: data.totalAttempts !== undefined ? Math.max(0, data.totalAttempts) : 0,
              activityLog: data.activityLog ?? [],
              lastSyncedUid: data.lastSyncedUid ?? state.lastSyncedUid,
            };
          }

          const mergedSolved =
            data.solvedProblems !== undefined
              ? Array.from(new Set([...state.solvedProblems, ...data.solvedProblems])).sort((a, b) => a - b)
              : state.solvedProblems;
          const mergedAttempted =
            data.attemptedProblems !== undefined
              ? Array.from(new Set([...state.attemptedProblems, ...data.attemptedProblems])).sort((a, b) => a - b)
              : state.attemptedProblems;

          return {
            xp: data.xp !== undefined ? Math.max(state.xp, data.xp) : state.xp,
            streak: data.streak !== undefined ? Math.max(state.streak, data.streak) : state.streak,
            solvedProblems: mergedSolved,
            attemptedProblems: mergedAttempted,
            solvedCount:
              data.solvedCount !== undefined
                ? Math.max(state.solvedCount, mergedSolved.length, data.solvedCount)
                : Math.max(state.solvedCount, mergedSolved.length),
            accuracy:
              data.accuracy !== undefined && (data.totalAttempts ?? 0) > state.totalAttempts
                ? data.accuracy
                : state.accuracy,
            totalAttempts:
              data.totalAttempts !== undefined
                ? Math.max(state.totalAttempts, data.totalAttempts)
                : state.totalAttempts,
            activityLog: data.activityLog !== undefined ? data.activityLog : state.activityLog,
            lastSyncedUid: data.lastSyncedUid ?? state.lastSyncedUid,
          };
        });
      },
      
      markSolved: (problemId, isCorrect, topicId, totalProblemsInTopic, xpReward = 10) => {
        set((state) => {
          const solved = new Set(state.solvedProblems);
          const attempted = new Set(state.attemptedProblems);
          const topicProgressMap = { ...state.topicProgress };
          let currentXp = state.xp;
          let newSolvedCount = Math.max(state.solvedCount, state.solvedProblems.length);
          let newCorrectAttempts = state.correctAttempts;
          const newTotalAttempts = state.totalAttempts + 1;
          
          attempted.add(problemId);
          
          if (isCorrect) {
            if (!solved.has(problemId)) {
              solved.add(problemId);
              newSolvedCount = Math.max(solved.size, newSolvedCount + 1);
              currentXp += xpReward;
              topicProgressMap[topicId] = Math.min(100, Math.floor(((topicProgressMap[topicId] || 0) + (100 / totalProblemsInTopic))));
            }
            newCorrectAttempts += 1;
          }

          // Activity log and streak (local calendar date to match heatmap grid)
          const today = format(new Date(), 'yyyy-MM-dd');
          const log = state.activityLog.map((e) => ({ ...e }));
          const todayEntryIndex = log.findIndex(e => e.date === today);
          let newStreak = state.streak;

          if (todayEntryIndex >= 0) {
            log[todayEntryIndex].count += 1;
          } else {
            log.push({ date: today, count: 1 });
            log.sort((a, b) => a.date.localeCompare(b.date));
            // Calculate streak using local calendar dates
            if (log.length > 1) {
              const prevDateStr = log[log.length - 2].date;
              const [py, pm, pd] = prevDateStr.split('-').map(Number);
              const [cy, cm, cd] = today.split('-').map(Number);
              const prevTime = new Date(py, pm - 1, pd).getTime();
              const currentTime = new Date(cy, cm - 1, cd).getTime();
              const diffDays = Math.round((currentTime - prevTime) / (1000 * 60 * 60 * 24));

              if (diffDays === 1) {
                newStreak += 1;
              } else if (diffDays > 1) {
                newStreak = 1;
              }
            } else {
              newStreak = 1;
            }
          }

          return {
            solvedProblems: Array.from(solved),
            solvedCount: newSolvedCount,
            attemptedProblems: Array.from(attempted),
            xp: currentXp,
            correctAttempts: newCorrectAttempts,
            totalAttempts: newTotalAttempts,
            accuracy: newTotalAttempts > 0 ? Math.round((newCorrectAttempts / newTotalAttempts) * 100) : 0,
            topicProgress: topicProgressMap,
            activityLog: log,
            streak: newStreak
          };
        });

        // Trigger cloud push after user solves/attempts a problem
        if (get().authUser) {
          syncUserProgressToCloud({ mode: 'push' }).catch((err) => {
            console.error('Cloud sync failed:', err);
          });
        }
      },

      getTopicProgress: (topicId) => {
        return get().topicProgress[topicId] || 0;
      }
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ 
        lastSyncedUid: state.lastSyncedUid,
        username: state.username,
        bio: state.bio,
        solvedProblems: state.solvedProblems,
        solvedCount: state.solvedCount,
        attemptedProblems: state.attemptedProblems,
        topicProgress: state.topicProgress,
        streak: state.streak,
        xp: state.xp,
        accuracy: state.accuracy,
        totalAttempts: state.totalAttempts,
        correctAttempts: state.correctAttempts,
        activityLog: state.activityLog
      })
    }
  )
);
