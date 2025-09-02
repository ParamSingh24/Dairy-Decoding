import { useAuth } from '../hooks/useAuth.jsx';

const CompletionPage = ({ onRestart, onShowLeaderboard }) => {
  const { user, isGuest } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20">
          <div className="mb-8">
            <div className="text-8xl mb-6">🎉</div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Congratulations!
            </h1>
            <p className="text-xl md:text-2xl text-green-100 mb-6">
              You've successfully decoded all the diary mysteries!
            </p>
            <p className="text-lg text-green-200">
              Your detective skills are truly impressive. You've proven yourself as a master decoder!
            </p>
          </div>

          <div className="space-y-4">
            {!isGuest && (
              <button
                onClick={onShowLeaderboard}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                🏆 View Leaderboard
              </button>
            )}
            
            <button
              onClick={onRestart}
              className="w-full bg-white/20 hover:bg-white/30 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 border border-white/30"
            >
              🔄 Play Again
            </button>
          </div>

          {isGuest && (
            <div className="mt-6 p-4 bg-orange-500/20 rounded-lg border border-orange-400/30">
              <p className="text-orange-200 text-sm">
                <strong>Guest Mode:</strong> Sign in with Google to save your achievement and compete on the leaderboard!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompletionPage;