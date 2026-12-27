import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  writeBatch,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { useUserStore } from '../store/useUserStore';
import {
  computeStreakStats,
  deriveDefaultUsername,
  isValidUsernameFormat,
  mergeActivityLogs,
  normalizeUsername,
  parseActivityLog,
} from '../utils/streak';
export { deriveDefaultUsername };
import type { ActivityEntry } from '../store/useUserStore';
import toast from 'react-hot-toast';

export const app = initializeApp(firebaseConfig);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function parseIdList(raw: unknown): number[] {
  if (!raw) return [];
  let arr: unknown = raw;
  if (typeof raw === 'string') {
    try {
      arr = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  const valid = arr
    .map((n) => (typeof n === 'number' ? Math.trunc(n) : Number(n)))
    .filter((n) => Number.isFinite(n) && n > 0);
  return Array.from(new Set(valid)).sort((a, b) => a - b);
}

function serializeIdList(ids: number[], maxLen = 5000): string {
  const unique = Array.from(new Set(ids.filter((n) => Number.isFinite(n) && n > 0))).sort((a, b) => a - b);
  let trimmed = unique;
  let out = JSON.stringify(trimmed);
  while (out.length > maxLen && trimmed.length > 0) {
    trimmed = trimmed.slice(1);
    out = JSON.stringify(trimmed);
  }
  return out;
}

async function writeUserDocWithFallback(
  userId: string,
  basePayload: Record<string, unknown>,
  extendedFields: Record<string, unknown>
) {
  const ref = doc(db, 'users', userId);
  try {
    await setDoc(ref, { ...basePayload, ...extendedFields }, { merge: true });
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    // Backwards-compatibility fallback if Firestore rules in Console don't yet include solvedIds/attemptedIds
    if (code === 'permission-denied') {
      console.warn(
        'Firestore rules do not yet allow solvedIds/attemptedIds; falling back to core stats sync. Publish updated firestore.rules to enable full cross-device category & curriculum sync.'
      );
      await setDoc(ref, basePayload, { merge: true });
      return;
    }
    throw error;
  }
}

export interface PublicUserProfile {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  photoURL: string;
  xp: number;
  streak: number;
  accuracy: number;
  solvedCount: number;
  totalAttempts: number;
  activityLog: ActivityEntry[];
  solvedProblems?: number[];
}

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return null;
    }

    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      toast.error(
        `Domain "${host}" is not authorized in Firebase Authentication. Add it under Settings → Authorized domains.`,
        { duration: 6000 }
      );
      return null;
    }

    if (code === 'auth/popup-blocked') {
      toast.error('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      return null;
    }

    console.error('Error signing in with Google', error);
    toast.error('Could not sign in with Google. Please try again.');
    return null;
  }
};

export const signOutUser = async () => {
  try {
    await firebaseSignOut(auth);
    useUserStore.getState().resetProgress(false);
  } catch (error) {
    console.error('Error signing out', error);
    toast.error('Could not sign out. Please try again.');
  }
};

