import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from "@/contexts/AuthContext";
import { useLoadingState } from './useLoadingState';
import { hydrateCourseFromBundle } from '../utils/courseHydrationUtils';
import { validateCourseName, extractCourseCode, isPlaceholderVisible } from '../utils/courseValidationUtils';
import {
  handleCourseAdd,
  handleInstructorAdd,
  handleCourseContentUpload,
  handleContentAdd,
  handleCourseDetailsContentUpload,
  handleCourseEdit,
  handleCourseInfoContentDelete,
  handleCourseContentDelete,
  handleAssignmentDelete,
  handleCourseContentUpdate
} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {
  handleAssignmentsPerWeekAdd
} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";
import {
  handleScheduleEventsAdd,
  handleScheduleEventDelete
} from "@/sections/course/add-content/schedule/schedule_CRUD_utils.jsx";

interface Assignment {
  id: string;
  title: string;
  criteria: string;
  type: string;
  dueTime: string | null;
  courseContentId: string | null;
  contents: any[];
  status: string;
  unitIndex?: number;
}

interface CourseUnit {
  id?: string;
  name: string;
  title: string;
  description: string;
  contents: any[];
  assignments: Assignment[];
  status: string;
  orderIndex?: number;
}

interface CourseInfo {
  courseCode: string;
  teacherId: string;
  instructorName: string;
  school: string;
  semester: string;
  teacherName: string;
  teacherPhone: string;
  teacherEmail: string;
  name: string;
  title: string;
  contents: any[];
  units?: number;
}

interface ScheduleEvent {
  id: number;
  dayIdx: number;
  slotIdx: number;
  duration: number;
  startIdx: number;
  endIdx: number;
  dateStart: string;
  dateEnd: string;
  building: string;
  classRoom: string;
}

