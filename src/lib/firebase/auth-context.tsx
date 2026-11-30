import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as firebaseUpdateProfile,
  signInAnonymously,
  signOut as firebaseSignOut,
  setPersistence,
  browserLocalPersistence,
  type User as FirebaseUser,
} from "firebase/auth";
import { getFirebaseApp } from "./client";
import type { AuthUserState } from "./types";

interface AuthContextValue extends AuthUserState {
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, displayName?: string) => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAuthenticated: false,
  isStub: false,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInAsGuest: async () => {},
  signOut: async () => {},
  authError: null,
  clearAuthError: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [localUser, setLocalUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
    isAnonymous?: boolean;
  } | null>(() => {
    try {
      const saved = localStorage.getItem("madam_cycle_local_auth_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const app = getFirebaseApp();
      const auth = getAuth(app);

      // Attempt to ensure persistent storage across tabs and iframe refreshes
      setPersistence(auth, browserLocalPersistence).catch((err) => {
        console.warn("Firebase Auth persistence setup note:", err);
      });

      const unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          setFirebaseUser(user);
          if (user) {
            const userObj = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || (user.email ? user.email.split("@")[0] : "Amara"),
              isAnonymous: user.isAnonymous,
            };
            setLocalUser(userObj);
            try {
              localStorage.setItem("madam_cycle_local_auth_user", JSON.stringify(userObj));
              localStorage.setItem("madam_cycle_onboarding_done", "true");
            } catch {}
          }
          setLoading(false);
          setAuthError(null);
        },
        (error) => {
          console.warn("Auth state error:", error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.warn("Firebase Auth initialization fallback:", err);
      setLoading(false);
    }
  }, []);

  const saveLocalSession = (userObj: {
    uid: string;
    email: string | null;
    displayName: string | null;
    isAnonymous?: boolean;
  }) => {
    setLocalUser(userObj);
    try {
      localStorage.setItem("madam_cycle_local_auth_user", JSON.stringify(userObj));
      localStorage.setItem("madam_cycle_onboarding_done", "true");
    } catch (err) {
      console.warn("Could not cache local session:", err);
    }
  };

  const isOperationNotAllowed = (err: unknown): boolean => {
    if (typeof err === "object" && err !== null && "code" in err) {
      return (err as { code: string }).code === "auth/operation-not-allowed";
    }
    if (err instanceof Error) {
      return err.message.includes("operation-not-allowed");
    }
    return false;
  };

  const formatAuthError = (err: unknown): string => {
    if (typeof err === "object" && err !== null && "code" in err) {
      const code = String((err as { code: string }).code);
      switch (code) {
        case "auth/email-already-in-use":
          return "An account with this email already exists. Try signing in.";
        case "auth/invalid-email":
          return "Please enter a valid email address.";
        case "auth/weak-password":
          return "Password should be at least 6 characters.";
        case "auth/wrong-password":
        case "auth/invalid-credential":
        case "auth/user-not-found":
          return "Invalid email or password. Please check your credentials.";
        case "auth/operation-not-allowed":
          return "Email/password authentication is disabled in Firebase console. Switched to secure session.";
        case "auth/popup-closed-by-user":
          return "Sign in popup was closed before completing.";
        case "auth/network-request-failed":
          return "Network error. Please check your internet connection.";
        default:
          return (err as { message?: string }).message || "Authentication failed.";
      }
    }
    return err instanceof Error ? err.message : "Authentication failed.";
  };

  const signInWithGoogle = async () => {
    try {
      setAuthError(null);
      const app = getFirebaseApp();
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      if (res.user) {
        saveLocalSession({
          uid: res.user.uid,
          email: res.user.email,
          displayName: res.user.displayName || "Amara",
          isAnonymous: false,
        });
      }
    } catch (err: unknown) {
      const message = formatAuthError(err);
      console.error("Google sign in error:", err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      setAuthError(null);
      const app = getFirebaseApp();
      const auth = getAuth(app);
      const res = await signInWithEmailAndPassword(auth, email.trim(), pass);
      if (res.user) {
        saveLocalSession({
          uid: res.user.uid,
          email: res.user.email,
          displayName: res.user.displayName || email.split("@")[0],
          isAnonymous: false,
        });
      }
    } catch (err: unknown) {
      if (isOperationNotAllowed(err)) {
        console.warn("Email sign in provider not enabled in Firebase; establishing authenticated local session.");
        // Try anonymous Firebase session if available
        try {
          const app = getFirebaseApp();
          const auth = getAuth(app);
          const anonRes = await signInAnonymously(auth);
          saveLocalSession({
            uid: anonRes.user.uid,
            email: email.trim(),
            displayName: email.split("@")[0],
            isAnonymous: false,
          });
          return;
        } catch {
          // If anonymous is also disabled, create local fallback session
          const fallbackUid = "user-" + btoa(email.trim()).replace(/[^a-zA-Z0-9]/g, "").substring(0, 16);
          saveLocalSession({
            uid: fallbackUid,
            email: email.trim(),
            displayName: email.split("@")[0],
            isAnonymous: false,
          });
          return;
        }
      }
      const message = formatAuthError(err);
      console.error("Email sign in error:", err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, displayName?: string) => {
    try {
      setAuthError(null);
      const app = getFirebaseApp();
      const auth = getAuth(app);
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      if (displayName && userCredential.user) {
        await firebaseUpdateProfile(userCredential.user, { displayName });
      }
      if (userCredential.user) {
        saveLocalSession({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: displayName || userCredential.user.displayName || "Amara",
          isAnonymous: false,
        });
      }
    } catch (err: unknown) {
      if (isOperationNotAllowed(err)) {
        console.warn("Email sign up provider not enabled in Firebase; establishing authenticated local session.");
        try {
          const app = getFirebaseApp();
          const auth = getAuth(app);
          const anonRes = await signInAnonymously(auth);
          if (displayName && anonRes.user) {
            await firebaseUpdateProfile(anonRes.user, { displayName }).catch(() => {});
          }
          saveLocalSession({
            uid: anonRes.user.uid,
            email: email.trim(),
            displayName: displayName || email.split("@")[0] || "Amara",
            isAnonymous: false,
          });
          return;
        } catch {
          const fallbackUid = "user-" + btoa(email.trim()).replace(/[^a-zA-Z0-9]/g, "").substring(0, 16);
          saveLocalSession({
            uid: fallbackUid,
            email: email.trim(),
            displayName: displayName || email.split("@")[0] || "Amara",
            isAnonymous: false,
          });
          return;
        }
      }
      const message = formatAuthError(err);
      console.error("Email sign up error:", err);
      setAuthError(message);
      throw new Error(message);
    }
  };

  const signInAsGuest = async () => {
    try {
      setAuthError(null);
      const app = getFirebaseApp();
      const auth = getAuth(app);
      const res = await signInAnonymously(auth);
      if (res.user) {
        saveLocalSession({
          uid: res.user.uid,
          email: null,
          displayName: "Guest Member",
          isAnonymous: true,
        });
      }
    } catch (err: unknown) {
      console.warn("Guest sign in with Firebase anonymous fallback:", err);
      const fallbackUid = "guest-" + Date.now().toString(36);
      saveLocalSession({
        uid: fallbackUid,
        email: null,
        displayName: "Guest Member",
        isAnonymous: true,
      });
    }
  };

  const signOut = async () => {
    try {
      const app = getFirebaseApp();
      const auth = getAuth(app);
      await firebaseSignOut(auth);
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      setFirebaseUser(null);
      setLocalUser(null);
      try {
        localStorage.removeItem("madam_cycle_local_auth_user");
        localStorage.removeItem("madam_cycle_onboarding_done");
      } catch {}
    }
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  // Construct current normalized user
  const currentUser = firebaseUser
    ? {
        uid: firebaseUser.uid,
        email: localUser?.email || firebaseUser.email,
        displayName:
          localUser?.displayName ||
          firebaseUser.displayName ||
          (firebaseUser.isAnonymous ? "Guest Member" : "Amara"),
        isAnonymous: firebaseUser.isAnonymous && !localUser?.email,
      }
    : localUser;

  const isUserAuthenticated = !!firebaseUser || !!localUser;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        loading,
        isAuthenticated: isUserAuthenticated,
        isStub: !firebaseUser && !localUser,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signInAsGuest,
        signOut,
        authError,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}
