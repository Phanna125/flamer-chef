import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken, removeToken } from '../lib/api';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [membershipError, setMembershipError] = useState(null);

  const refreshMembership = useCallback(async (nextUser = null) => {
    const targetUser = nextUser || user;

    if (!targetUser?.id) {
      setMembershipError(null);
      setMembershipLoading(false);
      return null;
    }

    // Role is already part of the user object from /api/auth/me
    // No separate membership check needed
    setMembershipLoading(false);
    setMembershipError(null);
    return { role: targetUser.role };
  }, [user]);

  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      const token = getToken();

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await api.get('/api/auth/me');

        if (!active) return;

        setUser(userData);
      } catch {
        // Token invalid or expired
        removeToken();
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    bootstrapSession();

    return () => {
      active = false;
    };
  }, []);

  const signInWithPassword = useCallback(async ({ email, password }) => {
    const data = await api.post('/api/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
  }, []);

  const signUpWithPassword = useCallback(async ({ email, password }) => {
    const data = await api.post('/api/auth/register', { email, password });
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const signOut = useCallback(async () => {
    removeToken();
    setUser(null);
    setMembershipError(null);
  }, []);

  const value = useMemo(() => ({
    session: user ? { user } : null,
    user,
    loading,
    membership: user?.role === 'admin' ? { role: 'admin' } : null,
    membershipLoading,
    membershipError,
    isConfigured: true,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    signInWithPassword,
    signUpWithPassword,
    signOut,
    refreshMembership,
  }), [
    user,
    loading,
    membershipLoading,
    membershipError,
    signInWithPassword,
    signUpWithPassword,
    signOut,
    refreshMembership,
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
