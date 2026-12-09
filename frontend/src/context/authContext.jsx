import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import { getCurrentUser } from "../services/authServices";

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const [authLoading, setAuthLoading] = useState(
    Boolean(localStorage.getItem("token"))
  );

  // RESTORE AUTHENTICATION AFTER REFRESH

  useEffect(() => {

    async function checkUser() {

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {

        const data = await getCurrentUser();

        setUser(data.user);

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

      } catch (error) {

        setUser(null);
        setToken(null);

        localStorage.removeItem("user");
        localStorage.removeItem("token");

      } finally {

        setAuthLoading(false);

      }
    }

    checkUser();

  }, [token]);

  // LOGIN

  function login(userData, userToken) {

    setUser(userData);
    setToken(userToken);

    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    localStorage.setItem("token", userToken);
  }

  // LOGOUT

  function logout() {

    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        authLoading,
        isAuthenticated: Boolean(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}