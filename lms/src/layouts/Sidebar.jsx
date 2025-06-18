import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.scss'; // Import the CSS file for styling
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const itemList = [
    { name: 'Dashboard', icon: 'icon-home', path: '/', unfilledSrc: '/icons/home_unfill.png', filledSrc: '/icons/home_fill.png' },
    { name: 'My Course', icon: 'icon-course', path: '/course', unfilledSrc: '/icons/course_unfill.png', filledSrc: '/icons/course_fill.png' },
    { name: 'Chat', icon: 'icon-chat', path: '/chat', unfilledSrc: '/icons/chat_unfill.svg', filledSrc: '/icons/post_fill.png' },
    // { name: 'Posts', icon: 'icon-posts', path: '/post', unfilledSrc: '/icons/post_unfill.png', filledSrc: '/icons/post_fill.png' },
    // { name: 'Roster', icon: 'icon-roster', path: '/roster', unfilledSrc: '/icons/roster_unfill.png', filledSrc: '/icons/roster_fill.png' },
    { name: 'Grading', icon: 'icon-grading', path: '/grading', unfilledSrc: '/icons/grading_unfill.svg', filledSrc: '/icons/grading_fill.png' },
    { name: 'Help', icon: 'icon-help', path: '/', unfilledSrc: '/icons/help_unfill.png', filledSrc: '/icons/help_fill.png' },
    { name: 'Tools', icon: 'icon-tools', path: '/', unfilledSrc: '/icons/tool_unfill.png', filledSrc: '/icons/tool_fill.png' },
    { name: 'Resources', icon: 'icon-resources', path: '/', unfilledSrc: '/icons/resource_unfill.png', filledSrc: '/icons/resource_fill.png' },
  ];
  const [selectedItem, setSelectedItem] = useState(itemList[0]);
  const location = useLocation();

  useEffect(() => {
    const currentSection = location.pathname.split('/')[1]; // "course"
    const matchedItem = itemList.find(item => item.path.split('/')[1] === currentSection);
    if (matchedItem) {
      setSelectedItem(matchedItem);
    }
  }, [location.pathname]);
  
  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  return (
    <div className="sidebar">
      <Link to="/" className="logo" onClick={() => {setSelectedItem(itemList[0]);}}>
        <img src="/icons/coursistant_icon.png" alt="Logo" />
      </Link>
      <nav>
        <ul>
          {itemList.map((item, index) => (

            <Link
              key={index}
              to={item.path}
              onClick={() => handleItemClick(item)}
            >
              <div className={`item-content ${selectedItem.name === item.name ? 'active' : ''}`}>
                <img
                  src={selectedItem.name === item.name ? item.filledSrc : item.unfilledSrc}
                  alt={item.name}
                  className="responsive-image"
                />
                <span>{item.name}</span>
              </div>
            </Link>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;