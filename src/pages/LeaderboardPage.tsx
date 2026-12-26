import { motion } from 'framer-motion';
import { Trophy, Medal, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLeaderboardData } from '../lib/firebase';
import { useUserStore } from '../store/useUserStore';

function getSafePhotoUrl(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

interface LeaderboardAvatarProps {
  photoURL: string;
  name: string;
  fallback: string;
  className: string;
}

function LeaderboardAvatar({ photoURL, name, fallback, className }: LeaderboardAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [photoURL]);

  const showImage = Boolean(photoURL) && !failed;

  return (
    <div className={className}>
      {showImage ? (
        <img
          src={photoURL}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{fallback}</span>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const currentUser = useUserStore(state => state.authUser);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoading(true);
        const data = await getLeaderboardData();
        if (data && data.length > 0) {
          const formattedData = data.map((u: any, index: number) => {
            const isCurrent = Boolean(currentUser && u.uid === currentUser.uid);
            const photoURL = getSafePhotoUrl(
              u.photoURL || (isCurrent ? currentUser?.photoURL : '')
            );
            return {
              rank: index + 1,
              uid: u.uid || '',
              name: u.displayName || 'Unknown User',
              username: u.username || '',
              score: u.xp || 0,
              photoURL,
              avatar: (u.displayName || 'U')[0].toUpperCase(),
              streak: u.streak || 0,
              isCurrentUser: isCurrent,
            };
          });
          
          formattedData.sort((a,b) => b.score - a.score);
          formattedData.forEach((item, idx) => item.rank = idx + 1);
          setLeaderboardData(formattedData.slice(0, 50)); // top 50
        } else {
          setLeaderboardData([]);
        }
      } catch (err) {
        console.error(err);
        setLeaderboardData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaderboard();
  }, [currentUser]);

  const top3 = leaderboardData.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="text-center mb-10 mt-4">
        <h1 className="font-display text-4xl font-bold text-white mb-3">Global Rankings</h1>
        <p className="text-[var(--text-secondary)]">Compete with thousands of learners worldwide. Climb the ranks.</p>
      </div>

      {/* Podium for Top 3 */}
      {top3.length === 3 && (
        <div className="flex justify-center items-end gap-2 md:gap-4 mb-12 h-64">
          {/* Rank 2 */}
          <motion.div initial={{y: 50, opacity: 0}} animate={{y:0, opacity: 1}} transition={{delay: 0.1}} className="w-24 md:w-32 flex flex-col items-center relative">
            <LeaderboardAvatar
              photoURL={top3[1]?.photoURL || ''}
              name={top3[1]?.name || 'Rank 2'}
              fallback={top3[1]?.avatar || 'U'}
              className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[var(--bg-secondary)] border-2 border-slate-300 overflow-hidden flex items-center justify-center text-lg font-bold text-slate-300 mb-3 z-10"
            />
            <Medal className="w-6 h-6 text-slate-300 absolute -top-4" />
            <div className="w-full h-32 bg-gradient-to-t from-slate-300/20 to-slate-300/5 border border-slate-300/20 rounded-t-lg flex justify-center pt-2">
              <span className="text-slate-300 font-bold text-xl">2</span>
            </div>
            <div className="mt-2 text-center text-sm font-medium text-[var(--text-secondary)] truncate w-full">
              {top3[1]?.username ? (
                <Link to={`/${top3[1].username}`} className="hover:text-[var(--accent-cyan)] transition-colors">
                  {top3[1]?.name}
                </Link>
              ) : top3[1]?.name}
            </div>
          </motion.div>

          {/* Rank 1 */}
          <motion.div initial={{y: 50, opacity: 0}} animate={{y:0, opacity: 1}} className="w-28 md:w-40 flex flex-col items-center relative z-10">
            <LeaderboardAvatar
              photoURL={top3[0]?.photoURL || ''}
              name={top3[0]?.name || 'Rank 1'}
              fallback={top3[0]?.avatar || 'U'}
              className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[var(--bg-secondary)] border-2 border-yellow-400 overflow-hidden flex items-center justify-center text-xl font-bold text-yellow-400 mb-3 shadow-[0_0_20px_rgba(250,204,21,0.3)]"
            />
            <Trophy className="w-8 h-8 text-yellow-400 absolute -top-6" />
            <div className="w-full h-40 bg-gradient-to-t from-yellow-400/20 to-yellow-400/5 border border-yellow-400/30 shadow-[0_0_20px_rgba(250,204,21,0.1)] rounded-t-lg flex justify-center pt-2">
              <span className="text-yellow-400 font-bold text-2xl drop-shadow-md">1</span>
            </div>
            <div className="mt-2 text-center text-sm font-bold text-white truncate w-full">
              {top3[0]?.username ? (
                <Link to={`/${top3[0].username}`} className="hover:text-[var(--accent-cyan)] transition-colors">
                  {top3[0]?.name}
                </Link>
              ) : top3[0]?.name}
            </div>
          </motion.div>

          {/* Rank 3 */}
          <motion.div initial={{y: 50, opacity: 0}} animate={{y:0, opacity: 1}} transition={{delay: 0.2}} className="w-24 md:w-32 flex flex-col items-center relative">
            <LeaderboardAvatar
              photoURL={top3[2]?.photoURL || ''}
              name={top3[2]?.name || 'Rank 3'}
              fallback={top3[2]?.avatar || 'U'}
              className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[var(--bg-secondary)] border-2 border-amber-600 overflow-hidden flex items-center justify-center text-lg font-bold text-amber-600 mb-3 z-10"
            />
            <Medal className="w-5 h-5 text-amber-600 absolute -top-3" />
            <div className="w-full h-24 bg-gradient-to-t from-amber-600/20 to-amber-600/5 border border-amber-600/20 rounded-t-lg flex justify-center pt-2">
              <span className="text-amber-600 font-bold text-lg">3</span>
            </div>
            <div className="mt-2 text-center text-sm font-medium text-[var(--text-secondary)] truncate w-full">
              {top3[2]?.username ? (
                <Link to={`/${top3[2].username}`} className="hover:text-[var(--accent-cyan)] transition-colors">
                  {top3[2]?.name}
                </Link>
              ) : top3[2]?.name}
            </div>
          </motion.div>
        </div>
      )}

      {/* List */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
           <h3 className="font-display font-semibold text-white">All-Time Leaderboard</h3>
           <select className="bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm rounded-lg px-3 py-1.5 focus:outline-none text-[var(--text-secondary)]">
             <option>All Time</option>
             <option>This Month</option>
             <option>This Week</option>
           </select>
        </div>
        
        <div className="flex flex-col">
          {isLoading ? (
            <div className="text-center py-12 text-[var(--text-muted)]">Loading leaderboard...</div>
          ) : leaderboardData.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">No users on the leaderboard yet. Be the first!</div>
          ) : leaderboardData.map((user, idx) => (
            <motion.div 
              initial={{opacity: 0, x: -10}} 
              animate={{opacity: 1, x: 0}} 
              transition={{delay: 0.3 + (idx * 0.05)}}
              key={user.rank} 
              className={`flex items-center px-6 py-4 border-b border-[var(--border-subtle)] last:border-0 hover:bg-white/[0.02] transition-colors ${user.isCurrentUser ? 'bg-[var(--accent-cyan)]/5 border-l-2 border-l-[var(--accent-cyan)]' : ''}`}
            >
              <div className="w-8 text-center font-mono text-[var(--text-muted)] font-medium mr-4">{user.rank}</div>
              <LeaderboardAvatar
                photoURL={user.photoURL}
                name={user.name}
                fallback={user.avatar}
                className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] overflow-hidden flex items-center justify-center text-xs font-bold text-slate-200 mr-4 shrink-0"
              />
              <div className="flex-1 font-medium text-white flex items-center gap-2 min-w-0">
                {user.username ? (
                  <Link
                    to={`/${user.username}`}
                    className="hover:text-[var(--accent-cyan)] transition-colors truncate"
                  >
                    {user.name}
                  </Link>
                ) : (
                  <span className="truncate">{user.name}</span>
                )}
                {user.isCurrentUser && <span className="text-xs bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] px-2 py-0.5 rounded-full font-mono shrink-0">YOU</span>}
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[var(--text-secondary)] text-sm mr-8 w-20">
                <Flame className="w-4 h-4 text-orange-500" /> {user.streak}d
              </div>
              <div className="text-right font-mono text-[var(--accent-cyan)] font-medium">
                {user.score.toLocaleString()} XP
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
