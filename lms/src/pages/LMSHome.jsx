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
import "./LMSHome.scss"
const LMSHome = () => {
  const cols = 12;
  const rowHeight = 30;
  const marginX = 10;
  const marginY = 20;
  const [gridLayoutWidth, setGridLayoutWidth] = useState(0);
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
    desiredMinWidthPx: 500,
    desiredMinHeightPx: 350,
    gridLayoutWidth,
    cols,
    rowHeight,
    marginX,
  });

  const postConstraints = calculateGridSize({
    desiredMinWidthPx: 500,
    desiredMinHeightPx: 250,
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
    desiredMinWidthPx: 500,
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
  const [activeTab, setActiveTab] = useState("Dashboard 1");
  const [activeWidget, setActiveWidget] = useState("");
  const [isEditingWidget, setIsEditingWidget] = useState(false);
  const gridLayoutRef = useRef(null);
  // const courseList1 = [
  //   {     
  //     instructor: "Sylvia Reyes",
  //     title: "[CS01] Computer Science",
  //     units: "8",
  //     skills: "95",
  //     rating: "4.6",
  //     reviews: "1.5k",
  //     duration: "20",
  //     Favorite: false
  //   }
  // ]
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
  const courseList2 = [
    {
      instructor: "Sylvia Reyes",
      title: "[CS01] Computer Science",
      units: "8",
      skills: "95",
      progress: 40,
      timeLeft: "2 hours",
      Favorite: false
    }
  ]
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
          <div
            className={`tab ${activeTab === "Dashboard 1" ? "active" : ""}`}
            onClick={() => setActiveTab("Dashboard 1")}
          >
            Dashboard 1
          </div>
          <div
            className={`tab ${activeTab === "Dashboard 2" ? "active" : ""}`}
            onClick={() => setActiveTab("Dashboard 2")}
          >
            Dashboard 2
          </div>
        </div>
        <div className="widget-container">
            <div className="widget-slider">
              <div className={`widget-slide ${activeWidget === "Add Widget" ? "active" : ""}`} onClick={() => {setActiveWidget("Add Widget"); setIsEditingWidget(true);}}>Add Widget</div>
              <div className={`widget-slide ${activeWidget === "Publish" ? "active" : ""}`} onClick={() => {setActiveWidget("Publish"); setIsEditingWidget(true);}}>Publish</div>
            </div>
          {isEditingWidget ? (
            <img className="edit-widget" src="/icons/save_widget.png" alt="edit-widget" onClick={() => {setIsEditingWidget(false); setActiveWidget("");}}/>
          ) : (
            <img className="edit-widget" src="/icons/edit_widget.png" alt="edit-widget" onClick={() => {setIsEditingWidget(true); setActiveWidget("Add Widget");}}/>
          )}
        </div>
      </div>
      <div className="grid-layout-container" ref={gridLayoutRef}>
        <div className={isEditingWidget ? "grid-edit-mode" : "grid-view-mode"}>
          <GridLayout layout={layout} cols={cols} rowHeight={rowHeight} width={gridLayoutWidth} isDraggable={isEditingWidget} isResizable={isEditingWidget} margin={[marginX, marginY]} draggableCancel=".no-drag">
          <div key="chat" className="chat">
            <ChatComponent />
          </div>
          <div key="assignments" className="assignments">
            <AssignmentComponent />
          </div>
          <div key="course1" className="course">
            <DashboardCourse courses={courseList1} />
          </div>
          {/* <div key="course2" className="course">
            <CourseComponent2 {...courseList2[0]} />
          </div> */}
          <div key="learning-schedule" className="learning-schedule">
            <LearningScheduleComponent />
          </div>
          <div key="posts" className="posts">
            <PostComponent posts={posts} />
          </div>
          {/* <div key="announcements" className="announcements">
            <AnnouncementComponent />
          </div> */}
          <div key="skill-graph" className="skill-graph">
            <SkillGraphComponent />
          </div>
          </GridLayout>
        </div>
      </div>
    </div>
  );
};
export default LMSHome;
