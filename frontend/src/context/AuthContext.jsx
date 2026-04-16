import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const buildFallbackProfile = (authUser) => ({
    id: authUser?.id,
    full_name: authUser?.user_metadata?.full_name || '',
    role: authUser?.user_metadata?.role || 'user',
  });

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check initial session
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setUser(session.user);
          await getProfile(session.user.id);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    // Safety timeout: Never stay loading for more than 2 seconds
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 2000);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        if (session) {
          setUser(session.user);
          await getProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error("Auth change handling failed:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const getProfile = async (userId) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (data) {
      setProfile(data);
      return;
    }

    // Fallback when profile row is missing or blocked by RLS.
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      setProfile(buildFallbackProfile(authUser));
    } else if (error) {
      setProfile(null);
    }
  };

  const isAdmin = profile?.role === 'admin' || user?.user_metadata?.role === 'admin';

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) {
        return { error };
      }

      setUser(null);
      setProfile(null);

      // Ensure stale auth data is gone even if auth event is delayed.
      localStorage.removeItem('skyflow-auth-v2');
      localStorage.removeItem('supabase.auth.token');
      sessionStorage.removeItem('skyflow-auth-v2');
      sessionStorage.removeItem('supabase.auth.token');

      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, loading, supabase, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
