/* eslint-disable react-refresh/only-export-components */
//~ the context and its provider live together on purpose, it keeps the imports simple.
//~ only cost is that editing this file does a full reload instead of a hot one.
import { createContext, useCallback, useEffect, useState } from "react";
import { api } from "../axios/axiosInstance";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get("/user/currentUser");
      setUser(res.data.user);
      return res.data.user;
    } catch {
      //~ a 401 here is normal, it just means nobody is logged in yet
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/user/logout");
    } finally {
      //! clear the user even if the request failed, the cookie is likely dead anyway
      setUser(null);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, setUser, fetchUser, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
