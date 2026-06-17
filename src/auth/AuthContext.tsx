import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { ApiError, apiFetch } from "../lib/apiClient";
import { clearToken, getToken, setToken } from "./tokenStore";

interface VerifyResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => getToken() !== null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (token: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiFetch<VerifyResponse>("/auth/verify", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      setToken(data.access_token);
      setIsAuthenticated(true);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Incorrect access token."
          : "Could not verify token. Please try again.",
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearToken();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isLoading, error, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
