import React, { useState, useRef, useEffect } from "react";
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChatComponent from "../sections/dashboard/ChatComponent";
import AssignmentComponent from "../sections/assignments/AssignmentComponent";
import DashboardCourse from "../sections/course/dashboard-course";
import LearningScheduleComponent from "../sections/learning_schedule/LearningScheduleComponent";
import PostComponent from "../sections/posts/PostComponent";
// import AnnouncementComponent from "../sections/announcement/AnnouncementComponent";
import SkillGraphComponent from "../sections/skill_graph/SkillGraphComponent";
import WidgetWrapper from "../sections/dashboard/widget-wrapper";
import "./LMSHome.scss"
import AddNewContent from "../sections/dashboard/new-content";
const LMSHome = () => {
  const cols = 12;
  const rowHeight = 30;
  const marginX = 10;
  const marginY = 20;
  const [gridLayoutWidth, setGridLayoutWidth] = useState(0);
  const [activeWidget, setActiveWidget] = useState("");
  const [isEditingWidget, setIsEditingWidget] = useState(false);
  const gridLayoutRef = useRef(null);
  const chatRef = useRef(null);
  const assignmentsRef = useRef(null);
  const course1Ref = useRef(null);
  const learningScheduleRef = useRef(null);
  const postsRef = useRef(null);
  const skillGraphRef = useRef(null);
  useEffect(() => {
    const refs = [
      chatRef,
      assignmentsRef,
      course1Ref,
      learningScheduleRef,
      postsRef,
      skillGraphRef,
    ];
    const handleClickOutside = (e) => {
      if (
        isEditingWidget &&
        refs.every(ref => !ref.current?.contains(e.target))
      ) {
        setIsEditingWidget(false);
      }
    };
  
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEditingWidget]);
  const courseList1 = [
    {
      instructor: "Sylvia Reyes",
      title: "[CS01]Computer Science",
      subtitle: "8 UNTS · 95 SKILLS",
      avatar: "/icons/course/instructor.png",
    },
    {
      instructor: "Sylvia Reyes",
      title: "[CS02]Data Structures",
      subtitle: "6 UNTS · 78 SKILLS",
      avatar: "/icons/course/instructor.png",
    },
  ];
  const posts = [
  {
    title: "Test post",
    time: "12:14 PM",
    body: "In this course, we'll be teaching the concepts of the JavaScript language and the cool functions you can usewith it in the concepts of",
    instructor: {
      name: "Sylvia Reyes",
      role: "Instructor",
      image: "/icons/course/instructor.png",
    },
    category: "Question",
    link: "#",
    stats: {
      likes: 12,
      comments: 12,
      shares: 12,
    },
  },
  {
    title: "Test post",
    time: "12:14 PM",
    body: "In this course, we'll be teaching the concepts of the JavaScript language and the cool functions you can usewith it in the concepts of",
    instructor: {
      name: "Sylvia Reyes",
      role: "Instructor",
      image: "/icons/course/instructor.png",
    },
    category: "Question",
    link: "#",
    stats: {
      likes: 12,
      comments: 12,
      shares: 12,
    },
  },
  // add more posts as needed
  ];
  const [showModal, setShowModal] = useState(false);
  const widgetConfigs = [
    { key: "chat", ref: chatRef, component: <ChatComponent /> },
    { key: "assignments", ref: assignmentsRef, component: <AssignmentComponent /> },
    { key: "course1", ref: course1Ref, component: <DashboardCourse courses={courseList1} /> },
    { key: "learning-schedule", ref: learningScheduleRef, component: <LearningScheduleComponent /> },
    { key: "posts", ref: postsRef, component: <PostComponent posts={posts} /> },
    { key: "skill-graph", ref: skillGraphRef, component: <SkillGraphComponent /> },
  ];
  
  const calculateGridSize = ({
    desiredMinWidthPx,
    desiredMinHeightPx,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX = 0,
  }) => {
    if (!gridLayoutWidth) {
      return { minW: 1, minH: 1 };
    }
    const totalMarginX = marginX * (cols - 1);
    const columnWidth = (gridLayoutWidth - totalMarginX) / cols;
  
    const minW = Math.ceil(desiredMinWidthPx / columnWidth);
    const minH = Math.ceil(desiredMinHeightPx / rowHeight);
  
    return { minW, minH };
  };
  const chatConstraints = calculateGridSize({
    desiredMinWidthPx: 200,
    desiredMinHeightPx: 240,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });
  
  const assignmentConstraints = calculateGridSize({
    desiredMinWidthPx: 500,
    desiredMinHeightPx: 200,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const courseConstraints = calculateGridSize({
    desiredMinWidthPx: 210,
    desiredMinHeightPx: 100,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const learningScheduleConstraints = calculateGridSize({
    desiredMinWidthPx: 300,
    desiredMinHeightPx: 350,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const postConstraints = calculateGridSize({
    desiredMinWidthPx: 300,
    desiredMinHeightPx: 200,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const announcementConstraints = calculateGridSize({
    desiredMinWidthPx: 500,
    desiredMinHeightPx: 150,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const skillGraphConstraints = calculateGridSize({
    desiredMinWidthPx: 300,
    desiredMinHeightPx: 150,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const layout = [
    { i: 'chat', x: 0, y: 0, w: 4, h: 22, ...chatConstraints},
    { i: 'assignments', x: 4, y: 6.5, w: 5, h: 8, ...assignmentConstraints},
    { i: 'course1', x: 4, y: 0, w: 5, h: 6.5, ...courseConstraints},
    // { i: 'course2', x: 6.5, y: 0, w: 2.5, h: 7, ...courseConstraints},
    { i: 'learning-schedule', x: 9, y: 0, w: 3, h: 14.5, ...learningScheduleConstraints},
    { i: 'posts', x: 4, y: 11, w: 5, h: 7.5, ...postConstraints},
    // { i: 'announcements', x: 0, y: 26, w: 8.5, h: 5, ...announcementConstraints},
    { i: 'skill-graph', x: 9, y: 5, w: 3, h: 7.5, ...skillGraphConstraints},
    // Add more items here
  ];
  useEffect(() => {
    const handleResize = () => {
      setGridLayoutWidth(gridLayoutRef.current.offsetWidth);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);


  return (
    <div className="lms-home-container">
      <div className="lms-home-tabs">
        <div className="tabs-container">
          {/* Notification */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(203,213,224,1)] w-fit">
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <img src="/icons/notification-status.png" alt="homework" className="w-4 h-4" />
              Homework / 2h ago
            </span>
            <span className="text-sm font-medium text-gray-800">
              Final assignment just released
            </span>
          </div>
        </div>

        <div className="flex gap-4">
          {/* Upload Button */}
          <button className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border border-[rgba(203,213,224,1)] text-gray-800 shadow-sm hover:bg-gray-50">
            <img src="/icons/upload.png" alt="upload" className="w-4 h-4" />
            Upload
          </button>
          {/* Add New Content Button */}
          <button className="mr-5 bg-[rgba(86,111,232,1)] cursor-pointer text-white font-medium px-4 text-sm font-medium rounded-lg flex items-center space-x-2 justify-center hover:bg-[rgba(86,111,232,0.9)] transition-all duration-300"
                    onClick={() => setShowModal(true)}
          >
            <span className="font-light text-[1.6rem]">+</span>
            <span className="text-[1rem] mt-[0.1rem]">New Content</span>
          </button>  
        </div>
        {showModal && <AddNewContent setShowModal={setShowModal} />}
      </div>
      <div className="grid-layout-container" ref={gridLayoutRef}>
        <div className={isEditingWidget ? "grid-edit-mode" : "grid-view-mode"}>
          <GridLayout layout={layout} cols={cols} rowHeight={rowHeight} width={gridLayoutWidth} isDraggable={isEditingWidget} isResizable={isEditingWidget} margin={[marginX, marginY]} draggableCancel=".no-drag">
          {widgetConfigs.map(({ key, ref, component }) => (
            <div key={key}>
              <div className={key} ref={ref}>
                <WidgetWrapper
                  isEditing={isEditingWidget}
                  setIsEditing={setIsEditingWidget}
                  children={component}
                />
              </div>
            </div>
          ))}
          </GridLayout>
        </div>
      </div>
    </div>
  );
};
export default LMSHome;
