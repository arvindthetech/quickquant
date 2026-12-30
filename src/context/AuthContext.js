import React, { createContext, useContext } from "react";

const AuthContext = createContext({
  user: null,
  authLoading: false,
});

export const AuthProvider = ({ value, children }) => (
  <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
);

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
