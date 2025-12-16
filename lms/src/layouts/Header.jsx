// components/Header.jsx
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import './Header.scss';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Initialize avatar with cached value to prevent flash of default image
  const [avatarUrl, setAvatarUrl] = useState(() => {
    const cached = sessionStorage.getItem(`avatar_${user?.id}`);
    return cached || "/icons/default_avatar.jpg";
  });

  // Initialize preferred name with cached value
  const [preferredName, setPreferredName] = useState(() => {
    const cached = sessionStorage.getItem(`preferredName_${user?.id}`);
    return cached || null;
  });

  const VITE_PROFILE_API_AVATAR_DOMAIN_NAME = import.meta.env.VITE_PROFILE_API_AVATAR_DOMAIN_NAME;

  const toggleProfile = () => {
    setIsProfileOpen((prev) => !prev);
  };
  const name = user?.name;
  const email = user?.email;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch profile data (avatar and preferred name) from backend
  const fetchProfileData = async () => {
    if (!user?.id || !user?.accessToken) return;

    try {
      // 1. Get the file path from profile API
      const res = await axios.get(`${VITE_PROFILE_API_AVATAR_DOMAIN_NAME}/profile/user/${user.id}`, {
        headers: { 'token': user.accessToken },
        params: { self_user_id: user.id }
      });

      if (res.data && res.data.data) {
        const filePath = res.data.data.avatar;

        // Set preferred name from profile data
        if (res.data.data.preferredName) {
          setPreferredName(res.data.data.preferredName);
          sessionStorage.setItem(`preferredName_${user.id}`, res.data.data.preferredName);
        }

        // Only fetch image if filePath exists and is not "null"
        if (filePath && filePath !== "null" && filePath !== "") {
          try {
            // 2. Fetch the actual image bytes
            const imageResponse = await axios.get(`${import.meta.env.VITE_API_DOMAIN_NAME}/common/readFile`, {
              headers: { 'token': user.accessToken },
              params: { filePath },
              responseType: 'arraybuffer',
            });

            // Validate image response
            if (!imageResponse.data || imageResponse.data.byteLength === 0) {
              setAvatarUrl("/icons/default_avatar.jpg");
              return;
            }

            // 3. Convert bytes to base64
            const base64 = btoa(
              new Uint8Array(imageResponse.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
            );

            // 4. Set the avatar URL as a data URL
            const dataUrl = `data:image/png;base64,${base64}`;
            setAvatarUrl(dataUrl);
            // Cache the avatar for instant display on navigation
            sessionStorage.setItem(`avatar_${user.id}`, dataUrl);
          } catch (imageError) {
            console.error("Error fetching avatar image:", imageError);
            setAvatarUrl("/icons/default_avatar.jpg");
          }
        } else {
          setAvatarUrl("/icons/default_avatar.jpg");
          sessionStorage.removeItem(`avatar_${user.id}`);
        }
      } else {
        setAvatarUrl("/icons/default_avatar.jpg");
        sessionStorage.removeItem(`avatar_${user.id}`);
      }
    } catch (err) {
      console.error("Avatar fetch error:", err);
      // Don't clear cache on error - keep showing last known avatar
    }
  };

  // Initial fetch on mount or user change
  useEffect(() => {
    fetchProfileData();
  }, [user, VITE_PROFILE_API_AVATAR_DOMAIN_NAME]);

  // Listen for profile updates from other components
  useEffect(() => {
    const handleProfileUpdated = () => {
      fetchProfileData();
    };

    window.addEventListener('profileUpdated', handleProfileUpdated);
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdated);
    };
  }, [user, VITE_PROFILE_API_AVATAR_DOMAIN_NAME]);

  const profileMenuItems = [
    { icon: "/icons/profile-menu/profile.png", label: "Profile", path: "/profile" },
    // { icon: "/icons/profile-menu/feedback.png", label: "Feedback", path: "/profile" },
    // { icon: "/icons/profile-menu/star.png", label: "Upgrade to Pro", path: "/profile" },
    // { icon: "/icons/profile-menu/setting.png", label: "Preferences", path: "/profile" },
    // { icon: "/icons/profile-menu/account.png", label: "Account", path: "/profile" },
    { icon: "/icons/profile-menu/logout.png", label: "Sign out", path: "/profile" },
  ];

  const handleItemClick = (item) => {

    if( item.label === 'Sign out' ) {
      logout();
    }
    else {
      setIsProfileOpen(false);
      navigate(item.path);
    }
  }
  return (
    <div className="lms-home-header">
      {/* <div className="lms-home-search">
        <img className="cursor-pointer" src="/icons/search.png" alt="search" />
        <input type="text" placeholder="What do you want to learn?" className="learning-input" />
      </div> */}
      <div className="spacer" />
      <div className="profile">
        {/* <img className="sms-notification-icon" src="/icons/sms-notification.png" alt="sms-notification" /> */}
        {/* <img className="notification-icon" src="/icons/notification.png" alt="notification" /> */}
        <img className="profile-avatar" src={avatarUrl} alt="profile" />
        <div className="profile-info">
          <p>{preferredName || name}</p>
          <p className="profile-email">{email}</p>
        </div>
        <div className="profile-arrow-container" ref={menuRef}>
          <img className="profile-arrow" src="/icons/below_arrow.png" alt="down-arrow" onClick={toggleProfile} />
          {isProfileOpen && (
            <div className="profile-menu">
              {profileMenuItems.map((item, index) => (
                <div className="dropdown-item" key={index} onClick={() => handleItemClick(item)}>
                  <img className="profile-menu-icon" src={item.icon} alt={item.label} />
                  <p>{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
