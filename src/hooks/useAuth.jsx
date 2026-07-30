import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to fetch user profile
  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        // Trigger might be slow to insert profile immediately on signup, handle fallback
        if (error.code === 'PGRST116') {
          console.warn('Profile not found in database yet. Using fallback.');
          return { id: userId, name: 'Resident User', role: 'resident' };
        }
        throw error;
      }
      return data;
    } catch (err) {
      console.error('Error fetching profile:', err.message);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && mounted) {
          setUser(session.user);
          const userProfile = await fetchProfile(session.user.id);
          if (mounted) setProfile(userProfile);
        }
      } catch (err) {
        console.error('Error getting initial session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setUser(session.user);
        const userProfile = await fetchProfile(session.user.id);
        setProfile(userProfile);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const formatAuthError = (error) => {
    const message = error?.message || '';
    const normalized = message.toLowerCase();

    if (normalized.includes('rate limit') || normalized.includes('too many') || normalized.includes('email rate')) {
      return 'Too many signup attempts for this email. Please wait a few minutes and try again.';
    }

    if (
      normalized.includes('already registered') ||
      normalized.includes('already exists') ||
      normalized.includes('user already')
    ) {
      return 'An account with this email already exists. Please sign in instead.';
    }

    if (normalized.includes('invalid email')) {
      return 'Please enter a valid email address.';
    }

    if (normalized.includes('password')) {
      return 'Please choose a stronger password.';
    }

    return message || 'Signup failed. Please try again.';
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(formatAuthError(error));
    return data;
  };

  const signup = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });
    if (error) throw new Error(formatAuthError(error));
    
    // We attempt to insert a profile manually in case the DB trigger fails due to permissions or latency
    try {
      if (data?.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({ id: data.user.id, name, role: 'resident' });
        if (profileError) {
          console.warn('Manual profile upsert failed, relying on trigger:', profileError.message);
        }
      }
    } catch (e) {
      console.warn('Failed to upsert profile:', e);
    }
    
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    profile,
    loading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
