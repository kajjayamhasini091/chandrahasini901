import { useEffect, useState, useCallback } from 'react';
import AuthContext from './AuthContextObject';
import { login as loginRequest, signup as signupRequest, fetchCurrentUser } from '../api/auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only show a loading state if there's actually a token to validate
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  // On first load, if a token exists, validate it and restore the session
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetchCurrentUser()
      .then((restoredUser) => setUser(restoredUser))
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, user: loggedInUser } = await loginRequest(credentials);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const signup = useCallback(async (details) => {
    const { token, user: newUser } = await signupRequest(details);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
