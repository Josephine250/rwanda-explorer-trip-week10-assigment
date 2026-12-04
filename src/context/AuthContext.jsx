import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useDispatch } from "react-redux";
import { sessionEnded } from "../app/sessionActions";

const AuthContext = createContext(null);

/**
 * Provides fake session authentication (name + email) without persisting across
 * refreshes. Logging out dispatches `session/ended` so Redux itinerary and
 * booking slices reset cleanly via extraReducers.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const dispatch = useDispatch();

  const login = useCallback(({ name, email }) => {
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim();
    if (!cleanName || !cleanEmail) {
      throw new Error("Both name and email are required to sign in.");
    }
    setUser({
      name: cleanName,
      email: cleanEmail,
      loggedInAt: new Date().toISOString(),
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    dispatch(sessionEnded());
  }, [dispatch]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Reads authentication state and actions from AuthContext.
 * Throws if used outside AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
