// AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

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
    const previousUserId = previousUser ? JSON.parse(previousUser).id : null;
    const newEmail = userData.email;
    const newUserId = userData.id;

    // If it's a different user, clear Rocket.Chat credentials and avatar cache
    if (previousEmail && previousEmail !== newEmail) {
      console.log(`🔄 Account switch detected: ${previousEmail} → ${newEmail}. Clearing Rocket.Chat credentials.`);

      // Clear previous user's avatar cache
      if (previousUserId) {
        sessionStorage.removeItem(`avatar_${previousUserId}`);
      }

      // 🆕 清除 RocketChat Cookies
      clearRocketChatCookies();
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
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };
  
  const logout = () => {
    // Properly logout from Rocket.Chat and clear all credentials

    // Clear avatar cache for current user before clearing user data
    const currentUser = localStorage.getItem('user');
    if (currentUser) {
      const userData = JSON.parse(currentUser);
      sessionStorage.removeItem(`avatar_${userData.id}`);
    }

    // 通知 RocketChat iframe 退出
    const rocketChatIframe = document.querySelector('iframe[title="RocketChat"]');
    if (rocketChatIframe) {
      console.log('📤 Sending logout message to RocketChat iframe');
      rocketChatIframe.contentWindow.postMessage({
        event: 'call-api',
        method: 'logout'
      }, 'https://dev.chat.xlearnedu.com');
    }

    // Clear all localStorage data on intentional logout
    localStorage.clear();
    setUser(null);
    
    console.log('🚪 Complete logout - all credentials cleared');
    
    // 延迟跳转，给 iframe 时间退出
    setTimeout(() => {
      window.location.href = '/login';
    }, 500);
  };

  // 🆕 清除 RocketChat Cookies 的辅助函数
  const clearRocketChatCookies = () => {
    const cookies = document.cookie.split(";");
    
    cookies.forEach(cookie => {
      const cookieName = cookie.split("=")[0].trim();
      
      // 清除所有 rc_ 开头的 cookie
      if (cookieName.startsWith('rc_') || 
          cookieName === 'rc_token' || 
          cookieName === 'rc_uid' ||
          cookieName === 'rc_room_type') {
        
        // 删除 cookie（多个域名和路径）
        const domains = [
          '',
          '.xlearnedu.com',
          '.dev.chat.xlearnedu.com',
          'dev.chat.xlearnedu.com'
        ];
        
        const paths = ['/', '/home', '/api'];
        
        domains.forEach(domain => {
          paths.forEach(path => {
            document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=${path}${domain ? `;domain=${domain}` : ''}`;
          });
        });
        
        console.log(`🗑️ Cleared RocketChat cookie: ${cookieName}`);
      }
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);