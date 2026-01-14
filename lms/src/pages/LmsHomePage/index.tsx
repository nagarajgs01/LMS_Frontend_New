import React, {useState} from "react";
import styles from "./styles.module.scss"
import AnnouncementManager from "../../sections/Notification/index.jsx";
import {useCourseList} from "@/pages/LmsHomePage/hooks/useCourseList";
import {useWidgetLayout} from "@/pages/LmsHomePage/hooks/useWidgetLayout";
import {Dashboard} from "@/pages/LmsHomePage/components/Dashboard";

const LMSHome: React.FC = () => {
  const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  
  const {courses} = useCourseList(COURSE_API_DOMAIN);
  
  const [selectedChatSection, setSelectedChatSection] = useState('ai');
  
  const showSkillGraph = true;
  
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
    <div className={styles['lms-home-container']}>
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