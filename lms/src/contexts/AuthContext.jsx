// AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import rocketChatAPI from '../services/rocketChatApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    // Get previous user to check if it's the same account
    const previousUser = localStorage.getItem('user');
    const previousEmail = previousUser ? JSON.parse(previousUser).email : null;
    const newEmail = userData.email;
    
    // If it's a different user, clear Rocket.Chat credentials
    if (previousEmail && previousEmail !== newEmail) {
      console.log(`🔄 Account switch detected: ${previousEmail} → ${newEmail}. Clearing Rocket.Chat credentials.`);
      rocketChatAPI.clearCredentials();
    }
    
    // Clear only specific localStorage items, preserve Rocket.Chat credentials for same user
    const itemsToPreserve = [];
    if (previousEmail === newEmail) {
      // Same user - preserve Rocket.Chat credentials
      const rcCredentials = localStorage.getItem('rc_credentials');
      if (rcCredentials) {
        itemsToPreserve.push(['rc_credentials', rcCredentials]);
        console.log('🔒 Preserving Rocket.Chat credentials for same user');
      }
    }
    
    // Clear localStorage but preserve items for same user
    localStorage.clear();
    
    // Restore preserved items
    itemsToPreserve.forEach(([key, value]) => {
      localStorage.setItem(key, value);
    });
    
    // Set new user data
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    console.log(`✅ Login completed for ${newEmail}`);
  };
  
  const logout = () => {
    // Properly logout from Rocket.Chat and clear all credentials
    rocketChatAPI.logout().catch(err => console.warn('Rocket.Chat logout failed:', err));
    
    // Clear all localStorage data on intentional logout
    localStorage.clear();
    setUser(null);
    
    console.log('🚪 Complete logout - all credentials cleared');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);