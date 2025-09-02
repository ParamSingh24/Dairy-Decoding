import { useState, useEffect, createContext, useContext } from 'react';
import { auth, googleProvider, db } from '../firebase/config';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user);
      setUser(user);
      
      if (user && !isGuest) {
        // Ensure user document exists in Firestore
        try {
          const userRef = doc(db, 'userProgress', user.uid);
          const userDoc = await getDoc(userRef);
          
          if (!userDoc.exists()) {
            await setDoc(userRef, {
              userId: user.uid,
              email: user.email,
              displayName: user.displayName || user.email,
              photoURL: user.photoURL,
              createdAt: new Date().toISOString(),
              lastUpdated: new Date().toISOString(),
              currentPuzzle: 1
            });
            console.log('Created user document on auth state change');
          } else {
            // Update user info in case it changed
            await setDoc(userRef, {
              ...userDoc.data(),
              displayName: user.displayName || user.email,
              photoURL: user.photoURL,
              lastUpdated: new Date().toISOString()
            }, { merge: true });
          }
        } catch (error) {
          console.error('Error creating/updating user document:', error);
        }
      }
      
      setLoading(false);
      
      // If user signs out, reset guest mode
      if (!user) {
        setIsGuest(false);
      }
    });

    return () => unsubscribe();
  }, [isGuest]);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      console.log('Attempting Google sign-in...');
      
      const result = await signInWithPopup(auth, googleProvider);
      console.log('Google sign-in successful:', result.user);
      
      // Create or update user document in Firestore
      const userRef = doc(db, 'userProgress', result.user.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        // Create new user document
        await setDoc(userRef, {
          userId: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || result.user.email,
          photoURL: result.user.photoURL,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          currentPuzzle: 1
        });
        console.log('Created new user document in Firestore');
      } else {
        // Update existing user document
        await setDoc(userRef, {
          ...userDoc.data(),
          displayName: result.user.displayName || result.user.email,
          photoURL: result.user.photoURL,
          lastUpdated: new Date().toISOString()
        }, { merge: true });
        console.log('Updated existing user document in Firestore');
      }
      
      setIsGuest(false);
      return result.user;
    } catch (error) {
      console.error('Error signing in with Google:', error);
      let errorMessage = 'Failed to sign in with Google. ';
      
      if (error.code === 'auth/popup-blocked') {
        errorMessage += 'Please allow popups for this site and try again.';
      } else if (error.code === 'auth/popup-closed-by-user') {
        errorMessage += 'Sign-in was cancelled.';
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage += 'This domain is not authorized for Google Sign-In.';
      } else {
        errorMessage += 'Please try again or check your internet connection.';
      }
      
      alert(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setIsGuest(false);
      console.log('User signed out successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const enterGuestMode = () => {
    console.log('Entering guest mode');
    setIsGuest(true);
  };

  const exitGuestMode = () => {
    console.log('Exiting guest mode');
    setIsGuest(false);
  };

  const value = {
    user,
    loading,
    isGuest,
    signInWithGoogle,
    logout,
    enterGuestMode,
    exitGuestMode
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};