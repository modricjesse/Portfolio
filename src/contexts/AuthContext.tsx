import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  auth,
  googleAuthProvider,
  googleCalendarReconnectProvider,
} from '../lib/firebase';

// Store OAuth access token strictly in memory (never localStorage or sessionStorage).
let cachedCalendarAccessToken: string | null = null;
let isPopupSignInActive = false;

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  calendarAccessToken: string | null;
  hasCalendarAccess: boolean;
  signInWithGoogle: () => Promise<void>;
  connectGoogleCalendar: () => Promise<string | null>;
  clearCalendarAccessToken: () => void;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [calendarAccessToken, setCalendarAccessToken] = useState<string | null>(
    cachedCalendarAccessToken,
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser && !isPopupSignInActive) {
        cachedCalendarAccessToken = null;
        setCalendarAccessToken(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const runGooglePopup = useCallback(async (provider: GoogleAuthProvider) => {
    setAuthBusy(true);
    setAuthError(null);
    isPopupSignInActive = true;
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      cachedCalendarAccessToken = token;
      setCalendarAccessToken(token);
      return token;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Google sign-in could not be completed.';
      setAuthError(message);
      return null;
    } finally {
      isPopupSignInActive = false;
      setAuthBusy(false);
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await runGooglePopup(googleAuthProvider);
  }, [runGooglePopup]);

  const connectGoogleCalendar = useCallback(async () => {
    return runGooglePopup(googleCalendarReconnectProvider);
  }, [runGooglePopup]);

  const clearCalendarAccessToken = useCallback(() => {
    cachedCalendarAccessToken = null;
    setCalendarAccessToken(null);
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      cachedCalendarAccessToken = null;
      setCalendarAccessToken(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign out right now.';
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) {
      return null;
    }
    return auth.currentUser.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        authError,
        calendarAccessToken,
        hasCalendarAccess: Boolean(calendarAccessToken),
        signInWithGoogle,
        connectGoogleCalendar,
        clearCalendarAccessToken,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
