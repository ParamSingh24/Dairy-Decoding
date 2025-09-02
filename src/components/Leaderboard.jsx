import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { db } from '../firebase/config';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { getTotalPuzzles } from '../utils/puzzleData';

const Leaderboard = ({ onClose }) => {
  const { user, isGuest } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const totalPuzzles = getTotalPuzzles();

  useEffect(() => {
    if (isGuest) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'userProgress'), orderBy('lastUpdated', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const users = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        let completedPuzzles = 0;
        let totalTime = 0;
        let lastCompletionTime = null;

        // Count completed puzzles and calculate total time
        for (let i = 1; i <= totalPuzzles; i++) {
          const puzzleKey = `puzzle_${i}`;
          if (data[puzzleKey] && data[puzzleKey].completed) {
            completedPuzzles++;
            if (data[puzzleKey].timestamp) {
              const timestamp = new Date(data[puzzleKey].timestamp);
              if (!lastCompletionTime || timestamp > lastCompletionTime) {
                lastCompletionTime = timestamp;
              }
            }
          }
        }

        if (completedPuzzles > 0) {
          users.push({
            id: doc.id,
            displayName: data.displayName || data.email || 'Anonymous',
            email: data.email,
            completedPuzzles,
            totalPuzzles,
            lastUpdated: data.lastUpdated,
            lastCompletionTime,
            isCurrentUser: user && doc.id === user.uid
          });
        }
      });

      // Sort by completed puzzles (desc), then by last completion time (asc for faster completion)
      users.sort((a, b) => {
        if (a.completedPuzzles !== b.completedPuzzles) {
          return b.completedPuzzles - a.completedPuzzles;
        }
        if (a.lastCompletionTime && b.lastCompletionTime) {
          return a.lastCompletionTime - b.lastCompletionTime;
        }
        return 0;
      });

      setLeaderboardData(users);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching leaderboard:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isGuest, totalPuzzles]);

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getRankEmoji = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  if (isGuest) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏆 Leaderboard</h2>
            <div className="text-6xl mb-4">🔒</div>
            <p className="text-gray-600 mb-6">
              The leaderboard is only available for authenticated users. Sign in with Google to compete and see your ranking!
            </p>
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-800">🏆 Leaderboard</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading leaderboard...</p>
          </div>
        ) : leaderboardData.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-gray-600 text-lg">No competitors yet!</p>
            <p className="text-gray-500">Be the first to complete a puzzle and claim the top spot!</p>
          </div>
        ) : (
          <div className="overflow-y-auto max-h-96">
            <div className="space-y-3">
              {leaderboardData.map((userData, index) => (
                <div
                  key={userData.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    userData.isCurrentUser
                      ? 'bg-blue-50 border-blue-300 shadow-md'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold min-w-[3rem] text-center">
                      {getRankEmoji(index)}
                    </div>
                    <div>
                      <p className={`font-semibold ${userData.isCurrentUser ? 'text-blue-800' : 'text-gray-800'}`}>
                        {userData.displayName}
                        {userData.isCurrentUser && ' (You)'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {userData.email}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-bold text-lg text-gray-800">
                      {userData.completedPuzzles}/{userData.totalPuzzles}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTime(userData.lastCompletionTime)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;