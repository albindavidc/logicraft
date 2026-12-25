import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { useUserStore } from '../store/useUserStore';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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

export const syncUserProgressToCloud = async () => {
  if (!auth.currentUser) return;
  
  const state = useUserStore.getState();
  const userId = auth.currentUser.uid;
  
  try {
    const userRef = doc(db, 'users', userId);
    
    await setDoc(userRef, {
      uid: userId,
      displayName: auth.currentUser.displayName || 'Unknown User',
      photoURL: auth.currentUser.photoURL || '',
      xp: state.xp,
      streak: state.streak,
      accuracy: state.accuracy,
      solvedCount: state.solvedProblems.length,
      totalAttempts: state.totalAttempts,
      activityLog: JSON.stringify(state.activityLog),
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    console.log('Progress synced to cloud');
  } catch (error) {
    console.error('Failed to sync progress', error);
  }
};

export const getLeaderboardData = async () => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('xp', 'desc'), limit(100));
    const querySnapshot = await getDocs(q);
    
    const leaderboard: any[] = [];
    querySnapshot.forEach((doc) => {
      leaderboard.push(doc.data());
    });
    
    return leaderboard;
  } catch (error) {
    console.error('Failed to fetch leaderboard', error);
    return [];
  }
};
