import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { getPuzzleById, getTotalPuzzles } from '../utils/puzzleData';
import { db } from '../firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const PuzzlePage = ({ currentPuzzle, onPuzzleComplete, onShowLeaderboard, onShowAdminPanel }) => {
  const { user, isGuest } = useAuth();
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const puzzle = getPuzzleById(currentPuzzle);
  const totalPuzzles = getTotalPuzzles();
  const isLastPuzzle = currentPuzzle === totalPuzzles;

  useEffect(() => {
    setAnswer('');
    setFeedback('');
    setShowHint(false);
  }, [currentPuzzle]);

  const saveProgressToFirestore = async (puzzleId, timestamp) => {
    if (!user) return;

    try {
      const userProgressRef = doc(db, 'userProgress', user.uid);
      const userProgressDoc = await getDoc(userProgressRef);
      
      let progressData = { userId: user.uid, email: user.email, displayName: user.displayName };
      
      if (userProgressDoc.exists()) {
        progressData = { ...userProgressDoc.data() };
      }

      progressData[`puzzle_${puzzleId}`] = {
        completed: true,
        timestamp: timestamp,
        answer: answer.toLowerCase().trim()
      };

      progressData.lastUpdated = timestamp;
      progressData.currentPuzzle = puzzleId + 1;

      await setDoc(userProgressRef, progressData);
    } catch (error) {
      console.error('Error saving progress to Firestore:', error);
    }
  };

  const saveProgressToLocalStorage = (puzzleId, timestamp) => {
    const guestProgress = JSON.parse(localStorage.getItem('guestProgress') || '{}');
    guestProgress[`puzzle_${puzzleId}`] = {
      completed: true,
      timestamp: timestamp,
      answer: answer.toLowerCase().trim()
    };
    guestProgress.lastUpdated = timestamp;
    guestProgress.currentPuzzle = puzzleId + 1;
    localStorage.setItem('guestProgress', JSON.stringify(guestProgress));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;

    setIsSubmitting(true);
    setFeedback('');

    const userAnswer = answer.toLowerCase().trim();
    const correctAnswer = puzzle.answer.toLowerCase().trim();

    if (userAnswer === correctAnswer) {
      const timestamp = new Date().toISOString();
      
      // Save progress
      if (isGuest) {
        saveProgressToLocalStorage(puzzle.id, timestamp);
      } else {
        await saveProgressToFirestore(puzzle.id, timestamp);
      }

      setFeedback('🎉 Correct! Well done!');
      
      setTimeout(() => {
        onPuzzleComplete();
      }, 1500);
    } else {
      setFeedback('❌ Not quite right. Try again!');
    }

    setIsSubmitting(false);
  };

  if (!puzzle) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Puzzle not found</h2>
        <p className="text-gray-600">This puzzle doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Puzzle {puzzle.id}: {puzzle.title}
          </h1>
          <div className="flex items-center gap-4">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              {puzzle.difficulty}
            </span>
            <span className="text-gray-600">
              Progress: {currentPuzzle}/{totalPuzzles}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onShowAdminPanel}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            🔧 Check All
          </button>
          <button
            onClick={onShowLeaderboard}
            disabled={isGuest}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            🏆 Leaderboard
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="mb-6">
            <img
              src={puzzle.imageUrl}
              alt={`Puzzle ${puzzle.id}`}
              className="w-full max-w-2xl mx-auto rounded-lg shadow-lg"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/600x400/6B7280/FFFFFF?text=Puzzle+Image';
              }}
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-2">
                Your Answer:
              </label>
              <input
                type="text"
                id="answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter your decoded answer..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting || !answer.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                {isSubmitting ? 'Checking...' : 'Submit Answer'}
              </button>
              
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                💡 Hint
              </button>
            </div>
          </form>

          {showHint && (
            <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
              <p className="text-yellow-800">
                <strong>Hint:</strong> {puzzle.hint}
              </p>
            </div>
          )}

          {feedback && (
            <div className={`mt-4 p-4 rounded-lg ${
              feedback.includes('Correct') 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              <p className="font-medium">{feedback}</p>
            </div>
          )}
        </div>
      </div>

      {isGuest && (
        <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-orange-800 text-sm">
            <strong>Guest Mode:</strong> Your progress is only saved locally and won't appear on the leaderboard. 
            Sign in with Google to compete and save your progress permanently!
          </p>
        </div>
      )}
    </div>
  );
};

export default PuzzlePage;