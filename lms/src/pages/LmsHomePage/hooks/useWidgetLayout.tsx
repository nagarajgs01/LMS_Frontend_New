import React, {useMemo, useRef} from 'react';
import {
  calculateLayout,
  getWidgetConstraints,
  getScreenSize,
  getColumns
} from '../utils/layoutCalculations';
import {useContainerWidth} from 'react-grid-layout';
import ChatComponent from "../../../sections/dashboard/chatbot/index.jsx";
import AssignmentComponent from "../../../sections/assignments/AssignmentComponent.jsx";
import DashboardCourse from "../../../sections/course/dashboard-course/index.jsx";
import LearningScheduleComponent from "../../../sections/learning_schedule/LearningScheduleComponent.jsx";
import PostComponent from "../../../sections/posts/PostComponent.jsx";
import SkillGraphComponent from "../../../sections/skill_graph/SkillGraphComponent.jsx";
import {GridConstraints, ScreenSizeInfo, WidgetConfig} from "@/pages/LmsHomePage/types";

interface UseWidgetLayoutOptions {
  courses: any[];
  showSkillGraph?: boolean;
}

interface UseWidgetLayoutResult {
  containerRef: React.RefObject<HTMLDivElement>;
  width: number;
  mounted: boolean;
  widgetConfigs: WidgetConfig[];
  layout: any[];
  columns: number;
  screenSize: ScreenSizeInfo;
  constraints: Record<string, GridConstraints>;
}

export const useWidgetLayout = ({
                                  courses,
                                  showSkillGraph = true
                                }: UseWidgetLayoutOptions): UseWidgetLayoutResult => {
  // Widget refs
  const chatRef = useRef<HTMLDivElement>(null);
  const assignmentsRef = useRef<HTMLDivElement>(null);
  const courseRef = useRef<HTMLDivElement>(null);
  const learningScheduleRef = useRef<HTMLDivElement>(null);
  const postsRef = useRef<HTMLDivElement>(null);
  const skillGraphRef = useRef<HTMLDivElement>(null);
  
  // Widget components
  const widgetComponents = useMemo(() => ({
    chat: <ChatComponent/>,
    assignments: <AssignmentComponent/>,
    course: <DashboardCourse courses={courses}/>,
    'learning-schedule': <LearningScheduleComponent/>,
    posts: <PostComponent posts={[]}/>,
    'skill-graph': <SkillGraphComponent/>,
  }), [courses]);
  
  // Widget refs mapping
  const widgetRefs = useMemo(() => ({
    chat: chatRef,
    assignments: assignmentsRef,
    course: courseRef,
    'learning-schedule': learningScheduleRef,
    posts: postsRef,
    'skill-graph': skillGraphRef,
  }), []);
  
  // Widget configurations
  const widgetConfigs = useMemo<WidgetConfig[]>(() => {
    const baseWidgets = [
      {key: 'chat', component: widgetComponents.chat},
      {key: 'assignments', component: widgetComponents.assignments},
      {key: 'course', component: widgetComponents.course},
      {key: 'learning-schedule', component: widgetComponents['learning-schedule']},
      {key: 'posts', component: widgetComponents.posts},
    ];
    
    if (showSkillGraph) {
      baseWidgets.push({
        key: 'skill-graph',
        component: widgetComponents['skill-graph']
      });
    }
    
    return baseWidgets.map(widget => ({
      ...widget,
      ref: widgetRefs[widget.key as keyof typeof widgetRefs],
    }));
  }, [widgetComponents, showSkillGraph, widgetRefs]);
  
  // Container width tracking
  const {width, containerRef, mounted} = useContainerWidth();
  
  // Screen size and constraints
  const screenSize = useMemo(() => getScreenSize(width), [width]);
  const constraints = useMemo(() => getWidgetConstraints(), [width]);
  const columns = useMemo(() => getColumns(width), [width]);
  
  // Layout calculation
  const layout = useMemo(() => {
    if (!containerRef.current || !mounted) return [];
    
    return calculateLayout({
      screenSize,
      showSkillGraph,
      constraints,
      containerWidth: containerRef.current.offsetWidth,
    });
  }, [containerRef, mounted, screenSize, showSkillGraph, constraints]);
  
  return {
    containerRef,
    width,
    mounted,
    widgetConfigs,
    layout,
    columns,
    screenSize,
    constraints,
  };
};