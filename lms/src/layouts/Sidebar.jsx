import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Sidebar.scss'; // Import the CSS file for styling
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Use stable 'id' for logic, translated 'label' for display
  const itemList = [
    { id: 'dashboard', label: t('sidebar.dashboard'), icon: 'icon-home', path: '/', unfilledSrc: '/icons/home_unfill.png', filledSrc: '/icons/home_fill.png' },
    { id: 'myCourse', label: t('sidebar.myCourse'), icon: 'icon-course', path: '/course', unfilledSrc: '/icons/course_unfill.png', filledSrc: '/icons/course_fill.png' },
    { id: 'chat', label: t('sidebar.chat'), icon: 'icon-chat', path: '/chat', unfilledSrc: '/icons/chat_unfill.svg', filledSrc: '/icons/post_fill.png' },
    { id: 'aiChatbot', label: t('sidebar.aiChatbot'), path: '/aibot', unfilledSrc: '/icons/ai_course.png', filledSrc: '/icons/ai_course.png', iconClass: 'icon-aibot' },
    // { id: 'posts', label: t('sidebar.posts'), icon: 'icon-posts', path: '/post', unfilledSrc: '/icons/post_unfill.png', filledSrc: '/icons/post_fill.png' },
    // { id: 'roster', label: t('sidebar.roster'), icon: 'icon-roster', path: '/roster', unfilledSrc: '/icons/roster_unfill.png', filledSrc: '/icons/roster_fill.png' },
    // { id: 'grading', label: t('sidebar.grading'), icon: 'icon-grading', path: '/grading', unfilledSrc: '/icons/grading_unfill.svg', filledSrc: '/icons/grading_fill.png' },
    // { id: 'help', label: t('sidebar.help'), icon: 'icon-help', path: '/', unfilledSrc: '/icons/help_unfill.png', filledSrc: '/icons/help_fill.png' },
    // { id: 'tools', label: t('sidebar.tools'), icon: 'icon-tools', path: '/', unfilledSrc: '/icons/tool_unfill.png', filledSrc: '/icons/tool_fill.png' },
    // { id: 'resources', label: t('sidebar.resources'), icon: 'icon-resources', path: '/', unfilledSrc: '/icons/resource_unfill.png', filledSrc: '/icons/resource_fill.png' },
  ];
  const [selectedItem, setSelectedItem] = useState(itemList[0]);
  const location = useLocation();

  useEffect(() => {
    const currentSection = location.pathname.split('/')[1]; // "course"
    const matchedItem = itemList.find(item => item.path.split('/')[1] === currentSection);
    if (matchedItem) {
      setSelectedItem(matchedItem);
    }
  }, [location.pathname, t]); // Re-run when language changes
  
  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  return (
    <div className="sidebar">
      <Link
        to="/"
        className="logo flex flex-col items-center justify-center"
        onClick={() => {
          setSelectedItem(itemList[0]);
        }}
      >
        <img className="p-1 align-middle" src="/icons/coursistant_icon_ver2.png" alt="Logo" />
        {/* <span className="text-sm text-center mt-2">X - LEARN</span> */}
      </Link>
      <nav>
        <ul>
          {itemList.map((item, index) => (

            <Link
              key={index}
              to={item.path}
              onClick={() => handleItemClick(item)}
            >
              <div className={`item-content ${selectedItem.id === item.id ? 'active' : ''}`}>
              <img
                src={selectedItem.id === item.id ? item.filledSrc : item.unfilledSrc}
                alt={item.label}
                className={`responsive-image ${item.iconClass || ''}`}
              />
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;