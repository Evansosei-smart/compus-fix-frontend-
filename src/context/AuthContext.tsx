import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '../types/campusfix';
import {
  campusFixApi,
  getStoredToken,
  isLiveApiConfigured,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';
import {
  changeReviewPassword,
  loadCurrentReviewUser,
  loginReviewAccount,
  registerReviewAccount,
  requestReviewPasswordReset,
  saveCurrentReviewUser,
  updateReviewDisplayName,
} from '../services/reviewStore';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isLiveBackend: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithGoogle: (credential: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  changePassword: (newPassword: string) => Promise<User>;
  updateProfile: (fullName: string) => Promise<User>;
  requestPasswordReset: (email: string) => Promise<{ message: string }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isLiveBackend = isLiveApiConfigured();

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (isLiveBackend) {
        const token = getStoredToken();
        if (!token) {
          if (active) setLoading(false);
          return;
        }
        try {
          const me = await campusFixApi.auth.me();
          if (active) setUser(me);
        } catch {
          setStoredToken(null);
          if (active) setUser(null);
        } finally {
          if (active) setLoading(false);
        }
      } else {
        const stored = loadCurrentReviewUser();
        if (active) {
          setUser(stored);
          setLoading(false);
        }
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, [isLiveBackend]);

  useEffect(() => {
    if (!isLiveBackend) return;
    setUnauthorizedHandler(() => {
      setStoredToken(null);
      setUser(null);
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [isLiveBackend]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<User> => {
      // Role is always sourced strictly from the authenticated user record
      // (backend response in live mode, account store in local review mode).
      if (isLiveBackend) {
        const res = await campusFixApi.auth.login({ email, password });
        setStoredToken(res.token);
        setUser(res.user);
        return res.user;
      }
      const nextUser = loginReviewAccount(email, password);
      setUser(nextUser);
      return nextUser;
    },
    [isLiveBackend]
  );

  const signInWithGoogle = useCallback(
    async (credential: string): Promise<User> => {
      if (!isLiveBackend) {
        throw new Error('Google sign-in requires a live backend (VITE_API_BASE_URL).');
      }
      const res = await campusFixApi.auth.googleLogin(credential);
      setStoredToken(res.token);
      setUser(res.user);
      return res.user;
    },
    [isLiveBackend]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string): Promise<User> => {
      if (isLiveBackend) {
        const res = await campusFixApi.auth.register({ fullName, email, password });
        setStoredToken(res.token);
        setUser(res.user);
        return res.user;
      }
      const nextUser = registerReviewAccount(fullName, email, password);
      setUser(nextUser);
      return nextUser;
    },
    [isLiveBackend]
  );

  const changePassword = useCallback(
    async (newPassword: string): Promise<User> => {
      if (!user) {
        throw new Error('Sign in before changing your password.');
      }
      if (isLiveBackend) {
        throw new Error(
          'Password updates require the live backend endpoint (POST /api/auth/change-password).'
        );
      }
      const updatedUser = changeReviewPassword(user.id, newPassword);
      setUser(updatedUser);
      return updatedUser;
    },
    [isLiveBackend, user]
  );

  const updateProfile = useCallback(
    async (fullName: string): Promise<User> => {
      if (!user) {
        throw new Error('Sign in before updating your profile.');
      }
      if (isLiveBackend) {
        throw new Error(
          'Profile updates require the live backend endpoint (PATCH /api/auth/me).'
        );
      }
      const updatedUser = updateReviewDisplayName(user.id, fullName);
      setUser(updatedUser);
      return updatedUser;
    },
    [isLiveBackend, user]
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<{ message: string }> => {
      if (isLiveBackend) {
        throw new Error(
          'Password reset emails require the live backend endpoint (POST /api/auth/forgot-password).'
        );
      }
      const result = requestReviewPasswordReset(email);
      return { message: result.message };
    },
    [isLiveBackend]
  );

  const signOut = useCallback(() => {
    if (isLiveBackend) {
      setStoredToken(null);
    } else {
      saveCurrentReviewUser(null);
    }
    setUser(null);
  }, [isLiveBackend]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isLiveBackend,
      signIn,
      signInWithGoogle,
      register,
      changePassword,
      updateProfile,
      requestPasswordReset,
      signOut,
    }),
    [user, loading, isLiveBackend, signIn, register, changePassword, updateProfile, requestPasswordReset, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
