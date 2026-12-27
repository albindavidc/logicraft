import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BrainCircuit,
  BookOpenText,
  Calculator,
  CalendarCheck2,
  Check,
  Flame,
  HelpCircle,
  Link2,
  LogIn,
  Pencil,
  RotateCcw,
  Target,
  Trophy,
  UserX,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useUserStore } from '../store/useUserStore';
import { useFilterStore } from '../store/useFilterStore';
import {
  getLeaderboardData,
  getUserProfileByUsername,
  resetUserProgressToCloud,
  signInWithGoogle,
  updateProfileDetails,
  type PublicUserProfile,
} from '../lib/firebase';
import {
  computeStreakStats,
  getActiveUsername,
  isValidUsernameFormat,
  normalizeUsername,
} from '../utils/streak';
import StreakHeatmap from '../components/profile/StreakHeatmap';
import SolvedGaugeCard, { type SolvedCategoryStat } from '../components/profile/SolvedGaugeCard';
import ExperienceCard from '../components/profile/ExperienceCard';
import LevelProgressionCard from '../components/profile/LevelProgressionCard';
import { PROBLEMS } from '../data/problems';
import { TOPICS } from '../data/topics';
import { XP_TIERS } from '../utils/xp';
import { cn } from '../utils/cn';
import type { Topic } from '../types';

const CATEGORY_META: Record<
  Topic['category'],
  {
    icon: typeof Calculator;
    shortLabel: string;
    text: string;
    bar: string;
    color: string;
    trackColor: string;
    activeBorderClass: string;
  }
