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
import { isValidUsernameFormat, normalizeUsername, parseActivityLog } from '../utils/streak';
import type { ActivityEntry } from '../store/useUserStore';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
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
}

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error signing in with Google', error);
    throw error;
  }
};

export const signOutUser = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out', error);
    throw error;
  }
};

export const deriveDefaultUsername = (displayName?: string | null, uid?: string): string => {
  const fromName = normalizeUsername(displayName || '');
  if (isValidUsernameFormat(fromName)) return fromName;
  if (uid) {
    const fallback = normalizeUsername(`user${uid.slice(0, 8)}`);
    if (isValidUsernameFormat(fallback)) return fallback;
  }
  return 'learner';
};

export const syncUserProgressToCloud = async () => {
  if (!auth.currentUser) return;

  const state = useUserStore.getState();
  const userId = auth.currentUser.uid;
  const userPath = `users/${userId}`;

  // Use stored username if valid, otherwise derive from Google displayName
  let targetUsername = normalizeUsername(state.username || '');
  if (!isValidUsernameFormat(targetUsername)) {
    targetUsername = deriveDefaultUsername(auth.currentUser.displayName, userId);
  }

  // Safely check if username claim belongs to someone else; if free, claim it
  let canIncludeUsername = false;
  try {
    const claimSnap = await getDoc(doc(db, 'usernames', targetUsername));
    if (!claimSnap.exists()) {
      const claimRef = doc(db, 'usernames', targetUsername);
      await setDoc(claimRef, {
        uid: userId,
        username: targetUsername,
        updatedAt: serverTimestamp(),
      });
      canIncludeUsername = true;
    } else if (claimSnap.data().uid === userId) {
      canIncludeUsername = true;
    }
  } catch (error) {
    console.warn('Could not verify username claim during sync', error);
  }

  const payload: Record<string, unknown> = {
    uid: userId,
    displayName: (auth.currentUser.displayName || 'Unknown User').slice(0, 100),
    photoURL: (auth.currentUser.photoURL || '').slice(0, 1000),
    bio: (state.bio || '').slice(0, 160),
    xp: Math.max(0, state.xp),
    streak: Math.max(0, state.streak),
    accuracy: Math.min(100, Math.max(0, state.accuracy)),
    solvedCount: Math.max(0, state.solvedProblems.length),
    totalAttempts: Math.max(0, state.totalAttempts),
    activityLog: JSON.stringify(state.activityLog).slice(0, 10000),
    updatedAt: serverTimestamp(),
  };

  if (canIncludeUsername) {
    payload.username = targetUsername;
  }

  try {
    await setDoc(doc(db, 'users', userId), payload, { merge: true });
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

  // If signed out, update local store only
  if (!auth.currentUser) {
    useUserStore.getState().setProfileMeta({ username: newUsername, bio: newBio });
    return { username: newUsername, bio: newBio };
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
