import React, {useState} from "react";
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import "./LMSHome.scss"
import AnnouncementManager from "../../sections/Notification/index.jsx";
import {useCourseList} from "@/pages/LmsHomePage/hooks/useCourseList";
import {useWidgetLayout} from "@/pages/LmsHomePage/hooks/useWidgetLayout";
import {Dashboard} from "@/pages/LmsHomePage/components/Dashboard";

const LMSHome: React.FC = () => {
  // API configuration
  const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  
  // Data fetching
  const {courses} = useCourseList(COURSE_API_DOMAIN);
  
  // State management
  const [selectedChatSection, setSelectedChatSection] = useState('ai');
  
  // Feature flags
  const showSkillGraph = true;
  
  // Widget layout logic
  const {
    containerRef,
    width,
    mounted,
    widgetConfigs,
    layout,
    columns,
  } = useWidgetLayout({
    courses,
    showSkillGraph,
  });
  
  return (
    <div className="lms-home-container">
      <Dashboard
        layout={layout}
        width={width}
        columns={columns}
        mounted={mounted}
        widgetConfigs={widgetConfigs}
        containerRef={containerRef}
      />
      
      <AnnouncementManager
        selectedChatSection={selectedChatSection}
        setSelectedChatSection={setSelectedChatSection}
      />
    </div>
  );
};

export default LMSHome;