import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  isFirebaseConfigured, 
  auth 
} from "../services/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  sendPasswordResetEmail,
  updateProfile as fbUpdateProfile,
  updatePassword as fbUpdatePassword,
  onAuthStateChanged
} from "firebase/auth";
import { dbService, UserProfile } from "../services/db";

interface AuthContextType {
  user: any; // Firebase user or Mock user
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (name: string, photoUrl?: string) => Promise<void>;
  changePassword: (password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = profile?.role === "admin";

  const refreshProfile = async () => {
    if (user) {
      const uid = user.uid || user.id;
      const userProfile = await dbService.getProfile(uid);
      setProfile(userProfile);
    }
  };

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          setUser(fbUser);
          const p = await dbService.getProfile(fbUser.uid);
          if (p) {
            setProfile(p);
          } else {
            // Create initial profile
            const newP = await dbService.updateProfile(fbUser.uid, {
              name: fbUser.displayName || "FinFlow User",
              email: fbUser.email || "",
              photo: fbUser.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
              createdAt: new Date().toISOString(),
              role: fbUser.email === "admin@finflow.com" ? "admin" : "user",
              points: 100,
              streak: 1,
              badges: ["🏆 First Budget Created"]
            });
            setProfile(newP);
          }
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Local Storage Demo Auth logic
      const savedSession = sessionStorage.getItem("finflow_session") || localStorage.getItem("finflow_session");
      if (savedSession) {
        try {
          const sessionUser = JSON.parse(savedSession);
          setUser(sessionUser);
          dbService.getProfile(sessionUser.id).then((p) => {
            setProfile(p);
            setLoading(false);
          });
        } catch (e) {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean) => {
    setLoading(true);
    setError(null);
    try {
      if (isFirebaseConfigured) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        setUser(userCredential.user);
        const p = await dbService.getProfile(userCredential.user.uid);
        setProfile(p);
      } else {
        // Simulated Authentication
        await new Promise((r) => setTimeout(r, 600));
        
        // Mock ID generation
        const mockId = email === "admin@finflow.com" ? "admin-demo-id" : `user-${btoa(email).substring(0, 10)}`;
        const mockUser = {
          id: mockId,
          uid: mockId,
          email: email,
          displayName: email === "admin@finflow.com" ? "FinFlow Administrator" : "John Doe",
          photoURL: email === "admin@finflow.com" 
            ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop" 
            : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
        };
        
        setUser(mockUser);
        
        // Ensure profile is generated
        const p = await dbService.getProfile(mockId);
        setProfile(p);
        
        const sessionStr = JSON.stringify(mockUser);
        if (rememberMe) {
          localStorage.setItem("finflow_session", sessionStr);
        } else {
          sessionStorage.setItem("finflow_session", sessionStr);
        }
      }
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      if (isFirebaseConfigured) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await fbUpdateProfile(userCredential.user, { displayName: name });
        setUser(userCredential.user);
        
        const newProfile = await dbService.updateProfile(userCredential.user.uid, {
          name,
          email,
          createdAt: new Date().toISOString(),
          role: email === "admin@finflow.com" ? "admin" : "user",
          points: 100,
          streak: 1,
          badges: ["🏆 First Budget Created"]
        });
        setProfile(newProfile);
      } else {
        await new Promise((r) => setTimeout(r, 800));
        
        const mockId = email === "admin@finflow.com" ? "admin-demo-id" : `user-${btoa(email).substring(0, 10)}`;
        const mockUser = {
          id: mockId,
          uid: mockId,
          email,
          displayName: name,
          photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
        };
        
        setUser(mockUser);
        
        const newProfile = await dbService.updateProfile(mockId, {
          name,
          email,
          photo: mockUser.photoURL,
          createdAt: new Date().toISOString(),
          role: email === "admin@finflow.com" ? "admin" : "user",
          points: 100,
          streak: 1,
          badges: ["🏆 First Budget Created"]
        });
        setProfile(newProfile);
        
        sessionStorage.setItem("finflow_session", JSON.stringify(mockUser));
      }
    } catch (err: any) {
      setError(err.message || "Registration failed");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        await fbSignOut(auth);
      } else {
        await new Promise((r) => setTimeout(r, 300));
        localStorage.removeItem("finflow_session");
        sessionStorage.removeItem("finflow_session");
      }
      setUser(null);
      setProfile(null);
    } catch (err: any) {
      setError(err.message || "Sign out failed");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    if (isFirebaseConfigured) {
      await sendPasswordResetEmail(auth, email);
    } else {
      await new Promise((r) => setTimeout(r, 500));
      // Simulate sending reset email
      console.log(`Demo Mode: Password reset link sent to ${email}`);
    }
  };

  const updateUserProfile = async (name: string, photoUrl?: string) => {
    if (!user) return;
    const uid = user.uid || user.id;
    try {
      if (isFirebaseConfigured) {
        await fbUpdateProfile(auth.currentUser, {
          displayName: name,
          photoURL: photoUrl || user.photoURL
        });
        setUser({ ...auth.currentUser });
      } else {
        const updatedUser = { ...user, displayName: name, photoURL: photoUrl || user.photoURL };
        setUser(updatedUser);
        const sessionStr = JSON.stringify(updatedUser);
        if (localStorage.getItem("finflow_session")) {
          localStorage.setItem("finflow_session", sessionStr);
        } else {
          sessionStorage.setItem("finflow_session", sessionStr);
        }
      }
      const updatedProfile = await dbService.updateProfile(uid, {
        name,
        photo: photoUrl || user.photoURL
      });
      setProfile(updatedProfile);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
      throw err;
    }
  };

  const changePassword = async (password: string) => {
    if (isFirebaseConfigured) {
      if (auth.currentUser) {
        await fbUpdatePassword(auth.currentUser, password);
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
      console.log("Demo Mode: Password updated locally");
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      error,
      isAdmin,
      login,
      signup,
      logout,
      resetPassword,
      updateUserProfile,
      changePassword,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
