import { useAuth } from '../hooks/useAuth.jsx';

const UserProfile = ({ currentPuzzle, totalPuzzles }) => {
  const { user, logout, isGuest, exitGuestMode } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleExitGuest = () => {
    exitGuestMode();
  };

  if (isGuest) {
    return (
      <div className="bg-orange-100 border-l-4 border-orange-500 p-4 mb-6 rounded-r-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl">👤</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-orange-800">
                Guest Mode Active
              </p>
              <p className="text-xs text-orange-600">
                Progress: {currentPuzzle - 1}/{totalPuzzles} • Not saved • No leaderboard access
              </p>
            </div>
          </div>
          <button
            onClick={handleExitGuest}
            className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded text-sm transition-colors"
          >
            Exit Guest
          </button>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="bg-green-100 border-l-4 border-green-500 p-4 mb-6 rounded-r-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <img
                className="h-10 w-10 rounded-full"
                src={user.photoURL || 'https://via.placeholder.com/40'}
                alt={user.displayName || 'User'}
              />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                {user.displayName || user.email}
              </p>
              <p className="text-xs text-green-600">
                Progress: {currentPuzzle - 1}/{totalPuzzles} • Saved to cloud • Leaderboard eligible
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default UserProfile;