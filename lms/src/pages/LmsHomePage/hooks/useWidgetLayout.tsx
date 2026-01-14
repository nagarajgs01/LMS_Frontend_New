import React, {useMemo, useRef} from 'react';
import {
  calculateLayout,
  getScreenSize,
  getColumns
} from '../utils/layoutCalculations';
import {useContainerWidth} from 'react-grid-layout';
import ChatComponent from "@/pages/LmsHomePage/components/ChatComponent.js";
import AssignmentComponent from "../../../sections/assignments/AssignmentComponent.jsx";
import DashboardCourse from "../../../sections/course/dashboard-course/index.jsx";
import LearningScheduleComponent from "../../../sections/learning_schedule/LearningScheduleComponent.jsx";
import PostComponent from "../../../sections/posts/PostComponent.jsx";
import SkillGraphComponent from "../../../sections/skill_graph/SkillGraphComponent.jsx";
import {ScreenSizeInfo, WidgetConfig} from "@/pages/LmsHomePage/types";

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
}

export const useWidgetLayout = ({
                                  courses,
                                  showSkillGraph = true
                                }: UseWidgetLayoutOptions): UseWidgetLayoutResult => {
  const chatRef = useRef<HTMLDivElement>(null);
  const assignmentsRef = useRef<HTMLDivElement>(null);
  const courseRef = useRef<HTMLDivElement>(null);
  const learningScheduleRef = useRef<HTMLDivElement>(null);
  const postsRef = useRef<HTMLDivElement>(null);
  const skillGraphRef = useRef<HTMLDivElement>(null);
  
  const widgetComponents = useMemo(() => ({
    chat: <ChatComponent/>,
    assignments: <AssignmentComponent/>,
    course: <DashboardCourse courses={courses}/>,
    'learning-schedule': <LearningScheduleComponent/>,
    posts: <PostComponent posts={[]}/>,
    'skill-graph': <SkillGraphComponent/>,
  }), [courses]);
  
  const widgetRefs = useMemo(() => ({
    chat: chatRef,
    assignments: assignmentsRef,
    course: courseRef,
    'learning-schedule': learningScheduleRef,
    posts: postsRef,
    'skill-graph': skillGraphRef,
  }), []);
  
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
  
  const {width, containerRef, mounted} = useContainerWidth();
  
  const screenSize = useMemo(() => getScreenSize(width), [width]);
  const columns = useMemo(() => getColumns(width), [width]);
  
  const layout = useMemo(() => {
    if (!containerRef.current || !mounted) return [];
    
    return calculateLayout({
      screenSize,
      showSkillGraph,
      containerWidth: containerRef.current.offsetWidth,
    });
  }, [containerRef, mounted, screenSize, showSkillGraph]);
  
  return {
    containerRef,
    width,
    mounted,
    widgetConfigs,
    layout,
    columns,
    screenSize
  };
};