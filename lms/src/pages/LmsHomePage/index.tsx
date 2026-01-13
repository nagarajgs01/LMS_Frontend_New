import React, {useState, useRef, useMemo} from "react";
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChatComponent from "../../sections/dashboard/chatbot/index.jsx";
import AssignmentComponent from "../../sections/assignments/AssignmentComponent.jsx";
import DashboardCourse from "../../sections/course/dashboard-course/index.jsx";
import LearningScheduleComponent from "../../sections/learning_schedule/LearningScheduleComponent.jsx";
import PostComponent from "../../sections/posts/PostComponent.jsx";
import SkillGraphComponent from "../../sections/skill_graph/SkillGraphComponent.jsx";
import WidgetWrapper from "../../sections/dashboard/widget-wrapper/index.jsx";
import "./LMSHome.scss"
import AnnouncementManager from "../../sections/Notification/index.jsx";
import GridLayout from 'react-grid-layout';
import {useScreenSize} from "@/pages/LmsHomePage/hooks/useScreenSize";
import {useGridLayout} from "@/pages/LmsHomePage/hooks/useGridLayout";
import {useCourseList} from "@/pages/LmsHomePage/hooks/useCourseList";
import {useWidgetEditMode} from "@/pages/LmsHomePage/hooks/useWidgetEditMode";
import {WidgetConfig} from "@/pages/LmsHomePage/types";
import {getWidgetConstraints} from "@/pages/LmsHomePage/utils/gridCalculations";
import {calculateLayout} from "@/pages/LmsHomePage/utils/layoutCalculations";
import {GRID_CONFIG} from "@/pages/LmsHomePage/constants";

const LMSHome: React.FC = () => {
  // Hooks for state management
  const screenSize = useScreenSize();
  const {gridWidth, containerHeight, gridRef} = useGridLayout();
  const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  const {courses} = useCourseList(COURSE_API_DOMAIN);
  
  // Widget refs
  const chatRef = useRef<HTMLDivElement>(null);
  const assignmentsRef = useRef<HTMLDivElement>(null);
  const course1Ref = useRef<HTMLDivElement>(null);
  const learningScheduleRef = useRef<HTMLDivElement>(null);
  const postsRef = useRef<HTMLDivElement>(null);
  const skillGraphRef = useRef<HTMLDivElement>(null);
  
  const widgetRefs = [chatRef, assignmentsRef, course1Ref, learningScheduleRef, postsRef, skillGraphRef];
  const [isEditingWidget, setIsEditingWidget] = useWidgetEditMode(widgetRefs);
  const [selectedChatSection, setSelectedChatSection] = useState('ai');
  
  // Widget configuration
  const showSkillGraph = screenSize.isSmall;
  const widgetConfigs: WidgetConfig[] = useMemo(() => [
    {key: 'chat', ref: chatRef, component: <ChatComponent/>},
    {key: 'assignments', ref: assignmentsRef, component: <AssignmentComponent/>},
    {key: 'course1', ref: course1Ref, component: <DashboardCourse courses={courses}/>},
    {key: 'learning-schedule', ref: learningScheduleRef, component: <LearningScheduleComponent/>},
    {key: 'posts', ref: postsRef, component: <PostComponent posts={[]}/>},
    ...(showSkillGraph
      ? [{key: 'skill-graph', ref: skillGraphRef, component: <SkillGraphComponent/>}]
      : [])
  ], [courses, showSkillGraph]);
  
  // Grid layout calculations
  const constraints = useMemo(() =>
      getWidgetConstraints(gridWidth),
    [gridWidth]
  );
  
  const layout = useMemo(() =>
      calculateLayout({
        containerHeight,
        screenSize,
        showSkillGraph,
        constraints,
      }),
    [containerHeight, screenSize, showSkillGraph, constraints]
  );
  
  return (
    <div className="lms-home-container">
      <div className="lms-home-tabs">
        {/* Tab content if any */}
      </div>
      
      <div className="grid-layout-container" ref={gridRef}>
        <div className={isEditingWidget ? 'grid-edit-mode' : 'grid-view-mode'}>
          <GridLayout
            layout={layout}
            cols={GRID_CONFIG.COLS}
            rowHeight={GRID_CONFIG.ROW_HEIGHT}
            width={gridWidth}
            height={containerHeight}
            isDraggable={isEditingWidget}
            isResizable={isEditingWidget}
            margin={[GRID_CONFIG.MARGIN_X, GRID_CONFIG.MARGIN_Y]}
            draggableCancel=".no-drag"
            style={{
              height: '100%',
              minHeight: '100%',
            }}
          >
            {widgetConfigs.map(({key, ref, component}) => (
              <div key={key}>
                <div className={key} ref={ref}>
                  <WidgetWrapper
                    isEditing={isEditingWidget}
                    setIsEditing={setIsEditingWidget}
                  >
                    {component}
                  </WidgetWrapper>
                </div>
              </div>
            ))}
          </GridLayout>
        </div>
      </div>
      
      <AnnouncementManager
        selectedChatSection={selectedChatSection}
        setSelectedChatSection={setSelectedChatSection}
      />
    </div>
  );
};

export default LMSHome;