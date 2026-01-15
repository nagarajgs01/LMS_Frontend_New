import {useState, useMemo, useEffect, useCallback} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {
  fetchCoursePageBundle,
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
  handleScheduleEventDelete, parseLocation
} from "@/sections/course/add-content/schedule/schedule_CRUD_utils.jsx";
import {useAuth} from "@/contexts/AuthContext";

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

const INITIAL_ASSIGNMENT_COUNT = 4;

export const useCourseEdit = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const {courseId} = useParams();
  const {t} = useTranslation("course");
  
  const isEdit = !!courseId;
  
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCourseContent, setIsCourseContent] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  const [initialCourseInfoContents, setInitialCourseInfoContents] = useState<any[]>([]);
  const [, setInitialCourseContents] = useState<any[]>([]);
  const [initialScheduleInfoEvents, setInitialScheduleInfoEvents] = useState<any[]>([]);
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>([]);
  const [, setCourseFiles] = useState<any[]>([]);
  const [assignmentFiles, setAssignmentFiles] = useState<any[]>([]);
  
  const [criteriaFilter, setCriteriaFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAllAssignments, setShowAllAssignments] = useState(false);
  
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
  
  const [assignmentsList, setAssignmentsList] = useState<Assignment[]>([]);
  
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
  
  useEffect(() => {
    setAssignmentsList(assignments);
  }, [assignments]);
  
  const memoizedValue = useMemo(() => {
    if (!isCourseContent) {
      const week = courseDetails[activeIndex!];
      const weekAssignments = week?.assignments ?? [];
      return weekAssignments.filter(a => a.status !== "D");
    }
    return (assignmentsList ?? []).filter(a => a.status !== "D");
  }, [isCourseContent, courseDetails, activeIndex, assignmentsList]);
  
  const criteriaOptions = useMemo(() => {
    const list = memoizedValue || [];
    const set = new Set<string>();
    
    list.forEach((a) => {
      if (!a) return;
      if (a.criteria) set.add(a.criteria);
      else if (a.type) set.add(a.type);
    });
    
    return Array.from(set);
  }, [memoizedValue]);
  
  const filteredAssignments = useMemo(() => {
    const list = memoizedValue || [];
    const search = searchTerm.trim().toLowerCase();
    
    return list.filter((a) => {
      if (!a) return false;
      
      const crit = a.criteria || a.type || "";
      const title = (a.title || "").toLowerCase();
      
      const matchCriteria =
        criteriaFilter === "ALL" ||
        !criteriaFilter ||
        crit === criteriaFilter;
      
      const matchSearch =
        !search || title.includes(search);
      
      return matchCriteria && matchSearch;
    });
  }, [memoizedValue, criteriaFilter, searchTerm]);
  
  const displayedAssignments = useMemo(() => {
    if (!filteredAssignments) return [];
    return showAllAssignments
      ? filteredAssignments
      : filteredAssignments.slice(0, INITIAL_ASSIGNMENT_COUNT);
  }, [filteredAssignments, showAllAssignments]);
  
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
  
  const hydrateFromBundle = useCallback(async () => {
    if (!courseId || !user) return;
    
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const bundle = await fetchCoursePageBundle(
        courseId,
        user.id,
        user.accessToken,
        timezone
      );
      
      setCourseInfo(prev => ({
        ...prev,
        courseCode: bundle.course?.courseCode ?? "",
        teacherId: bundle.course?.teacherId ?? "",
        school: bundle.course?.school ?? "",
        semester: bundle.course?.semester ?? "",
        teacherName: bundle.course?.teacherName ?? "",
        teacherPhone: bundle.course?.teacherPhone ?? "",
        teacherEmail: bundle.course?.teacherEmail ?? "",
        name: bundle.course?.name ?? "",
        title: bundle.course?.title ?? "",
        units: bundle.course?.courseUnitCount ?? 0,
        contents: (bundle.courseInfoBlocks ?? []).map((block: any) =>
          typeof block === "string"
            ? {type: "text", content: block}
            : block
        ),
      }));
      
      setInitialCourseInfoContents(bundle.courseInfoBlocks ?? []);
      
      const assignments = (bundle.assignmentList ?? []).map((a: any) => ({
        id: a.id,
        title: a.title ?? "Untitled",
        criteria: a.criteria ?? "Assignment",
        type: a.criteria ?? "Assignment",
        dueTime: a.due ?? null,
        courseContentId: a.courseContentId ?? null,
        contents: [],
        status: "L",
      }));
      
      setAssignmentsList(assignments);
      
      const weeksWithAssignments = (bundle.weeks ?? []).map((w: any, index: number) => ({
        id: w.id,
        name: t("addContent.weekLabel", {index: index + 1}),
        title: w.title ?? "",
        description: w.description ?? "",
        contents: w.items ?? [],
        assignments: assignments.filter(
          (a) => a.courseContentId === w.id
        ),
        status: "L",
      }));
      
      setCourseDetails(weeksWithAssignments);
      setInitialCourseContents(JSON.parse(JSON.stringify(weeksWithAssignments)));
      
      setCourseFiles(
        (bundle.courseFiles ?? []).map((f: any) => ({
          id: f.fileId,
          fileId: f.fileId,
          type: "file",
          name: f.name || "Untitled",
          category: f.category || "File",
          path: f.path,
          size: f.size,
        }))
      );
      
      setAssignmentFiles(
        (bundle.assignmentFiles ?? []).map((f: any) => ({
          id: f.fileId,
          fileId: f.fileId,
          assignmentId: f.assignmentId,
          name: f.name || "Untitled",
          assignmentType: f.assignmentType || "Assignment",
          type: f.type,
          path: f.path,
          size: f.size,
          dueTime: f.dueTime,
        }))
      );
      
      const parseHour24 = (t: string) => {
        if (!t || typeof t !== "string") return null;
        const [h] = t.split(":");
        const hour = Number(h);
        return Number.isNaN(hour) ? null : hour;
      };
      
      const weekdayToDayIdx: Record<number, number> = {
        1: 0,
        2: 1,
        3: 2,
        4: 3,
        5: 4,
      };
      
      const uiScheduleEvents = (bundle.schedule ?? [])
        .map((ev: any) => {
          const dayIdx = weekdayToDayIdx[ev.weekday];
          if (dayIdx == null) return null;
          
          const startHour = parseHour24(ev.startTime);
          const endHour = parseHour24(ev.endTime);
          
          if (startHour == null || endHour == null) return null;
          
          const slotIdx = Math.max(0, startHour - 9);
          const endIdx = Math.max(slotIdx + 1, endHour - 9);
          
          const {building, classRoom} = parseLocation(ev.location ?? "");
          
          return {
            id: ev.id,
            dayIdx,
            slotIdx,
            duration: endIdx - slotIdx,
            startIdx: slotIdx,
            endIdx,
            dateStart: ev.startDate ?? "",
            dateEnd: ev.endDate ?? "",
            building,
            classRoom,
          };
        })
        .filter(Boolean);
      
      setScheduleEvents(uiScheduleEvents);
      setInitialScheduleInfoEvents(bundle.schedule ?? []);
    } catch (err) {
      console.error("Error hydrating Edit AddContent:", err);
    }
  }, [courseId, user, t]);
  
  useEffect(() => {
    hydrateFromBundle();
  }, [hydrateFromBundle]);
  
  const {content, block} = useMemo(() => {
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
    return {content, block};
  }, [isCourseContent, courseDetails, activeIndex, courseInfo]);
  
  const isPlaceholderVisible = (content: string) => {
    return content === "" || content === "<div><br></div>";
  };
  
  const updateCourseDetail = useCallback((index: number, field: string, value: any) => {
    setCourseDetails(prev => {
      const newDetails = [...prev];
      newDetails[index] = {...newDetails[index], [field]: value};
      return newDetails;
    });
  }, []);
  
  const updateCourseInfo = useCallback((field: string, value: any) => {
    setCourseInfo(prev => ({...prev, [field]: value}));
  }, []);
  
  const validateCourseName = (courseName: string) => {
    if (!courseName.startsWith("[")) {
      return {isValid: false, message: t("addContent.validation.mustStartWithBracket")};
    }
    
    const openBrackets = (courseName.match(/\[/g) || []).length;
    const closeBrackets = (courseName.match(/\]/g) || []).length;
    
    if (openBrackets !== 1 || closeBrackets !== 1) {
      return {isValid: false, message: t("addContent.validation.exactOneBracketPair")};
    }
    
    const match = courseName.match(/^\[([^\]]+)\](.+)$/);
    if (!match) {
      return {isValid: false, message: t("addContent.validation.invalidFormat")};
    }
    
    const tag = match[1].trim();
    const name = match[2].trim();
    
    if (!tag) {
      return {isValid: false, message: t("addContent.validation.emptyTag")};
    }
    
    if (!name) {
      return {isValid: false, message: t("addContent.validation.emptyName")};
    }
    
    return {isValid: true, message: ""};
  };
  
  const handlePublish = async () => {
    setIsLoading(true);
    if (courseInfo.name === "") {
      alert(t("addContent.courseNameRequired"));
      setIsLoading(false);
      return;
    }
    
    const validation = validateCourseName(courseInfo.name);
    if (!validation.isValid) {
      alert(validation.message);
      setIsLoading(false);
      return;
    }
    
    try {
      const courseCodeMatch = courseInfo.name.match(/\[([^\]]+)\]/);
      const extractedCourseCode = courseCodeMatch ? courseCodeMatch[1].trim() : "";
      
      const courseInfoWithCode = {
        ...courseInfo,
        courseCode: extractedCourseCode || courseInfo.courseCode
      };
      
      const response = await handleCourseAdd(courseInfoWithCode, user!.accessToken);
      if (response.data.code !== "200") {
        alert(t("addContent.publishError"));
        return;
      }
      
      const newCourseId = response.data.data.courseId;
      await handleInstructorAdd(newCourseId, user!.id, user!.accessToken);
      await handleCourseContentUpload(newCourseId, courseInfo.contents, user!.id, user!.accessToken);
      
      for (let i = 0; i < courseDetails.length; i++) {
        const {name, title, description, contents} = courseDetails[i];
        
        try {
          const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user!.accessToken);
          
          if (contentRes.data.code !== "200") {
            alert(t("addContent.sectionAddFailed", {index: i + 1}));
            continue;
          }
          
          const courseContentId = contentRes.data.data.courseContentId;
          handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user!.id, user!.accessToken);
          handleAssignmentsPerWeekAdd(newCourseId, courseContentId, courseDetails[i].assignments ?? [], user!.id, user!.accessToken);
        } catch (err) {
          console.error(`Error handling section ${i + 1}:`, err);
          alert(t("addContent.sectionPublishError", {index: i + 1}));
        }
      }
      
      handleScheduleEventsAdd(newCourseId, scheduleEvents, user!.id, user!.accessToken);
      alert(t("addContent.publishSuccess", {name: courseInfo.name}));
      navigate(`/course/${newCourseId}`);
    } catch (error) {
      console.error("Error publishing course:", error);
      alert(t("addContent.serverError"));
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEdit = async () => {
    setIsLoading(true);
    
    if (courseInfo.name === "") {
      alert(t("addContent.courseNameRequired"));
      setIsLoading(false);
      return;
    }
    
    const validation = validateCourseName(courseInfo.name);
    if (!validation.isValid) {
      alert(validation.message);
      setIsLoading(false);
      return;
    }
    
    try {
      const courseCodeMatch = courseInfo.name.match(/\[([^\]]+)\]/);
      const extractedCourseCode = courseCodeMatch ? courseCodeMatch[1].trim() : "";
      
      const courseInfoWithCode = {
        ...courseInfo,
        courseCode: extractedCourseCode || courseInfo.courseCode
      };
      
      const response = await handleCourseEdit(courseId!, courseInfoWithCode, user!.accessToken);
      if (response.data.code !== "200") {
        alert(t("addContent.editError"));
        return;
      }
      
      const hasChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
      if (hasChanged) {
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
            handleCourseDetailsContentUpload(courseId!, week.id!, week.contents, user!.id, user!.accessToken);
          }
          
          const activeAssignments = (week.assignments || []).filter(a => a.status !== "D");
          handleAssignmentsPerWeekAdd(courseId!, week.id!, activeAssignments, user!.id, user!.accessToken);
        } else if (week.status === "N") {
          const {name, title, description, contents} = week;
          
          try {
            const contentRes = await handleContentAdd(courseId!, description, name, title, i, user!.accessToken);
            
            if (contentRes.data.code !== "200") {
              alert(`Failed to add content for section ${i + 1}`);
              continue;
            }
            
            const courseContentId = contentRes.data.data.courseContentId;
            handleCourseDetailsContentUpload(courseId!, courseContentId, contents, user!.id, user!.accessToken);
            
            const activeAssignments = (week.assignments || []).filter(a => a.status !== "D");
            handleAssignmentsPerWeekAdd(courseId!, courseContentId, activeAssignments, user!.id, user!.accessToken);
          } catch (err) {
            console.error(`Error handling section ${i + 1}:`, err);
            alert(`An error occurred while publishing section ${i + 1}`);
          }
        }
      }
      
      handleScheduleEventsAdd(courseId!, scheduleEvents, user!.id, user!.accessToken);
      alert(`${courseInfo.name} edited successfully`);
      navigate(`/course/${courseId}`);
    } catch (error) {
      console.error("Error publishing course:", error);
      alert("Failed to publish course due to a server error");
    } finally {
      setIsLoading(false);
    }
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
    if (!window.confirm(t("addContent.confirmDeleteWeek"))) return;
    
    setCourseDetails(prev => {
      const marked = prev.map((w, i) => i === index ? {...w, status: "D"} : w);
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
    setActiveIndex,
    isModalOpen,
    setIsModalOpen,
    isCourseContent,
    setIsCourseContent,
    isLoading,
    courseInfo,
    setCourseInfo,
    courseDetails,
    setCourseDetails,
    scheduleEvents,
    setScheduleEvents,
    assignmentFiles,
    setAssignmentFiles,
    criteriaFilter,
    setCriteriaFilter,
    searchTerm,
    setSearchTerm,
    showAllAssignments,
    setShowAllAssignments,
    displayedAssignments,
    criteriaOptions,
    content,
    block,
    placeholderCourseName: t("addContent.placeholderCourseName"),
    
    handleAddEvent,
    handleEditEvent,
    handleDeleteEvent,
    handlePublish,
    handleEdit,
    handleSaveModal,
    handleDeleteUnit,
    updateCourseDetail,
    updateCourseInfo,
    validateCourseName,
    isPlaceholderVisible,
    handleClickCourseTitle
  };
};