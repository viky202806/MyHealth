
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "../firebaseConfig";

export type UserRole = "admin" | "professional" | "patient";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  specialty?: string;
  createdAt?: unknown;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  profileError: string | null;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const validRoles: UserRole[] = [
  "admin",
  "professional",
  "patient",
];

function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    validRoles.includes(value as UserRole)
  );
}

function parseUserProfile(
  data: Record<string, unknown>,
  uid: string
): UserProfile | null {
  if (
    data.uid !== uid ||
    typeof data.name !== "string" ||
    data.name.trim().length < 1 ||
    typeof data.email !== "string" ||
    !isUserRole(data.role)
  ) {
    return null;
  }

  return {
    uid,
    name: data.name,
    email: data.email,
    role: data.role,
    specialty:
      typeof data.specialty === "string"
        ? data.specialty
        : undefined,
    createdAt: data.createdAt,
  };
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const requestId = useRef(0);

  const refreshProfile = async (): Promise<UserProfile | null> => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setProfile(null);
      setProfileError(null);
      setLoading(false);
      return null;
    }

    const currentRequest = ++requestId.current;

    setLoading(true);
    setProfileError(null);

    try {
      const userDocument = await getDoc(
        doc(db, "users", currentUser.uid)
      );

      let nextProfile: UserProfile | null = null;

      if (userDocument.exists()) {
        nextProfile = parseUserProfile(
          userDocument.data(),
          currentUser.uid
        );
      }

      if (currentRequest === requestId.current) {
        setProfile(nextProfile);

        if (!nextProfile) {
          setProfileError(
            "No se encontró un perfil válido para esta cuenta."
          );
        }
      }

      return nextProfile;
    } catch (error) {
      console.error("Error al consultar el perfil:", error);

      if (currentRequest === requestId.current) {
        setProfile(null);
        setProfileError(
          "No se pudo consultar tu perfil. Comprueba tu conexión y los permisos de Firestore."
        );
      }

      throw error;
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        const currentRequest = ++requestId.current;

        setUser(currentUser);
        setProfile(null);
        setProfileError(null);
        setLoading(true);

        if (!currentUser) {
          setLoading(false);
          return;
        }

        try {
          const userDocument = await getDoc(
            doc(db, "users", currentUser.uid)
          );

          let nextProfile: UserProfile | null = null;

          if (userDocument.exists()) {
            nextProfile = parseUserProfile(
              userDocument.data(),
              currentUser.uid
            );
          }

          if (currentRequest === requestId.current) {
            setProfile(nextProfile);

            if (!nextProfile) {
              setProfileError(
                "No se encontró un perfil válido para esta cuenta."
              );
            }
          }
        } catch (error) {
          console.error(
            "Error al consultar el perfil:",
            error
          );

          if (currentRequest === requestId.current) {
            setProfile(null);
            setProfileError(
              "No se pudo consultar tu perfil. Comprueba los permisos de Firestore."
            );
          }
        } finally {
          if (currentRequest === requestId.current) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      requestId.current++;
      unsubscribe();
    };
  }, []);

  const logout = async () => {
    await signOut(auth);

    requestId.current++;
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        profileError,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider"
    );
  }

  return context;
}