export const syncUserProgressToCloud = async (options?: { mode?: 'hydrate' | 'push' }) => {
  if (!auth.currentUser) return;

  const mode = options?.mode ?? 'push';
  const userId = auth.currentUser.uid;
  const userPath = `users/${userId}`;

  // Never let cached local progress from another account bleed into this user's cloud record
  if (useUserStore.getState().lastSyncedUid && useUserStore.getState().lastSyncedUid !== userId) {
    useUserStore.getState().resetProgress(false);
  }

  const state = useUserStore.getState();

  // Read existing cloud profile from the active Firestore database
  let existingData: Record<string, any> | null = null;
  try {
    const existingSnap = await getDoc(doc(db, 'users', userId));
    if (existingSnap.exists()) {
      existingData = existingSnap.data();
    }
  } catch (error) {
    console.warn('Could not read existing user profile during sync', error);
  }

  const cloudUsername = existingData?.username ? normalizeUsername(String(existingData.username)) : '';
  const localUsername = normalizeUsername(state.username || '');
  const targetUsername = isValidUsernameFormat(cloudUsername)
    ? cloudUsername
    : isValidUsernameFormat(localUsername)
      ? localUsername
      : deriveDefaultUsername(auth.currentUser.displayName, userId);

  const effectiveBio =
    typeof existingData?.bio === 'string' && existingData.bio.trim().length > 0 && (!state.bio || state.bio === 'Aspiring Logic Master')
      ? existingData.bio.trim().slice(0, 160)
      : (state.bio || 'Aspiring Logic Master').slice(0, 160);

  // Safely check if username claim belongs to someone else; if free, claim it; if taken, append short uid suffix
  let claimedUsername: string | null = null;
  const candidates = [
    targetUsername,
    normalizeUsername(`${targetUsername.slice(0, 25)}-${userId.slice(0, 4)}`),
    normalizeUsername(`user${userId.slice(0, 8)}`),
  ].filter((c, i, arr) => isValidUsernameFormat(c) && arr.indexOf(c) === i);

  for (const candidate of candidates) {
    try {
      const claimSnap = await getDoc(doc(db, 'usernames', candidate));
      if (!claimSnap.exists()) {
        await setDoc(doc(db, 'usernames', candidate), {
          uid: userId,
          username: candidate,
          updatedAt: serverTimestamp(),
        });
        claimedUsername = candidate;
        break;
      } else if (claimSnap.data().uid === userId) {
        claimedUsername = candidate;
        break;
      }
    } catch (error) {
      console.warn('Could not verify username claim during sync', error);
      break;
    }
  }

  const cloudLog = parseActivityLog(existingData?.activityLog);
  const hasCloudSolvedIds = typeof existingData?.solvedIds === 'string';
  const hasCloudAttemptedIds = typeof existingData?.attemptedIds === 'string';
  const cloudSolvedIds = parseIdList(existingData?.solvedIds);
  const cloudAttemptedIds = parseIdList(existingData?.attemptedIds);
  const cloudXp = typeof existingData?.xp === 'number' ? Math.max(0, existingData.xp) : 0;
  const cloudStreak = typeof existingData?.streak === 'number' ? Math.max(0, existingData.streak) : 0;
  const cloudSolvedCount = typeof existingData?.solvedCount === 'number' ? Math.max(0, existingData.solvedCount) : 0;
  const cloudTotalAttempts = typeof existingData?.totalAttempts === 'number' ? Math.max(0, existingData.totalAttempts) : 0;
  const cloudAccuracy = typeof existingData?.accuracy === 'number' ? Math.min(100, Math.max(0, existingData.accuracy)) : 0;

  let nextLog: ActivityEntry[];
  let nextSolvedIds: number[];
  let nextAttemptedIds: number[];
  let nextXp: number;
  let nextStreak: number;
  let nextSolvedCount: number;
  let nextTotalAttempts: number;
  let nextAccuracy: number;

  if (mode === 'hydrate' && existingData) {
    // Cloud is the authoritative source of truth on sign-in / reload so stale local cache never resurrects old data
    nextLog = cloudLog;
    nextSolvedIds = hasCloudSolvedIds
      ? cloudSolvedIds
      : state.lastSyncedUid === userId
        ? state.solvedProblems
        : [];
    nextAttemptedIds = hasCloudAttemptedIds
      ? cloudAttemptedIds
      : state.lastSyncedUid === userId
        ? state.attemptedProblems
        : [];
    nextXp = cloudXp;
    nextStreak = cloudStreak;
    nextSolvedCount = Math.max(cloudSolvedCount, nextSolvedIds.length);
    nextTotalAttempts = cloudTotalAttempts;
    nextAccuracy = cloudAccuracy;

    useUserStore.getState().hydrateFromCloud({
      xp: nextXp,
      streak: nextStreak,
      solvedCount: nextSolvedCount,
      solvedProblems: nextSolvedIds,
      attemptedProblems: nextAttemptedIds,
      accuracy: nextAccuracy,
      totalAttempts: nextTotalAttempts,
      activityLog: nextLog,
      lastSyncedUid: userId,
      replace: true,
    });
  } else if (mode === 'hydrate' && !existingData) {
    // Fresh user document in this database: initialize from clean local state (0s unless user solved right before sign-in)
    nextLog = state.lastSyncedUid === userId ? state.activityLog : [];
    nextSolvedIds = state.lastSyncedUid === userId ? state.solvedProblems : [];
    nextAttemptedIds = state.lastSyncedUid === userId ? state.attemptedProblems : [];
    nextXp = state.lastSyncedUid === userId ? Math.max(0, state.xp) : 0;
    nextStreak = state.lastSyncedUid === userId ? Math.max(0, state.streak) : 0;
    nextSolvedCount =
      state.lastSyncedUid === userId
        ? Math.max(state.solvedCount, state.solvedProblems.length)
        : 0;
    nextTotalAttempts = state.lastSyncedUid === userId ? Math.max(0, state.totalAttempts) : 0;
    nextAccuracy = state.lastSyncedUid === userId ? Math.min(100, Math.max(0, state.accuracy)) : 0;

    useUserStore.getState().hydrateFromCloud({
      xp: nextXp,
      streak: nextStreak,
      solvedCount: nextSolvedCount,
      solvedProblems: nextSolvedIds,
      attemptedProblems: nextAttemptedIds,
      accuracy: nextAccuracy,
      totalAttempts: nextTotalAttempts,
      activityLog: nextLog,
      lastSyncedUid: userId,
      replace: true,
    });
  } else {
    // Active push after user solves or attempts a problem
    nextLog = mergeActivityLogs(cloudLog, state.activityLog);
    nextSolvedIds = Array.from(new Set([...cloudSolvedIds, ...state.solvedProblems])).sort((a, b) => a - b);
    nextAttemptedIds = Array.from(new Set([...cloudAttemptedIds, ...state.attemptedProblems])).sort((a, b) => a - b);
    const mergedStats = computeStreakStats(nextLog);
    nextXp = Math.max(cloudXp, state.xp);
    nextStreak = Math.max(cloudStreak, state.streak, mergedStats.currentStreak);
    nextSolvedCount = Math.max(cloudSolvedCount, state.solvedCount, nextSolvedIds.length);
    nextTotalAttempts = Math.max(cloudTotalAttempts, state.totalAttempts);
    nextAccuracy =
      cloudTotalAttempts > state.totalAttempts
        ? cloudAccuracy
        : Math.min(100, Math.max(0, state.accuracy));

    useUserStore.getState().hydrateFromCloud({
      xp: nextXp,
      streak: nextStreak,
      solvedCount: nextSolvedCount,
      solvedProblems: nextSolvedIds,
      attemptedProblems: nextAttemptedIds,
      accuracy: nextAccuracy,
      totalAttempts: nextTotalAttempts,
      activityLog: nextLog,
      lastSyncedUid: userId,
    });
  }

  // Guard activityLog JSON length to stay within Firestore rule maxLength (10000 chars)
  let trimmedLog = nextLog;
  let serializedLog = JSON.stringify(trimmedLog);
  while (serializedLog.length > 10000 && trimmedLog.length > 0) {
    trimmedLog = trimmedLog.slice(1);
    serializedLog = JSON.stringify(trimmedLog);
  }

  const basePayload: Record<string, unknown> = {
    uid: userId,
    displayName: (auth.currentUser.displayName || 'Unknown User').slice(0, 100),
    photoURL: (auth.currentUser.photoURL || '').slice(0, 1000),
    bio: effectiveBio,
    xp: nextXp,
    streak: nextStreak,
    accuracy: nextAccuracy,
    solvedCount: nextSolvedCount,
    totalAttempts: nextTotalAttempts,
    activityLog: serializedLog,
    updatedAt: serverTimestamp(),
  };

  const extendedFields: Record<string, unknown> = {
    solvedIds: serializeIdList(nextSolvedIds),
    attemptedIds: serializeIdList(nextAttemptedIds),
  };

  if (claimedUsername) {
    basePayload.username = claimedUsername;
    useUserStore.getState().setProfileMeta({
      username: claimedUsername,
      bio: effectiveBio,
    });
  } else {
    useUserStore.getState().setProfileMeta({ bio: effectiveBio });
  }

  try {
    await writeUserDocWithFallback(userId, basePayload, extendedFields);
    useUserStore.getState().setLastSyncedUid(userId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
};

export const resetUserProgressToCloud = async () => {
  if (!auth.currentUser) {
    useUserStore.getState().resetProgress(true);
    return;
  }

  const userId = auth.currentUser.uid;
  const userPath = `users/${userId}`;
  const state = useUserStore.getState();

  const baseResetPayload: Record<string, unknown> = {
    uid: userId,
    displayName: (auth.currentUser.displayName || 'Unknown User').slice(0, 100),
    photoURL: (auth.currentUser.photoURL || '').slice(0, 1000),
    bio: (state.bio || 'Aspiring Logic Master').slice(0, 160),
    xp: 0,
    streak: 0,
    accuracy: 0,
    solvedCount: 0,
    totalAttempts: 0,
    activityLog: '[]',
    updatedAt: serverTimestamp(),
  };

  const extendedResetFields: Record<string, unknown> = {
    solvedIds: '[]',
    attemptedIds: '[]',
  };

  if (isValidUsernameFormat(normalizeUsername(state.username || ''))) {
    baseResetPayload.username = normalizeUsername(state.username);
  }

  try {
    await writeUserDocWithFallback(userId, baseResetPayload, extendedResetFields);
    useUserStore.getState().resetProgress(true);
    useUserStore.getState().setLastSyncedUid(userId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
};

export const updateProfileDetails = async (rawUsername: string, rawBio: string): Promise<{ username: string; bio: string }> => {
  const newUsername = normalizeUsername(rawUsername);
  const newBio = rawBio.trim().slice(0, 160);

  if (!isValidUsernameFormat(newUsername)) {
    throw new Error('Username must be 3–30 characters using only letters, numbers, underscores, or hyphens.');
  }

  // Require signed-in account for profile updates
  if (!auth.currentUser) {
    throw new Error('Please sign in to customize your profile.');
  }

  const userId = auth.currentUser.uid;
  const oldUsername = normalizeUsername(useUserStore.getState().username || '');

  // Check uniqueness if username is changing
  if (newUsername !== oldUsername) {
    let existingClaim;
    try {
      existingClaim = await getDoc(doc(db, 'usernames', newUsername));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `usernames/${newUsername}`);
    }

    if (existingClaim.exists() && existingClaim.data().uid !== userId) {
      throw new Error(`@${newUsername} is already taken. Try another handle.`);
    }
  }

  const state = useUserStore.getState();
  const batch = writeBatch(db);

  // Release old claim if user owned it and handle changed
  if (oldUsername && oldUsername !== newUsername && isValidUsernameFormat(oldUsername)) {
    try {
      const oldClaimSnap = await getDoc(doc(db, 'usernames', oldUsername));
      if (oldClaimSnap.exists() && oldClaimSnap.data().uid === userId) {
        batch.delete(doc(db, 'usernames', oldUsername));
      }
    } catch (error) {
      console.warn('Could not release previous username claim', error);
    }
  }

  const claimRef = doc(db, 'usernames', newUsername);
  batch.set(claimRef, {
    uid: userId,
    username: newUsername,
    updatedAt: serverTimestamp(),
  });

  const userRef = doc(db, 'users', userId);
  batch.set(
    userRef,
    {
      uid: userId,
      username: newUsername,
      bio: newBio,
      displayName: (auth.currentUser.displayName || 'Unknown User').slice(0, 100),
      photoURL: (auth.currentUser.photoURL || '').slice(0, 1000),
      xp: Math.max(0, state.xp),
      streak: Math.max(0, state.streak),
      accuracy: Math.min(100, Math.max(0, state.accuracy)),
      solvedCount: Math.max(0, state.solvedProblems.length),
      totalAttempts: Math.max(0, state.totalAttempts),
      activityLog: JSON.stringify(state.activityLog).slice(0, 10000),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `usernames/${newUsername}`);
  }

  useUserStore.getState().setProfileMeta({ username: newUsername, bio: newBio });
  return { username: newUsername, bio: newBio };
};

export const getUserProfileByUsername = async (rawUsername: string): Promise<PublicUserProfile | null> => {
  const slug = normalizeUsername(rawUsername);
  if (!isValidUsernameFormat(slug)) return null;

  let data: Record<string, any> | null = null;

  // 1. Direct lookup via unique usernames index (1 read)
  try {
    const claimSnap = await getDoc(doc(db, 'usernames', slug));
    if (claimSnap.exists()) {
      const uid = claimSnap.data().uid;
      if (typeof uid === 'string' && uid.length > 0) {
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (userSnap.exists()) {
          data = userSnap.data();
        }
      }
    }
  } catch (error) {
    console.warn('Username index lookup failed, falling back to query', error);
  }

  // 2. Fallback query for users who synced username without index doc
  if (!data) {
    try {
      const q = query(collection(db, 'users'), where('username', '==', slug), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        data = snap.docs[0].data();
      }
    } catch (error) {
      console.warn('Fallback username query failed', error);
    }
  }

  // 3. Last-resort fallback for legacy users without a stored username field (match normalized displayName)
  if (!data) {
    try {
      const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(100));
      const snap = await getDocs(q);
      for (const docSnap of snap.docs) {
        const candidate = docSnap.data();
        const candidateSlug = candidate.username
          ? normalizeUsername(candidate.username)
          : deriveDefaultUsername(candidate.displayName, candidate.uid);
        if (candidateSlug === slug) {
          data = candidate;
          break;
        }
      }
    } catch (error) {
      console.warn('Legacy leaderboard scan failed', error);
    }
  }

  if (!data) return null;

  return {
    uid: String(data.uid || ''),
    username: data.username ? normalizeUsername(data.username) : deriveDefaultUsername(data.displayName, data.uid),
    displayName: String(data.displayName || 'Learner'),
    bio: typeof data.bio === 'string' && data.bio.trim().length > 0 ? data.bio : 'Aspiring Logic Master',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
    xp: typeof data.xp === 'number' ? data.xp : 0,
    streak: typeof data.streak === 'number' ? data.streak : 0,
    accuracy: typeof data.accuracy === 'number' ? data.accuracy : 0,
    solvedCount: typeof data.solvedCount === 'number' ? data.solvedCount : 0,
    totalAttempts: typeof data.totalAttempts === 'number' ? data.totalAttempts : 0,
    activityLog: parseActivityLog(data.activityLog),
    solvedProblems: parseIdList(data.solvedIds),
  };
};

export const getLeaderboardData = async () => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('xp', 'desc'), limit(100));
    const querySnapshot = await getDocs(q);

    const leaderboard: any[] = [];
    querySnapshot.forEach((docSnap) => {
      const d = docSnap.data();
      leaderboard.push({
        ...d,
        username: d.username ? normalizeUsername(d.username) : deriveDefaultUsername(d.displayName, d.uid),
      });
    });

    return leaderboard;
  } catch (error) {
    console.error('Failed to fetch leaderboard', error);
    return [];
  }
};
