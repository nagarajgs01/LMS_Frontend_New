import React, {useState, useEffect} from 'react';
import {Link} from 'react-router-dom';
import styles from './Sidebar.module.scss';
import {useNavigate, useLocation} from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  useNavigate();
  const itemList = [
    {
      name: 'Dashboard',
      label: t('sidebar.dashboard'),
      icon: 'icon-home',
      path: '/',
      unfilledSrc: '/icons/home_unfill.png',
      filledSrc: '/icons/home_fill.png'
    },
    {
      name: 'My Course',
      label: t('sidebar.myCourse'),
      icon: 'icon-course',
      path: '/course',
      unfilledSrc: '/icons/course_unfill.png',
      filledSrc: '/icons/course_fill.png'
    },
    {
      name: 'Chat',
      label: t('sidebar.chat'),
      icon: 'icon-chat',
      path: '/chat',
      unfilledSrc: '/icons/chat_unfill.svg',
      filledSrc: '/icons/post_fill.png'
    },
    {
      name: 'AI Chatbot',
      label: t('sidebar.aiChatbot'),
      path: '/aibot',
      unfilledSrc: '/icons/ai_course.png',
      filledSrc: '/icons/ai_course.png',
      iconClass: 'icon-ai-bot'
    },
  ];
  const [selectedItem, setSelectedItem] = useState(itemList[0]);
  const location = useLocation();
  
  useEffect(() => {
    const currentSection = location.pathname.split('/')[1]; // "course"
    const matchedItem = itemList.find(item => item.path.split('/')[1] === currentSection);
    if (matchedItem) {
      setSelectedItem(matchedItem);
    }
  }, [location.pathname, t]);
  
  const handleItemClick = (item) => {
    setSelectedItem(item);
  };
  
  return (
    <div className={styles.sidebar}>
      <Link
        to="/"
        className={`${styles.logo}`}
        onClick={() => {
          setSelectedItem(itemList[0]);
        }}
      >
        <img className="p-1 align-middle" src="/icons/coursistant_icon_ver2.png" alt="Logo"/>
      </Link>
      <nav>
        <ul>
          {
            itemList.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                onClick={() => handleItemClick(item)}
              >
                <div className={`${styles.itemContent} ${selectedItem.name === item.name ? styles.active : ''}`}>
                  <img
                    src={selectedItem.name === item.name ? item.filledSrc : item.unfilledSrc}
                    alt={item.name}
                    className={`${styles.responsiveImage} ${item.iconClass || ''}`}
                  />
                  <span>{item.label}</span>
                </div>
              </Link>
            ))
          }
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;