export const useCourseEdit = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courseId } = useParams();
  const { t } = useTranslation("course");
  
  const isEdit = !!courseId;
  
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isCourseContent, setIsCourseContent] = useState(true);
  const [criteriaFilter, setCriteriaFilter] = useState("ALL");
  
  const { isLoading, withLoading } = useLoadingState(false);
  
  const [initialCourseInfoContents, setInitialCourseInfoContents] = useState<any[]>([]);
  const [initialScheduleInfoEvents, setInitialScheduleInfoEvents] = useState<any[]>([]);
  
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>([]);
  const [assignmentFiles, setAssignmentFiles] = useState<any[]>([]);
  
  const [courseInfo, setCourseInfo] = useState<CourseInfo>({
    courseCode: "ctest01",
    teacherId: user?.id || "",
    instructorName: user?.name || "",
    school: "Test Uni",
    semester: "Spring 2025",
    teacherName: user?.name || "",
    teacherPhone: user?.phone || "",
    teacherEmail: user?.email || "",
    name: "",
    title: "",
    contents: []
  });
  
  const [courseDetails, setCourseDetails] = useState<CourseUnit[]>([
    {
      name: "WEEK 1",
      description: "",
      title: "",
      contents: [],
      assignments: [],
      status: "N"
    }
  ]);
  
  const handleAddEvent = useCallback(({
                                        dayIdx,
                                        startIdx,
                                        endIdx,
                                        dateStart,
                                        dateEnd,
                                        building,
                                        classRoom
                                      }: any) => {
    const newEvt: ScheduleEvent = {
      id: Date.now(),
      dayIdx,
      slotIdx: startIdx,
      duration: endIdx - startIdx,
      dateStart,
      dateEnd,
      building,
      classRoom,
    };
    
    setScheduleEvents(prev => [...prev, newEvt]);
  }, []);
  
  const handleEditEvent = useCallback((e: any) => {
    const editedEvt = {
      ...e,
      slotIdx: e.startIdx,
      duration: e.endIdx - e.startIdx,
    };
    setScheduleEvents(prev => prev.map(evt => evt.id === e.id ? editedEvt : evt));
  }, []);
  
  const handleDeleteEvent = useCallback((e: any) => {
    setScheduleEvents(prev => prev.filter(evt => evt.id !== e.id));
  }, []);
  
  const initializeCourseData = useCallback(async () => {
    if (!courseId || !user) return;
    
    const hydratedData = await hydrateCourseFromBundle({
      courseId,
      user,
      t
    });
    
    if (!hydratedData) return;
    
    const {
      courseInfo: hydratedCourseInfo,
      initialCourseInfoContents: hydratedInitialContents,
      weeksWithAssignments,
      assignmentFiles: hydratedAssignmentFiles,
      uiScheduleEvents,
      initialScheduleInfoEvents: hydratedScheduleEvents
    } = hydratedData;
    
    setCourseInfo(hydratedCourseInfo);
    setInitialCourseInfoContents(hydratedInitialContents);
    setCourseDetails(weeksWithAssignments);
    setAssignmentFiles(hydratedAssignmentFiles);
    setScheduleEvents(uiScheduleEvents);
    setInitialScheduleInfoEvents(hydratedScheduleEvents);
  }, [courseId, user, t]);
  
  useEffect(() => {
    initializeCourseData();
  }, [initializeCourseData]);
  
  const assignments = useMemo(() => {
    if (courseDetails.length > 0) {
      return courseDetails.flatMap((unit, index) =>
        (unit.assignments || []).map((assignment) => ({
          ...assignment,
          unitIndex: index,
        }))
      );
    }
    return [];
  }, [courseDetails]);
  
  const { content, block } = useMemo(() => {
    let content = "";
    let block = null;
    
    if (!isCourseContent) {
      if (courseDetails[activeIndex!]?.contents?.length > 0 &&
        courseDetails[activeIndex!].contents[0].content !== "<div><br></div>") {
        content = courseDetails[activeIndex!].contents[0].content;
        block = courseDetails[activeIndex!].contents[0];
      }
    } else {
      if (courseInfo.contents.length > 0 &&
        courseInfo.contents[0].content !== "<div><br></div>") {
        content = courseInfo.contents[0].content;
        block = courseInfo.contents[0];
      }
    }
    
    return { content, block };
  }, [isCourseContent, courseDetails, activeIndex, courseInfo]);
  
  const updateCourseDetail = useCallback((index: number, field: string, value: any) => {
    setCourseDetails(prev => {
      const newDetails = [...prev];
      newDetails[index] = { ...newDetails[index], [field]: value };
      return newDetails;
    });
  }, []);
  
  const updateCourseInfo = useCallback((field: string, value: any) => {
    setCourseInfo(prev => ({ ...prev, [field]: value }));
  }, []);
  
  const handlePublish = async () => {
    await withLoading(async () => {
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = { ...courseInfo, courseCode };
      
      const response = await handleCourseAdd(courseInfoWithCode, user!.accessToken);
      const newCourseId = response.data.data.courseId;
      
      await handleInstructorAdd(newCourseId, user!.id, user!.accessToken);
      await handleCourseContentUpload(newCourseId, courseInfo.contents, user!.id, user!.accessToken);
      
      for (let i = 0; i < courseDetails.length; i++) {
        const { name, title, description, contents } = courseDetails[i];
        
        const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user!.accessToken);
        const courseContentId = contentRes.data.data.courseContentId;
        await handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user!.id, user!.accessToken);
        await handleAssignmentsPerWeekAdd(newCourseId, courseContentId, courseDetails[i].assignments ?? [], user!.id, user!.accessToken);
      }
      
      await handleScheduleEventsAdd(newCourseId, scheduleEvents, user!.id, user!.accessToken);
      navigate(`/course/${newCourseId}`);
    });
  };
  
  const handleEdit = async () => {
    await withLoading(async () => {
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = { ...courseInfo, courseCode };
      
      const response = await handleCourseEdit(courseId!, courseInfoWithCode, user!.accessToken);
      
      const hasCourseInfoChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
      if (hasCourseInfoChanged) {
        await handleCourseInfoContentDelete(initialCourseInfoContents, user!.accessToken);
        await handleCourseContentUpload(courseId!, courseInfo.contents, user!.id, user!.accessToken);
      }
      
      const deletedWeeks = courseDetails.filter(week => week.status === "D");
      if (deletedWeeks.length > 0) {
        await handleCourseContentDelete(deletedWeeks, user!.accessToken);
        const deletedAssignments = deletedWeeks.flatMap(w => w.assignments || []);
        await handleAssignmentDelete(deletedAssignments, user!.accessToken);
      }
      
      const deletedAssignmentsInKeptWeeks = courseDetails
        .filter(week => week.status !== "D")
        .flatMap(week => (week.assignments || []).filter(a => a.status === "D"));
      
      if (deletedAssignmentsInKeptWeeks.length > 0) {
        await handleAssignmentDelete(deletedAssignmentsInKeptWeeks, user!.accessToken);
      }
      
      await handleScheduleEventDelete(initialScheduleInfoEvents, user!.accessToken);
      
      for (let i = 0; i < courseDetails.length; i++) {
        const week = courseDetails[i];
        if (!week?.status || week.status === "D") continue;
        
        const metaPayload = {
          name: week.name,
          title: week.title,
          description: week.description,
          orderIndex: i,
        };
        
        if (week.status === "L" || week.status === "E") {
          if (week.id) {
            await handleCourseContentUpdate(week.id, metaPayload, user!.accessToken);
          }
          
          if (week.status === "E") {
            await handleCourseDetailsContentUpload(courseId!, week.id!, week.contents, user!.id, user!.accessToken);
          }
          
          const activeAssignments = (week.assignments || []).filter(a => a.status !== "D");
          await handleAssignmentsPerWeekAdd(courseId!, week.id!, activeAssignments, user!.id, user!.accessToken);
        } else if (week.status === "N") {
          const { name, title, description, contents } = week;
          
          const contentRes = await handleContentAdd(courseId!, description, name, title, i, user!.accessToken);
          const courseContentId = contentRes.data.data.courseContentId;
          await handleCourseDetailsContentUpload(courseId!, courseContentId, contents, user!.id, user!.accessToken);
          
          const activeAssignments = (week.assignments || []).filter(a => a.status !== "D");
          await handleAssignmentsPerWeekAdd(courseId!, courseContentId, activeAssignments, user!.id, user!.accessToken);
        }
      }
      
      await handleScheduleEventsAdd(courseId!, scheduleEvents, user!.id, user!.accessToken);
      navigate(`/course/${courseId}`);
    });
  };
  
  const handleSaveModal = (updatedDetails: any) => {
    if (!isCourseContent) {
      setCourseDetails(prev => {
        const newDetails = [...prev];
        newDetails[activeIndex!] = updatedDetails;
        return newDetails;
      });
    } else {
      setCourseInfo(updatedDetails);
    }
  };
  
  const handleDeleteUnit = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    
    setCourseDetails(prev => {
      const marked = prev.map((w, i) => i === index ? { ...w, status: "D" } : w);
      const active = marked.filter(w => w.status !== "D");
      
      active.forEach((w, i) => {
        w.name = `WEEK ${i + 1}`;
        w.orderIndex = i;
      });
      
      updateCourseInfo("units", active.length);
      return [...active, ...marked.filter(w => w.status === "D")];
    });
  };
  
  const handleClickCourseTitle = () => {
    setActiveIndex(null);
    setIsCourseContent(true);
  };
  
  return {
    isEdit,
    activeIndex,
    isCourseContent,
    isLoading,
    courseInfo,
    courseDetails,
    scheduleEvents,
    assignmentFiles,
    criteriaFilter,
    content,
    block,
    assignments,
    placeholderCourseName: t("addContent.placeholderCourseName"),
    
    setActiveIndex,
    setIsCourseContent,
    setCourseInfo,
    setCourseDetails,
    setScheduleEvents,
    setAssignmentFiles,
    setCriteriaFilter,
    
    handleAddEvent,
    handleEditEvent,
    handleDeleteEvent,
    handlePublish,
    handleEdit,
    handleSaveModal,
    handleDeleteUnit,
    updateCourseDetail,
    updateCourseInfo,
    handleClickCourseTitle,
    
    validateCourseName: (courseName: string) => validateCourseName(courseName, t),
    isPlaceholderVisible,
  };
};