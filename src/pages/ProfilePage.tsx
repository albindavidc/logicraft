import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BrainCircuit,
  BookOpenText,
  Calculator,
  Check,
  Copy,
  Flame,
  Link2,
  LogIn,
  Pencil,
  Target,
  Trophy,
  UserX,
  X,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useUserStore } from '../store/useUserStore';
import {
  getUserProfileByUsername,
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
import { PROBLEMS } from '../data/problems';
import { TOPICS } from '../data/topics';
import { cn } from '../utils/cn';
import type { Topic } from '../types';

const CATEGORY_META: Record<
  Topic['category'],
  { icon: typeof Calculator; text: string; bar: string }
> = {
  'Quantitative Aptitude': {
    icon: Calculator,
    text: 'text-[#00D4FF]',
    bar: 'bg-[#00D4FF]',
  },
  'Logical Reasoning': {
    icon: BrainCircuit,
    text: 'text-[#F59E0B]',
    bar: 'bg-[#F59E0B]',
  },
  'Verbal Ability': {
    icon: BookOpenText,
    text: 'text-[#A78BFA]',
    bar: 'bg-[#8B5CF6]',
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

  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState(ownUsername || '');
  const [editBio, setEditBio] = useState(storedBio);
  const [editError, setEditError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
        solvedCount: solvedProblems.length,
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
    totalAttempts,
    activityLog,
    remoteProfile,
  ]);

  const streakStats = useMemo(
    () => computeStreakStats(profile?.activityLog ?? []),
    [profile?.activityLog]
  );

  const categoryMastery = useMemo(() => {
    if (!isOwnProfile) return [];
    const solvedSet = new Set(solvedProblems);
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
  }, [isOwnProfile, solvedProblems]);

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
            onClick={async () => {
              try {
                await signInWithGoogle();
              } catch {
                toast.error('Sign in failed. Please try again.');
              }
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
      <div className="max-w-5xl mx-auto py-10 space-y-5 animate-pulse">
        <div className="h-44 rounded-2xl bg-[#131720] border border-white/[0.06]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-[#131720] border border-white/[0.06]" />
          ))}
        </div>
        <div className="h-56 rounded-2xl bg-[#131720] border border-white/[0.06]" />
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
  const overallProgress =
    PROBLEMS.length > 0 ? Math.round((profile.solvedCount / PROBLEMS.length) * 100) : 0;
  const sharePath = `/${profile.username}`;
  const shareDisplay = `${window.location.host}${sharePath}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="max-w-5xl mx-auto pb-12 space-y-5"
    >
      {/* Profile Header Card */}
      <section className="relative rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden">
        {/* Top gradient hairline & ambient glow */}
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/50 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/12 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#00D4FF]/8 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            {/* Avatar */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#00D4FF] via-[#7C3AED] to-[#10B981] p-[2.5px] shrink-0 shadow-[0_0_24px_rgba(0,212,255,0.18)]">
              <div className="w-full h-full rounded-full bg-[#0D0F14] overflow-hidden flex items-center justify-center text-2xl font-display font-bold text-white">
                {profile.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(profile.displayName)
                )}
              </div>
            </div>

            {/* Identity */}
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white truncate">
                  {profile.displayName}
                </h1>
                {displayCurrentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-500/12 border border-orange-500/30 text-orange-300 font-mono text-xs tabular-nums">
                    <Flame className="w-3 h-3" /> {displayCurrentStreak}d
                  </span>
                )}
              </div>
              <div className="font-mono text-sm text-[#00D4FF]">@{profile.username}</div>
              <p className="text-sm text-slate-400 max-w-xl">{profile.bio}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              title={`Copy ${shareDisplay}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D0F14]/80 hover:bg-[#1A1F2E] border border-white/[0.08] text-xs font-medium text-slate-200 transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#34D399]" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span className="font-mono max-w-[170px] truncate">{sharePath}</span>
              {!copied && <Copy className="w-3 h-3 text-slate-400" />}
            </button>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => {
                  setEditError('');
                  setIsEditing((prev) => !prev);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors',
                  isEditing
                    ? 'bg-white/10 border-white/20 text-white'
                    : 'bg-[#00D4FF]/12 border-[#00D4FF]/30 text-[#00D4FF] hover:bg-[#00D4FF]/20'
                )}
              >
                {isEditing ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                {isEditing ? 'Close' : 'Edit Profile'}
              </button>
            )}
          </div>
        </div>

        {/* Inline Edit Profile Drawer */}
        {isOwnProfile && isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="relative z-10 px-6 sm:px-8 pb-6 pt-4 border-t border-white/[0.06] bg-[#0D0F14]/45 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Public Username</label>
                <div className="flex items-center rounded-lg bg-[#131720] border border-white/[0.08] focus-within:border-[#00D4FF]/60 overflow-hidden">
                  <span className="px-3 text-xs font-mono text-slate-500 border-r border-white/[0.06]">
                    /
                  </span>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    placeholder="albindavid"
                    className="flex-1 bg-transparent px-3 py-2 text-sm font-mono text-white outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 font-mono truncate">
                  Preview: {window.location.host}/{normalizeUsername(editUsername) || 'username'}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Bio</label>
                <input
                  type="text"
                  maxLength={160}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Aspiring Logic Master"
                  className="w-full rounded-lg bg-[#131720] border border-white/[0.08] focus:border-[#00D4FF]/60 px-3 py-2 text-sm text-white outline-none"
                />
                <p className="text-[11px] text-slate-500 text-right font-mono">
                  {editBio.length}/160
                </p>
              </div>
            </div>

            {editError && <p className="text-xs text-rose-400">{editError}</p>}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditUsername(ownUsername || '');
                  setEditBio(storedBio);
                  setEditError('');
                  setIsEditing(false);
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-lg bg-[#00D4FF] text-[#0D0F14] font-semibold text-xs hover:brightness-110 transition-all disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* KPI Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-white/[0.07] bg-[#131720]/90 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Total XP</span>
            <Zap className="w-4 h-4 text-[#00D4FF]" />
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {profile.xp.toLocaleString()}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#131720]/90 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {displayCurrentStreak}
            <span className="text-sm font-sans font-normal text-slate-400 ml-1">days</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#131720]/90 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Longest Streak</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {displayLongestStreak}
            <span className="text-sm font-sans font-normal text-slate-400 ml-1">days</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#131720]/90 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {profile.solvedCount}
            <span className="text-sm font-normal text-slate-500 ml-1">/ {PROBLEMS.length}</span>
          </div>
        </div>
      </section>

      {/* GitHub-Style Contribution & Streak Heatmap */}
      <StreakHeatmap activityLog={profile.activityLog} streakOverride={profile.streak} />

      {/* Category Mastery (Own Profile) or Public Performance Summary */}
      {isOwnProfile ? (
        <section className="rounded-2xl border border-white/[0.07] bg-[#131720]/90 p-5 sm:p-6 space-y-5">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categoryMastery.map((item) => {
              const Icon = item.meta.icon;
              return (
                <div
                  key={item.category}
                  className="rounded-xl bg-[#0D0F14]/50 border border-white/[0.06] p-4 space-y-3"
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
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
                {streakStats.activeDays}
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
    </motion.div>
  );
}
