import { useState, useEffect } from 'react';
import { useAuth, AuthProvider } from './hooks/useAuth.jsx';
import LandingPage from './components/LandingPage';
import PuzzlePage from './components/PuzzlePage';
import Leaderboard from './components/Leaderboard';
import UserProfile from './components/UserProfile';
import CompletionPage from './components/CompletionPage';
import AdminPanel from './components/AdminPanel';
import { getTotalPuzzles } from './utils/puzzleData';
import { db } from './firebase/config';
import { doc, getDoc } from 'firebase/firestore';

function AppContent() {
  const { user, loading, isGuest } = useAuth();
  const [currentView, setCurrentView] = useState('landing');
  const [currentPuzzle, setCurrentPuzzle] = useState(1);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const totalPuzzles = getTotalPuzzles();

  // Load user progress on authentication
  useEffect(() => {
    const loadUserProgress = async () => {
      if (user && !isGuest) {
        try {
          const userProgressRef = doc(db, 'userProgress', user.uid);
          const userProgressDoc = await getDoc(userProgressRef);
          
          if (userProgressDoc.exists()) {
            const data = userProgressDoc.data();
            const savedPuzzle = data.currentPuzzle || 1;
            setCurrentPuzzle(Math.min(savedPuzzle, totalPuzzles + 1));
          }
        } catch (error) {
          console.error('Error loading user progress:', error);
        }
      } else if (isGuest) {
        // Load guest progress from localStorage
        const guestProgress = JSON.parse(localStorage.getItem('guestProgress') || '{}');
        const savedPuzzle = guestProgress.currentPuzzle || 1;
        setCurrentPuzzle(Math.min(savedPuzzle, totalPuzzles + 1));
      }
    };

    if (currentView === 'competition') {
      loadUserProgress();
    }
  }, [user, isGuest, currentView, totalPuzzles]);

  const handleStartCompetition = () => {
    setCurrentView('competition');
  };

  const handlePuzzleComplete = () => {
    if (currentPuzzle >= totalPuzzles) {
      setCurrentView('completion');
    } else {
      setCurrentPuzzle(prev => prev + 1);
    }
  };

  const handleRestart = () => {
    setCurrentPuzzle(1);
    setCurrentView('competition');
    
    // Clear progress
    if (isGuest) {
      localStorage.removeItem('guestProgress');
    }
    // For authenticated users, we keep their progress in Firestore
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
    setCurrentPuzzle(1);
  };

  const handleShowLeaderboard = () => {
    setShowLeaderboard(true);
  };

  const handleCloseLeaderboard = () => {
    setShowLeaderboard(false);
  };

  const handleShowAdminPanel = () => {
    setShowAdminPanel(true);
  };

  const handleCloseAdminPanel = () => {
    setShowAdminPanel(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading Diary Decoding Competition...</p>
        </div>
      </div>
    );
  }

  if (currentView === 'landing') {
    return <LandingPage onStartCompetition={handleStartCompetition} />;
  }

  if (currentView === 'completion') {
    return (
      <CompletionPage 
        onRestart={handleRestart}
        onShowLeaderboard={handleShowLeaderboard}
      />
    );
  }

  if (currentView === 'competition') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handleBackToLanding}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Home
            </button>
            
            <h1 className="text-2xl font-bold text-gray-800">
              🔍 Diary Decoding Competition
            </h1>
            
            <div className="w-24"></div> {/* Spacer for centering */}
          </div>

          {/* User Profile */}
          <UserProfile 
            currentPuzzle={currentPuzzle} 
            totalPuzzles={totalPuzzles} 
          />

          {/* Main Content */}
          <PuzzlePage
            currentPuzzle={currentPuzzle}
            onPuzzleComplete={handlePuzzleComplete}
            onShowLeaderboard={handleShowLeaderboard}
            onShowAdminPanel={handleShowAdminPanel}
          />
        </div>

        {/* Leaderboard Modal */}
        {showLeaderboard && (
          <Leaderboard onClose={handleCloseLeaderboard} />
        )}

        {/* Admin Panel Modal */}
        {showAdminPanel && (
          <AdminPanel onClose={handleCloseAdminPanel} />
        )}
      </div>
    );
  }

  return null;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;