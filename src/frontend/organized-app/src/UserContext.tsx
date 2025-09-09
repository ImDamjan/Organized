import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type UserRole = "posetilac" | "organizator";

interface UserContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (v: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }: { children: ReactNode }) => {
  // ostavljam tvoj postojeći default za ulogu:
  const [role, setRole] = useState<UserRole>("posetilac");
  // novo: centralno stanje login-a
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  return (
    <UserContext.Provider value={{ role, setRole, isLoggedIn, setIsLoggedIn }}>
      {children}
    </UserContext.Provider>
  );
};
