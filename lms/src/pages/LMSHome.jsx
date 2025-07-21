import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChatComponent from "../sections/dashboard/chatbot";
import AssignmentComponent from "../sections/assignments/AssignmentComponent";
import DashboardCourse from "../sections/course/dashboard-course";
import LearningScheduleComponent from "../sections/learning_schedule/LearningScheduleComponent";
import PostComponent from "../sections/posts/PostComponent";
// import AnnouncementComponent from "../sections/announcement/AnnouncementComponent";
import SkillGraphComponent from "../sections/skill_graph/SkillGraphComponent";
import WidgetWrapper from "../sections/dashboard/widget-wrapper";
import "./LMSHome.scss"
import AddNewContent from "../sections/dashboard/new-content";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
//import UploadAssignmentsModal from "./uploadassignment/UploadAssignmentsModal";

const LMSHome = () => {
  // const [isModalAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);

  const cols = 12;
  const rowHeight = 30;
  const marginX = 10;
  const marginY = 20;
  const [gridLayoutWidth, setGridLayoutWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [activeWidget, setActiveWidget] = useState("");
  const [isEditingWidget, setIsEditingWidget] = useState(false);
  const gridLayoutRef = useRef(null);
  const [screenSize, setScreenSize] = useState({
    isLarge: false,  // ≥ 1600px
    isMedium: false, // 1280px - 1599px
    isSmall: false   // < 1280px
  });
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setScreenSize({
        isLarge: width >= 1920,
        isMedium: width >= 1600 && width < 1920,
        isSmall: width < 1600
      });
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const showSkillGraph = screenSize.isSmall; // Show skill graph on medium and small screens
  const chatRef = useRef(null);
  const assignmentsRef = useRef(null);
  const course1Ref = useRef(null);
  const learningScheduleRef = useRef(null);
  const postsRef = useRef(null);
  const skillGraphRef = useRef(null);
  const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  const { user } = useAuth();
  const navigate = useNavigate();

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
  
  // Course List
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
  const [courseList, setCourseList] = useState([]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${COURSE_API_DOMAIN}/course/selectByUserId/${user.id}`, {
          headers: {
            'token': user.accessToken
          }
        });
        console.log(response.data.data);
        if(response.data.data) {
          const transformedCourses = response.data.data.map(course => ({
            id: course.id,
            instructor: course.instructorName,
            title: course.name,
            subtitle: courseList1[0].subtitle,
            avatar: courseList1[0].avatar
          }));
          setCourseList(transformedCourses.slice(0, 2));
        }
      } catch (error) {
        console.error("Error fetching course data:", error);
      }
    };
    fetchData();
  }, []);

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
    { key: "course1", ref: course1Ref, component: <DashboardCourse courses={courseList} /> },
    { key: "learning-schedule", ref: learningScheduleRef, component: <LearningScheduleComponent /> },
    { key: "posts", ref: postsRef, component: <PostComponent posts={posts} /> },
    ...(showSkillGraph ? [{ key: "skill-graph", ref: skillGraphRef, component: <SkillGraphComponent /> }] : [])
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
    desiredMinWidthPx: 150,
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

  const getChatHeight = () => {
    if (screenSize.isLarge) return 21;   // Reduced height to fit viewport
    if (screenSize.isMedium) return 21;
    return 21;                           // Reduced height for medium/small screens
  };

  const getCourseWidth = () => {
    if (!screenSize.isSmall) return 8;    // 6 units on large screens
    return 4.5;                           // 4 units on small screens (default)
  };

  const getLearningScheduleHeight = () => {
    if (screenSize.isSmall) return 13.5;   // Reduced height to fit viewport
    if (screenSize.isMedium) return 14.5;
    return 14.5;                           // Reduced height for medium/small screens
  };

  const getPostsHeight = () => {
    if (screenSize.isLarge) return 6;   // Reduced height to fit viewport
    if (screenSize.isMedium) return 6;
    return 7.5;                           // Reduced height for medium/small screens
  };

  const getSkillGraphPosition = () => {
    if (screenSize.isMedium) return { x: 11, y: 0 };  // Right side on medium screens
    return { x: 9, y: 14.5 };                        // Below learning schedule on small screens
  };

  const courseWidth = getCourseWidth();
  const learningScheduleHeight = getLearningScheduleHeight();
  const skillGraphPos = getSkillGraphPosition();

  // const layout = [
  //   { i: 'chat', x: 0, y: 0, w: 4, h: 22, ...chatConstraints},
  //   { i: 'assignments', x: 4, y: 6.5, w: 5, h: 8, ...assignmentConstraints},
  //   { i: 'course1', x: 4, y: 0, w: 5, h: 6.5, ...courseConstraints},
  //   // { i: 'course2', x: 6.5, y: 0, w: 2.5, h: 7, ...courseConstraints},
  //   { i: 'learning-schedule', x: 9, y: 0, w: 3, h: showSkillGraph ? 14.5 : 22, ...adjustedLearningScheduleConstraints},
  //   { i: 'posts', x: 4, y: 11, w: 5, h: 7.5, ...postConstraints},
  //   ...(showSkillGraph ? [{ i: 'skill-graph', x: 9, y: 14.5, w: 3, h: 7.5, ...skillGraphConstraints}] : [])
  //   // Add more items here
  // ];
  // Calculate the layout with useMemo to optimize performance
  const layout = React.useMemo(() => {
    // Calculate the exact number of rows needed to fill the container
    const calculateTotalRows = () => {
      if (!containerHeight) return 21; // Default fallback
      const calculated = containerHeight / rowHeight;
      // Round to nearest 0.5 to maintain clean grid alignment
      return Math.round(calculated * 2) / 2;
    };

    const totalRows = calculateTotalRows();
    // Calculate the actual height in pixels that totalRows represents
    const actualHeight = totalRows * rowHeight;
    
    // Calculate widget heights in rows and pixels
    const chatHeight = totalRows;
    const assignmentsHeight = screenSize.isSmall ? 7 : 8.5;
    const courseHeight = 6.5;
    const learningScheduleHeight = getLearningScheduleHeight();
    const postsHeight = getPostsHeight();
    const skillGraphHeight = 7.5;
    
    // Log all widget heights for debugging
    console.group('Widget Heights');
    console.log('Container height:', containerHeight, 'px');
    console.log('Row height:', rowHeight, 'px');
    console.log('Total rows:', totalRows, `(${actualHeight}px)`);
    console.log('---');
    console.log('Chat:', chatHeight, 'rows', `(${chatHeight * rowHeight}px)`);
    console.log('Assignments:', assignmentsHeight, 'rows', `(${assignmentsHeight * rowHeight}px)`);
    console.log('Course:', courseHeight, 'rows', `(${courseHeight * rowHeight}px)`);
    console.log('Learning Schedule:', learningScheduleHeight, 'rows', `(${learningScheduleHeight * rowHeight}px)`);
    console.log('Posts:', postsHeight, 'rows', `(${postsHeight * rowHeight}px)`);
    if (showSkillGraph) {
      console.log('Skill Graph:', skillGraphHeight, 'rows', `(${skillGraphHeight * rowHeight}px)`);
    }
    console.groupEnd();

    return [
      { 
        i: 'chat', 
        x: 0, 
        y: 0, 
        w: 4, 
        h: (totalRows / 12) * 7,
        ...chatConstraints,
        // Lock the height to match container exactly
        static: true
      },
      { 
        i: 'assignments', 
        x: 4, 
        y: 6, 
        w: screenSize.isSmall ? 4.5 : 5, 
        h: (totalRows / 12) * 2.5, 
        ...assignmentConstraints
      },
      { 
        i: 'course1', 
        x: 4, 
        y: 0, 
        w: getCourseWidth(), 
        h: (totalRows / 12) * 2, 
        ...courseConstraints
      },
      { 
        i: 'learning-schedule', 
        x: 9, 
        y: 0, 
        w: screenSize.isSmall ? 3.5 : 3, 
        h: (totalRows / 12) * 5, 
        ...learningScheduleConstraints
      },
      { 
        i: 'posts', 
        x: 4, 
        y: 11, 
        w: screenSize.isSmall ? 4.5 : 5, 
        h: (totalRows / 12) * 2.5, 
        ...postConstraints
      },
      ...(showSkillGraph ? [{ 
        i: 'skill-graph', 
        x: skillGraphPos.x, 
        y: skillGraphPos.y, 
        w: 3.5, 
        h: (totalRows / 12) * 2, 
        ...skillGraphConstraints
      }] : [])
    ];
  }, [containerHeight, rowHeight, screenSize, showSkillGraph, skillGraphPos, chatConstraints, assignmentConstraints, courseConstraints, learningScheduleConstraints, postConstraints, skillGraphConstraints]);

  // Update grid layout dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (gridLayoutRef.current) {
        setGridLayoutWidth(gridLayoutRef.current.offsetWidth);
        setContainerHeight(gridLayoutRef.current.offsetHeight);
      }
    };

    // Initial update
    updateDimensions();

    // Create ResizeObserver for more accurate container size tracking
    const resizeObserver = new ResizeObserver(updateDimensions);
    if (gridLayoutRef.current) {
      resizeObserver.observe(gridLayoutRef.current);
    }

    // Also listen to window resize as a fallback
    window.addEventListener('resize', updateDimensions);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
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
          <button
            className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border border-[rgba(203,213,224,1)] text-gray-800 shadow-sm hover:bg-gray-50"
            onClick={() => navigate('/create/content')}
          >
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
          <GridLayout 
            layout={layout} 
            cols={cols} 
            rowHeight={rowHeight} 
            width={gridLayoutWidth}
            height={containerHeight}
            isDraggable={isEditingWidget} 
            isResizable={isEditingWidget} 
            margin={[marginX, marginY]} 
            draggableCancel=".no-drag"
            style={{
              height: '100%',
              minHeight: '100%'
            }}
          >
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
      {/*
      <UploadAssignmentsModal 
        isOpen={isModalAssignmentModalOpen} 
        onClose={() => setIsAssignmentModalOpen(false)} 
      />*/}
    </div>
  );
};
export default LMSHome;
