import React, {useState, useRef, useMemo} from "react";
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChatComponent from "../../sections/dashboard/chatbot/index.jsx";
import AssignmentComponent from "../../sections/assignments/AssignmentComponent.jsx";
import DashboardCourse from "../../sections/course/dashboard-course/index.jsx";
import LearningScheduleComponent from "../../sections/learning_schedule/LearningScheduleComponent.jsx";
import PostComponent from "../../sections/posts/PostComponent.jsx";
import SkillGraphComponent from "../../sections/skill_graph/SkillGraphComponent.jsx";
import WidgetWrapper from "./components/WidgetWrapper";
import "./LMSHome.scss"
import AnnouncementManager from "../../sections/Notification/index.jsx";
import ReactGridLayout, {useContainerWidth, verticalCompactor} from 'react-grid-layout';
import {useCourseList} from "@/pages/LmsHomePage/hooks/useCourseList";
import {ScreenSize, WidgetConfig} from "@/pages/LmsHomePage/types";
import {getWidgetConstraints} from "@/pages/LmsHomePage/utils/gridCalculations";
import {calculateLayout} from "@/pages/LmsHomePage/utils/layoutCalculations";
import {SCREEN_BREAKPOINTS} from "@/pages/LmsHomePage/constants";

const LMSHome: React.FC = () => {
  const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  const {courses} = useCourseList(COURSE_API_DOMAIN);
  
  // Widget refs
  const chatRef = useRef<HTMLDivElement>(null);
  const assignmentsRef = useRef<HTMLDivElement>(null);
  const course1Ref = useRef<HTMLDivElement>(null);
  const learningScheduleRef = useRef<HTMLDivElement>(null);
  const postsRef = useRef<HTMLDivElement>(null);
  const skillGraphRef = useRef<HTMLDivElement>(null);
  
  const [selectedChatSection, setSelectedChatSection] = useState('ai');
  
  // Widget configuration
  const showSkillGraph = true;
  const widgetConfigs: WidgetConfig[] = useMemo(() => [
    {key: 'chat', ref: chatRef, component: <ChatComponent/>},
    {key: 'assignments', ref: assignmentsRef, component: <AssignmentComponent/>},
    {key: 'course', ref: course1Ref, component: <DashboardCourse courses={courses}/>},
    {key: 'learning-schedule', ref: learningScheduleRef, component: <LearningScheduleComponent/>},
    {key: 'posts', ref: postsRef, component: <PostComponent posts={[]}/>},
    ...(showSkillGraph
      ? [{key: 'skill-graph', ref: skillGraphRef, component: <SkillGraphComponent/>}]
      : [])
  ], [courses, showSkillGraph]);
  
  const {width, containerRef, mounted} = useContainerWidth();
  
  // Grid layout calculations
  const constraints = useMemo(() =>
      getWidgetConstraints(width),
    [width]
  );
  
  const screenSize = useMemo<ScreenSize>(() => {
    return {
      isLarge: width >= SCREEN_BREAKPOINTS.LARGE,
      isMedium: width >= SCREEN_BREAKPOINTS.MEDIUM && width < SCREEN_BREAKPOINTS.LARGE,
      isSmall: width < SCREEN_BREAKPOINTS.MEDIUM,
    }
  }, [width]);
  
  const columns = useMemo<number>(() => {
    if (width >= SCREEN_BREAKPOINTS.LARGE) return 12;
    if (width >= SCREEN_BREAKPOINTS.MEDIUM && width < SCREEN_BREAKPOINTS.LARGE) return 8;
    return 4;
  }, [width])
  
  const layout = useMemo(() =>
      containerRef.current ? calculateLayout({
        containerWidth: containerRef.current.offsetWidth,
        screenSize,
        showSkillGraph,
        constraints,
      }) : [],
    [containerRef, screenSize, showSkillGraph, constraints]
  );
  
  return (
    <div className="lms-home-container">
      <div className="grid-layout-container" ref={containerRef}>
        {
          mounted && <ReactGridLayout
            layout={layout}
            width={width}
            gridConfig={{cols: columns, rowHeight: 30}}
            compactor={verticalCompactor}
            dragConfig={{enabled: false}}
            resizeConfig={{enabled: false}}
            style={{
              width: '100%',
              height: '100%',
              minHeight: '100%',
            }}
          >
            {
              widgetConfigs.map(({key, ref, component}) => (
                <div key={key} className={key} ref={ref}>
                  <WidgetWrapper>
                    {component}
                  </WidgetWrapper>
                </div>
              ))
            }
          </ReactGridLayout>
        }
      </div>
      
      <AnnouncementManager
        selectedChatSection={selectedChatSection}
        setSelectedChatSection={setSelectedChatSection}
      />
    </div>
  );
};

export default LMSHome;