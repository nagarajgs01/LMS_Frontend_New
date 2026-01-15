import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useAuth} from "@/contexts/AuthContext";
import {useLoadingState} from './useLoadingState';
import {hydrateCourseFromBundle} from '../utils/courseHydrationUtils';
import {extractCourseCode} from '../utils/courseValidationUtils';
import {
  handleContentAdd,
  handleCourseAdd,
  handleCourseContentUpload,
  handleCourseDetailsContentUpload,
  handleCourseEdit,
  handleCourseInfoContentDelete,
  handleInstructorAdd
} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {handleAssignmentsPerWeekAdd} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import {CourseInfo} from "@/pages/CourseEditPage/types";
import {useSuspenseQuery} from "@tanstack/react-query";

export const useCourseEdit = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const {courseId} = useParams();
  const {t} = useTranslation("course");
  
  const s = useCourseUnitsStore();
  
  const isEdit = !!courseId;
  const {withLoading} = useLoadingState(false);
  
  const [initialCourseInfoContents, setInitialCourseInfoContents] = useState<any[]>([]);
  
  const [assignmentFiles, setAssignmentFiles] = useState<any[]>([]);
  
  const [courseInfo, setCourseInfo] = useState<CourseInfo>({
    courseCode: "ctest01",
    teacherId: "",
    instructorName: "",
    school: "Test Uni",
    semester: "Spring 2025",
    teacherName: "",
    teacherPhone: "",
    teacherEmail: "",
    name: "",
    title: "",
    contents: []
  });
  
  const fetch = async () => {
    if (!courseId || !user) return;
    
    const hydratedData = await hydrateCourseFromBundle({
      courseId,
      user,
      t
    });
    
    if (!hydratedData) return;
    
    const {
      courseInfo,
      initialCourseInfoContents,
      weeksWithAssignments,
      assignmentFiles
    } = hydratedData;
    
    return {
      courseInfo,
      initialCourseInfoContents,
      weeksWithAssignments,
      assignmentFiles,
    }
  }
  
  const query = useSuspenseQuery<{
    courseInfo: any,
    initialCourseInfoContents: any,
    weeksWithAssignments: any,
    assignmentFiles: any,
  }>({
    queryKey: ['courses', courseId, user.id, t.name],
    queryFn: fetch,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (query.data)
    {
      setCourseInfo(query.data.courseInfo);
      setInitialCourseInfoContents(query.data.initialCourseInfoContents);
      for (const w of query.data.weeksWithAssignments) {
        s.addUnit(w)
      }
      setAssignmentFiles(query.data.assignmentFiles);
    }
  }, [query.data]);
  
  const handleCreate = async () => {
    await withLoading(async () => {
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = {...courseInfo, courseCode};
      
      const response = await handleCourseAdd(courseInfoWithCode, user!.accessToken);
      const newCourseId = response.data.data.courseId;
      
      await handleInstructorAdd(newCourseId, user!.id, user!.accessToken);
      await handleCourseContentUpload(newCourseId, courseInfo.contents, user!.id, user!.accessToken);
      
      for (let i = 0; i < s.units.length; i++) {
        const {name, title, description, contents} = (s.units)[i];
        
        const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user!.accessToken);
        const courseContentId = contentRes.data.data.courseContentId;
        await handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user!.id, user!.accessToken);
        await handleAssignmentsPerWeekAdd(newCourseId, courseContentId, (s.units)[i].assignments ?? [], user!.id, user!.accessToken);
      }
      
      navigate(`/course/${newCourseId}`);
    });
  };
  
  const handleUpdate = async () => {
    await withLoading(async () => {
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = {...courseInfo, courseCode};
      await handleCourseEdit(courseId!, courseInfoWithCode, user!.accessToken);
      const hasCourseInfoChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
      if (hasCourseInfoChanged) {
        await handleCourseInfoContentDelete(initialCourseInfoContents, user!.accessToken);
        await handleCourseContentUpload(courseId!, courseInfo.contents, user!.id, user!.accessToken);
      }
      
      navigate(`/course/${courseId}`);
    });
  };
  
  return {
    isEdit,
    courseInfo,
    assignmentFiles,
    
    setCourseInfo,
    setAssignmentFiles,
    
    handleCreate,
    handleUpdate,
  };
};