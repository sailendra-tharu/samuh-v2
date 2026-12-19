import { createContext } from "react";

export type AuthUser = Record<string, unknown>;

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (userData: AuthUser, token: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
