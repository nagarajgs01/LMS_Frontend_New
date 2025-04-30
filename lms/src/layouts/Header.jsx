// components/Header.jsx
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.scss';
const Header = () => {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const toggleProfile = () => {
    setIsProfileOpen((prev) => !prev);
  };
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

  const profileMenuItems = [
    { icon: "/icons/profile-menu/profile.png", label: "Profile", path: "/profile" },
    { icon: "/icons/profile-menu/feedback.png", label: "Feedback", path: "/profile" },
    { icon: "/icons/profile-menu/star.png", label: "Upgrade to Pro", path: "/profile" },
    { icon: "/icons/profile-menu/setting.png", label: "Preferences", path: "/profile" },
    { icon: "/icons/profile-menu/account.png", label: "Account", path: "/profile" },
    { icon: "/icons/profile-menu/logout.png", label: "Sign out", path: "/profile" },
  ];
  return (
    <div className="lms-home-header">
      <div className="lms-home-search">
        <img className="cursor-pointer" src="/icons/search.png" alt="search" />
        <input type="text" placeholder="What do you want to learn?" className="learning-input" />
      </div>
      <div className="spacer" />
      <div className="profile">
        <img className="sms-notification-icon" src="/icons/sms-notification.png" alt="sms-notification" />
        <img className="notification-icon" src="/icons/notification.png" alt="notification" />
        <img className="profile-avatar" src="/icons/avatar-base.png" alt="profile" />
        <div className="profile-info">
          <p>Mia Wastson</p>
          <p className="profile-email">mia@mercure.studio</p>
        </div>
        <div className="profile-arrow-container" ref={menuRef}>
          <img className="profile-arrow" src="/icons/below_arrow.png" alt="down-arrow" onClick={toggleProfile} />
          {isProfileOpen && (
            <div className="profile-menu">
              {profileMenuItems.map((item, index) => (
                <div className="dropdown-item" key={index} onClick={() => {navigate(item.path); setIsProfileOpen(false);}}>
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