> = {
  'Quantitative Aptitude': {
    icon: Calculator,
    shortLabel: 'Quant',
    text: 'text-[#00D4FF]',
    bar: 'bg-[#00D4FF]',
    color: '#00D4FF',
    trackColor: 'rgba(0, 212, 255, 0.17)',
    activeBorderClass: 'border-[#00D4FF]/45 shadow-[0_0_16px_rgba(0,212,255,0.14)]',
  },
  'Logical Reasoning': {
    icon: BrainCircuit,
    shortLabel: 'Logical',
    text: 'text-[#F59E0B]',
    bar: 'bg-[#F59E0B]',
    color: '#F59E0B',
    trackColor: 'rgba(245, 158, 11, 0.17)',
    activeBorderClass: 'border-[#F59E0B]/45 shadow-[0_0_16px_rgba(245,158,11,0.14)]',
  },
  'Verbal Ability': {
    icon: BookOpenText,
    shortLabel: 'Verbal',
    text: 'text-[#A78BFA]',
    bar: 'bg-[#8B5CF6]',
    color: '#8B5CF6',
    trackColor: 'rgba(139, 92, 246, 0.18)',
    activeBorderClass: 'border-[#8B5CF6]/45 shadow-[0_0_16px_rgba(139,92,246,0.14)]',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface ProfilePageProps {
  requireAuth?: boolean;
}

export default function ProfilePage({ requireAuth = false }: ProfilePageProps) {
  const { username: routeUsername } = useParams<{ username?: string }>();
  const navigate = useNavigate();
  const {
    authUser,
    username: storedUsername,
    bio: storedBio,
    xp,
    streak,
    accuracy,
    solvedProblems,
    solvedCount,
    attemptedProblems,
    totalAttempts,
    activityLog,
  } = useUserStore();

  const ownDisplayName = authUser?.displayName || 'Learner';
  const ownUsername = useMemo(
    () => getActiveUsername(authUser, storedUsername),
    [authUser, storedUsername]
  );

  const normalizedRouteSlug = routeUsername ? normalizeUsername(routeUsername) : null;
  const isOwnProfile = Boolean(
    authUser && ownUsername && normalizedRouteSlug && normalizedRouteSlug === ownUsername
  );

  const [remoteProfile, setRemoteProfile] = useState<PublicUserProfile | null>(null);
  const [isLoadingRemote, setIsLoadingRemote] = useState(false);
  const [remoteNotFound, setRemoteNotFound] = useState(false);
  const [rank, setRank] = useState<number | null>(null);

  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState(ownUsername || '');
  const [editBio, setEditBio] = useState(storedBio);
  const [editError, setEditError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (!isResetModalOpen || isResetting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsResetModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isResetModalOpen, isResetting]);

  const handleConfirmReset = async () => {
    setIsResetting(true);
    setEditError('');
    try {
      await resetUserProgressToCloud();
      setIsResetModalOpen(false);
      toast.success('All stats have been reset to 0.');
    } catch (err) {
      console.error('Failed to reset progress', err);
      setEditError('Could not reset progress. Please try again.');
      setIsResetModalOpen(false);
    } finally {
      setIsResetting(false);
    }
  };

  useEffect(() => {
    setEditUsername(ownUsername || '');
    setEditBio(storedBio);
  }, [ownUsername, storedBio]);

  useEffect(() => {
    if (isOwnProfile || !normalizedRouteSlug) {
      setRemoteProfile(null);
      setRemoteNotFound(false);
      setIsLoadingRemote(false);
      return;
    }

    let cancelled = false;
    const loadProfile = async () => {
      setIsLoadingRemote(true);
      setRemoteNotFound(false);
      const found = await getUserProfileByUsername(normalizedRouteSlug);
      if (cancelled) return;
      if (found) {
        setRemoteProfile(found);
      } else {
        setRemoteProfile(null);
        setRemoteNotFound(true);
      }
      setIsLoadingRemote(false);
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [isOwnProfile, normalizedRouteSlug]);

  const profile: PublicUserProfile | null = useMemo(() => {
    if (isOwnProfile && authUser && ownUsername) {
      return {
        uid: authUser.uid,
        username: ownUsername,
        displayName: ownDisplayName,
        bio: storedBio || 'Aspiring Logic Master',
        photoURL: authUser.photoURL || '',
        xp,
        streak,
        accuracy,
        solvedCount: Math.max(solvedProblems.length, solvedCount),
        totalAttempts,
        activityLog,
      };
    }
    return remoteProfile;
  }, [
    isOwnProfile,
    authUser,
    ownUsername,
    ownDisplayName,
    storedBio,
    xp,
    streak,
    accuracy,
    solvedProblems.length,
    solvedCount,
    totalAttempts,
    activityLog,
    remoteProfile,
  ]);

  // Look up real leaderboard rank from Firestore (top 100)
  useEffect(() => {
    if (!profile?.uid) {
      setRank(null);
      return;
    }
    let cancelled = false;
    getLeaderboardData().then((rows) => {
      if (cancelled) return;
      const idx = rows.findIndex(
        (row) => row.uid === profile.uid || (profile.username && row.username === profile.username)
      );
      setRank(idx >= 0 ? idx + 1 : null);
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.uid, profile?.username, profile?.xp]);

  const streakStats = useMemo(
    () => computeStreakStats(profile?.activityLog ?? []),
    [profile?.activityLog]
  );

  const activeSolvedIds = isOwnProfile
    ? solvedProblems
    : (remoteProfile?.solvedProblems ?? []);
  const hasCategoryData = isOwnProfile || activeSolvedIds.length > 0;

  const categoryMastery = useMemo(() => {
    const solvedSet = new Set(activeSolvedIds);
    const topicToCategory = new Map<string, Topic['category']>();
    for (const t of TOPICS) topicToCategory.set(t.name, t.category);

    const counts: Record<Topic['category'], { solved: number; total: number }> = {
      'Quantitative Aptitude': { solved: 0, total: 0 },
      'Logical Reasoning': { solved: 0, total: 0 },
      'Verbal Ability': { solved: 0, total: 0 },
    };

    for (const p of PROBLEMS) {
      const cat = topicToCategory.get(p.topic);
      if (!cat) continue;
      counts[cat].total += 1;
      if (solvedSet.has(p.id)) counts[cat].solved += 1;
    }

    return (Object.keys(counts) as Topic['category'][]).map((category) => {
      const { solved, total } = counts[category];
      return {
        category,
        solved,
        total,
        percent: total > 0 ? Math.round((solved / total) * 100) : 0,
        meta: CATEGORY_META[category],
      };
    });
  }, [activeSolvedIds]);

  const attemptingCount = useMemo(() => {
    if (!isOwnProfile) return 0;
    const solvedSet = new Set(solvedProblems);
    return attemptedProblems.filter((id) => !solvedSet.has(id)).length;
  }, [isOwnProfile, solvedProblems, attemptedProblems]);

  const gaugeCategories: SolvedCategoryStat[] = useMemo(
    () =>
      categoryMastery.map((item) => ({
        key: item.category,
        label: item.meta.shortLabel,
        fullName: item.category,
        solved: item.solved,
        total: item.total,
        color: item.meta.color,
        trackColor: item.meta.trackColor,
        textClass: item.meta.text,
        activeBorderClass: item.meta.activeBorderClass,
      })),
    [categoryMastery]
  );

  const handleCopyLink = async () => {
    if (!profile) return;
    const url = `${window.location.origin}/${profile.username}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Profile link copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    const cleaned = normalizeUsername(editUsername);
    if (!isValidUsernameFormat(cleaned)) {
      setEditError('Use 3–30 letters, numbers, underscores, or hyphens (reserved names blocked).');
      return;
    }
    setIsSaving(true);
    try {
      const saved = await updateProfileDetails(cleaned, editBio);
      setIsEditing(false);
      toast.success('Profile updated');
      if (saved.username !== normalizedRouteSlug) {
        navigate(`/${saved.username}`, { replace: true });
      }
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (requireAuth && !authUser) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#00D4FF]/12 border border-[#00D4FF]/30 flex items-center justify-center text-[#00D4FF]">
          <LogIn className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-white">Sign in to view your profile</h1>
          <p className="text-sm text-slate-400">
            Profiles and shareable <span className="font-mono text-slate-200">/username</span> links are only created for signed-in learners.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              void signInWithGoogle();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00D4FF] text-[#0D0F14] font-semibold text-sm hover:brightness-110 transition-all"
          >
            <LogIn className="w-4 h-4" /> Sign in with Google
          </button>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            View Leaderboard
          </Link>
        </div>
      </div>
    );
  }

  if (authUser && ownUsername && !normalizedRouteSlug) {
    return <Navigate to={`/${ownUsername}`} replace />;
  }

  if (isLoadingRemote) {
    return (
      <div className="w-full pb-10 grid grid-cols-1 lg:grid-cols-[292px_minmax(0,1fr)] xl:grid-cols-[312px_minmax(0,1fr)] gap-4 lg:gap-5 items-start animate-pulse">
        <div className="h-[460px] rounded-2xl bg-[#131720] border border-white/[0.06]" />
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
            <div className="xl:col-span-7 h-[186px] rounded-2xl bg-[#131720] border border-white/[0.06]" />
            <div className="xl:col-span-5 flex flex-col gap-3">
              <div className="flex-1 min-h-[87px] rounded-2xl bg-[#131720] border border-white/[0.06]" />
              <div className="flex-1 min-h-[87px] rounded-2xl bg-[#131720] border border-white/[0.06]" />
            </div>
          </div>
          <div className="h-56 rounded-2xl bg-[#131720] border border-white/[0.06]" />
          <div className="h-40 rounded-2xl bg-[#131720] border border-white/[0.06]" />
        </div>
      </div>
    );
  }

  if (remoteNotFound || !profile) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/35 flex items-center justify-center text-rose-400">
          <UserX className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Profile not found</h1>
        <p className="text-sm text-slate-400">
          We couldn&apos;t find a learner with handle{' '}
          <span className="font-mono text-white">@{routeUsername}</span>.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-medium text-[#00D4FF] hover:bg-[#00D4FF]/25 transition-colors"
          >
            View Leaderboard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </Link>
        </div>
      </div>
    );
  }

  const displayCurrentStreak = Math.max(streakStats.currentStreak, profile.streak);
  const displayLongestStreak = Math.max(streakStats.longestStreak, displayCurrentStreak);
  const displayActiveDays = streakStats.activeDays;
  const displayContributions = streakStats.totalContributions;
  const overallProgress =
    PROBLEMS.length > 0
      ? (() => {
          const pct = (profile.solvedCount / PROBLEMS.length) * 100;
          if (pct <= 0) return 0;
          if (pct < 10) return Number(pct.toFixed(1));
          return Math.round(pct);
        })()
      : 0;
  const sharePath = `/${profile.username}`;
  const shareDisplay = `${window.location.host}${sharePath}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full pb-12 grid grid-cols-1 lg:grid-cols-[292px_minmax(0,1fr)] xl:grid-cols-[312px_minmax(0,1fr)] gap-4 lg:gap-5 items-start"
    >
      {/* Left Sidebar — Profile Card */}
      <aside className="relative rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden lg:sticky lg:top-0">
        {/* Subtle top hairline & ambient glow */}
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/50 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute -top-20 -left-16 w-48 h-48 rounded-full bg-[#7C3AED]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 p-5 space-y-5">
          {/* Identity Header: Square Avatar + Name / Handle / Rank */}
          <div className="flex items-start gap-3.5">
            <div className="w-[74px] h-[74px] rounded-2xl bg-gradient-to-br from-[#00D4FF]/70 via-[#7C3AED]/60 to-[#10B981]/60 p-[1.5px] shrink-0 shadow-[0_0_20px_rgba(0,212,255,0.14)]">
              <div className="w-full h-full rounded-[14px] bg-[#0D0F14] overflow-hidden flex items-center justify-center text-xl font-display font-bold text-white">
                {profile.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(profile.displayName)
                )}
              </div>
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="font-display text-[17px] font-bold tracking-tight text-white truncate leading-snug">
                  {profile.displayName}
                </h1>
                {displayCurrentStreak > 0 && (
                  <span
                    title={`${displayCurrentStreak} day streak`}
                    className="inline-flex items-center gap-0.5 text-orange-400 shrink-0"
                  >
                    <Flame className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <div className="font-mono text-xs text-slate-400 truncate mt-0.5">
                {profile.username}
              </div>

              <div className="mt-2.5 flex items-baseline gap-1.5 text-xs">
                <span className="text-slate-400">Rank</span>
                <span className="font-mono text-sm font-bold text-white tabular-nums">
                  {rank !== null ? `#${rank.toLocaleString()}` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Bio */}
          <p className="text-xs text-slate-400 leading-relaxed">{profile.bio}</p>

          {/* Quick inline metric line (mirrors subtle follower row cadence with real data) */}
          <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
            <span>
              <strong className="font-mono font-semibold text-white">
                {profile.solvedCount}
              </strong>{' '}
              Solved
            </span>
            <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
            <span>
              <strong className="font-mono font-semibold text-white">
                {profile.xp.toLocaleString()}
              </strong>{' '}
              XP
            </span>
          </div>

          {/* Primary Action Row: Edit Profile + Share */}
          <div className="flex items-center gap-2 min-w-0">
            {isOwnProfile ? (
              <button
                type="button"
                onClick={() => {
                  setEditError('');
                  setIsEditing((prev) => !prev);
                }}
                className={cn(
                  'flex-1 min-w-0 h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-all truncate',
                  isEditing
                    ? 'bg-white/[0.08] border-white/20 text-white hover:bg-white/[0.12]'
                    : 'bg-[#10B981]/14 border-[#10B981]/30 text-[#34D399] hover:bg-[#10B981]/22'
                )}
              >
                {isEditing ? <X className="w-3.5 h-3.5 shrink-0" /> : <Pencil className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{isEditing ? 'Close Editor' : 'Edit Profile'}</span>
              </button>
            ) : (
              <Link
                to="/leaderboard"
                className="flex-1 min-w-0 h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00D4FF]/14 border border-[#00D4FF]/30 text-[#00D4FF] hover:bg-[#00D4FF]/22 text-xs font-semibold transition-all truncate"
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">View Leaderboard</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleCopyLink}
              title={copied ? 'Profile link copied!' : `Share ${shareDisplay}`}
              aria-label={copied ? 'Profile link copied' : 'Share profile link'}
              className="relative w-9 h-9 aspect-square p-0 flex-none overflow-hidden leading-none rounded-lg bg-[#1A202E] hover:bg-[#222B3E] active:scale-95 border border-white/[0.1] hover:border-[#00D4FF]/40 flex items-center justify-center text-slate-100 hover:text-[#00D4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#131720] transition-all cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 shrink-0 block text-[#34D399]" strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-[15px] h-[15px] shrink-0 block"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <line x1="6.4" y1="12" x2="17.8" y2="5.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="6.4" y1="12" x2="17.8" y2="18.4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="5.8" cy="12" r="3.4" />
                  <circle cx="18.2" cy="5.4" r="3.4" />
                  <circle cx="18.2" cy="18.6" r="3.4" />
                </svg>
              )}
              <span className="sr-only" aria-live="polite">
                {copied ? 'Profile link copied to clipboard' : ''}
              </span>
            </button>
          </div>

          {/* Inline Edit Profile Drawer */}
          {isOwnProfile && isEditing && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-white/[0.07] bg-[#0D0F14]/70 p-3.5 space-y-3"
            >
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-300">Public Username</label>
                <div className="flex items-center rounded-lg bg-[#131720] border border-white/[0.08] focus-within:border-[#00D4FF]/60 overflow-hidden">
                  <span className="px-2.5 text-xs font-mono text-slate-500 border-r border-white/[0.06]">
                    /
                  </span>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    placeholder="albindavid"
                    className="flex-1 min-w-0 bg-transparent px-2.5 py-1.5 text-xs font-mono text-white outline-none"
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono truncate">
                  {window.location.host}/{normalizeUsername(editUsername) || 'username'}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-300">Bio</label>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Aspiring Logic Master"
                  className="w-full rounded-lg bg-[#131720] border border-white/[0.08] focus:border-[#00D4FF]/60 px-2.5 py-1.5 text-xs text-white outline-none resize-none"
                />
                <p className="text-[10px] text-slate-500 text-right font-mono">
                  {editBio.length}/160
                </p>
              </div>

              {editError && <p className="text-[11px] text-rose-400">{editError}</p>}

              <div className="flex items-center justify-end gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditUsername(ownUsername || '');
                    setEditBio(storedBio);
                    setEditError('');
                    setIsResetModalOpen(false);
                    setIsEditing(false);
                  }}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isResetting}
                  className="px-3 py-1 rounded-md bg-[#00D4FF] text-[#0D0F14] font-semibold text-[11px] hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>

              <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-500">Clear XP, streak & heatmap</span>
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/10 border border-rose-500/25 text-[10px] font-medium text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Progress
                </button>
              </div>
            </form>
          )}

          {/* Profile Details Links */}
          <div className="space-y-2.5 pt-1 border-t border-white/[0.06] text-xs">
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full flex items-center gap-2.5 text-slate-300 hover:text-[#00D4FF] transition-colors text-left pt-3"
            >
              <Link2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="font-mono truncate">{sharePath}</span>
            </button>
            <Link
              to="/topics"
              className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
            >
              <BookOpenText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">
                {TOPICS.length} Topics · {PROBLEMS.length} Problems
              </span>
            </Link>
            <Link
              to="/leaderboard"
              className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
            >
              <Trophy className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate tabular-nums">{overallProgress}% Curriculum Completed</span>
            </Link>
          </div>

          {/* XP System Section */}
          <div className="pt-4 border-t border-white/[0.06] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                <h2 className="font-display text-[13px] font-semibold text-white tracking-tight leading-tight">
                  Experience Point (XP) System
                </h2>
              </div>
              <span
                title="Earn base XP plus a bonus when you solve a problem on your first attempt. Click a tier to practice."
                className="text-slate-500 hover:text-slate-300 transition-colors cursor-help inline-flex"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="space-y-2">
              {XP_TIERS.map((tier) => (
                <button
                  key={tier.difficulty}
                  type="button"
                  onClick={() => {
                    useFilterStore.getState().setDifficultyFilter(tier.difficulty);
                    navigate('/problems');
                  }}
                  className={cn(
                    'w-full rounded-full bg-[#0D111A]/90 border border-white/[0.09] px-1.5 py-1.5 pr-3.5 flex items-center justify-between gap-2 transition-all duration-200 hover:bg-[#161D2C] group',
                    tier.hoverBorderClass
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'w-6 h-6 rounded-full border-2 bg-[#0A0E16] shrink-0 transition-transform duration-200 group-hover:scale-105',
                        tier.ringClass
                      )}
                      style={{ boxShadow: tier.glowStyle }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-slate-100 tracking-wide">
                      {tier.difficulty}
                    </span>
                  </span>
                  <span className="flex items-baseline gap-1.5 font-mono tabular-nums whitespace-nowrap">
                    <span className={cn('text-xs font-semibold', tier.textClass)}>
                      {tier.baseXp} XP
                    </span>
                    <span className="text-[10px] text-slate-500">
                      +{tier.firstAttemptBonus}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 text-center">
              +Bonus awarded on 1st-attempt solves
            </p>
          </div>

          {/* Community / Profile Stats Section */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3.5">
            <h2 className="font-display text-sm font-semibold text-white tracking-tight">
              Learner Stats
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Target className="w-3.5 h-3.5 text-[#00D4FF] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Accuracy</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {profile.accuracy}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {profile.totalAttempts.toLocaleString()} total{' '}
                    {profile.totalAttempts === 1 ? 'attempt' : 'attempts'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Active Days</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {displayActiveDays}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Longest streak {displayLongestStreak}d
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Contributions</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {displayContributions.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">This year</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Main Column — Full-Width Stats & Activity */}
      <div className="min-w-0 space-y-4">
        {/* Problems Solved Gauge + Experience Level Card & Total Streak */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">
          <div className="xl:col-span-6">
            <SolvedGaugeCard
              totalSolved={profile.solvedCount}
              totalProblems={PROBLEMS.length}
              attemptingCount={attemptingCount}
              fallbackSubtitle={`${overallProgress}% overall · ${profile.accuracy}% accuracy`}
              categories={gaugeCategories}
              showCategorySolved={hasCategoryData}
            />
          </div>

          <div className="xl:col-span-6 flex flex-col gap-3">
            {/* Circular Experience & Level Card */}
            <ExperienceCard
              totalXp={profile.xp}
              onViewLevels={() => {
                document
                  .getElementById('level-progression')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* Compact Total Streak Strip */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative shrink-0 rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3"
            >
              <div
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/50 to-transparent"
                aria-hidden="true"
              />
              <div
                className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-orange-500/[0.07] blur-2xl pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-orange-500/12 border border-orange-500/25 flex items-center justify-center text-orange-400 shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300 leading-tight">
                    Total Streak
                  </div>
                  <p className="text-[11px] text-slate-500 tabular-nums truncate mt-0.5">
                    {displayActiveDays} active · Best {displayLongestStreak}d
                  </p>
                </div>
              </div>

              <div className="relative z-10 font-mono text-xl sm:text-2xl font-bold text-white tabular-nums tracking-tight leading-none shrink-0">
                {displayCurrentStreak}
                <span className="font-sans text-xs font-medium text-slate-400 ml-1">
                  {displayCurrentStreak === 1 ? 'day' : 'days'}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* GitHub-Style Full-Width Contribution & Streak Heatmap */}
        <StreakHeatmap activityLog={profile.activityLog} streakOverride={profile.streak} />

        {/* Category Mastery (Own Profile) or Public Performance Summary */}
        {isOwnProfile ? (
          <section className="rounded-2xl border border-white/[0.07] bg-[#131720]/90 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-semibold text-white tracking-tight">
                  Mastery Breakdown
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Live accuracy: <span className="font-mono text-white">{profile.accuracy}%</span> ·{' '}
                  {profile.totalAttempts} total attempts
                </p>
              </div>
              <Link
                to="/topics"
                className="text-xs font-medium text-[#00D4FF] hover:underline"
              >
                Open Curriculum →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {categoryMastery.map((item) => {
                const Icon = item.meta.icon;
                return (
                  <div
                    key={item.category}
                    className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className={cn('w-4 h-4 shrink-0', item.meta.text)} />
                        <span className="text-xs font-semibold text-slate-200 truncate">
                          {item.category}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-white tabular-nums shrink-0">
                        {item.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', item.meta.bar)}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {item.solved} / {item.total} solved
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-white/[0.07] bg-[#131720]/90 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-[#00D4FF]" />
              <h2 className="font-display text-base font-semibold text-white">Performance Summary</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-sm">
              <div className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-3.5">
                <div className="text-xs text-slate-400 mb-1">Accuracy</div>
                <div className="font-mono font-semibold text-white tabular-nums">
                  {profile.accuracy}%
                </div>
              </div>
              <div className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-3.5">
                <div className="text-xs text-slate-400 mb-1">Attempts</div>
                <div className="font-mono font-semibold text-white tabular-nums">
                  {profile.totalAttempts}
                </div>
              </div>
              <div className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-3.5">
                <div className="text-xs text-slate-400 mb-1">Active Days</div>
                <div className="font-mono font-semibold text-white tabular-nums">
                  {displayActiveDays}
                </div>
              </div>
              <div className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-3.5">
                <div className="text-xs text-slate-400 mb-1">Curriculum</div>
                <div className="font-mono font-semibold text-white tabular-nums">
                  {overallProgress}%
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Level Progression & XP Rewards Roadmap */}
        <LevelProgressionCard
          totalXp={profile.xp}
          onPracticeDifficulty={(difficulty) => {
            useFilterStore.getState().setDifficultyFilter(difficulty);
            navigate('/problems');
          }}
        />
      </div>

      {/* Reset Progress Confirmation Dialog */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isResetModalOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="reset-dialog-title"
                aria-describedby="reset-dialog-desc"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => {
                    if (!isResetting) setIsResetModalOpen(false);
                  }}
                  className="absolute inset-0 bg-[#07090D]/75 backdrop-blur-sm"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="relative w-full max-w-[420px] rounded-2xl border border-white/[0.1] bg-[#131720]/95 shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden"
                >
                  {/* Subtle top danger glow */}
                  <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-rose-500/20 blur-3xl" />

                  <div className="relative p-6 space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-rose-500/12 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 shadow-[0_0_24px_rgba(244,63,94,0.18)]">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <h3
                            id="reset-dialog-title"
                            className="font-display text-lg font-semibold text-white tracking-tight leading-snug"
                          >
                            Reset all stats?
                          </h3>
                          <p className="text-xs text-rose-300/90 mt-0.5 font-medium">
                            This action cannot be undone
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={() => setIsResetModalOpen(false)}
                        aria-label="Close confirmation dialog"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-40 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div id="reset-dialog-desc" className="space-y-3 text-sm text-slate-300 leading-relaxed">
                      <p className="text-xs sm:text-[13px] text-slate-300/95">
                        Confirming will permanently reset your progress in both this browser and your cloud profile to <span className="font-mono font-semibold text-white">0</span>.
                      </p>

                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0D0F14]/70 border border-white/[0.06] p-3">
                        <div className="text-center">
                          <div className="font-mono text-sm font-semibold text-white tabular-nums">
                            {profile.xp.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                            XP → 0
                          </div>
                        </div>
                        <div className="text-center border-x border-white/[0.06]">
                          <div className="font-mono text-sm font-semibold text-white tabular-nums">
                            {profile.streak}d
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                            Streak → 0
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="font-mono text-sm font-semibold text-white tabular-nums">
                            {profile.solvedCount}
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                            Solved → 0
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400">
                        Your username, bio, and profile photo will stay untouched.
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={() => setIsResetModalOpen(false)}
                        className="px-4 py-2 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={handleConfirmReset}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 active:scale-[0.98] text-xs font-semibold text-white shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all disabled:opacity-60 cursor-pointer"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                        {isResetting ? 'Resetting...' : 'Yes, Reset Stats'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}
