import {useNavigate, useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useAuth} from "@/contexts/AuthContext";
import {useLoadingState} from './useLoadingState';
import {useCourseEditStore} from "@/pages/CourseEditPage/store/useCourseEditStore";
import {useSuspenseQuery} from "@tanstack/react-query";
import {extractCourseCode} from '../utils/courseValidationUtils';
import {
  handleContentAdd,
  handleCourseAdd,
  handleCourseContentUpload,
  handleCourseDetailsContentUpload,
  handleCourseEdit,
  handleInstructorAdd
} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {handleAssignmentsPerWeekAdd} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";

export const useCourseEdit = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const {courseId} = useParams();
  const {t} = useTranslation("course");
  
  const {
    courseInfo,
    assignmentFiles,
    setCourseInfo,
    hydrateFromBundle
  } = useCourseEditStore();
  
  const isEdit = !!courseId;
  const {withLoading} = useLoadingState(false);
  
  const fetch = async () => {
    if (!courseId || !user) return;
    
    await hydrateFromBundle({
      courseId,
      user,
      t
    });
    
    return {hydrated: true};
  }
  
  useSuspenseQuery<{ hydrated: boolean }>({
    queryKey: ['courses', courseId, user?.id, t.name],
    queryFn: fetch,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  const handleCreate = async () => {
    await withLoading(async () => {
      if (!user) return;
      const {courseInfo, courseUnits} = useCourseEditStore();
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = {...courseInfo, courseCode};
      
      const response = await handleCourseAdd(courseInfoWithCode, user.accessToken);
      const newCourseId = response.data.data.courseId;
      
      await handleInstructorAdd(newCourseId, user.id, user.accessToken);
      await handleCourseContentUpload(newCourseId, courseInfo.contents, user.id, user.accessToken);
      
      for (let i = 0; i < courseUnits.length; i++) {
        const {name, title, description, contents} = courseUnits[i];
        
        const contentRes = await handleContentAdd(newCourseId, description, name, title, i, user.accessToken);
        const courseContentId = contentRes.data.data.courseContentId;
        await handleCourseDetailsContentUpload(newCourseId, courseContentId, contents, user.id, user.accessToken);
        await handleAssignmentsPerWeekAdd(newCourseId, courseContentId, courseUnits[i].assignments ?? [], user.id, user.accessToken);
      }
      
      navigate(`/course/${newCourseId}`);
    });
  };
  
  const handleUpdate = async () => {
    await withLoading(async () => {
      if (!courseId || !user) return;
      const {courseInfo} = useCourseEditStore();
      const courseCode = extractCourseCode(courseInfo.name) || courseInfo.courseCode;
      const courseInfoWithCode = {...courseInfo, courseCode};
      
      await handleCourseEdit(courseId, courseInfoWithCode, user.accessToken);
      
      // const hasCourseInfoChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);
      // if (hasCourseInfoChanged) {
      //   await handleCourseInfoContentDelete(initialCourseInfoContents, user.accessToken);
      //   await handleCourseContentUpload(courseId, courseInfo.contents, user.id, user.accessToken);
      // }
      
      navigate(`/course/${courseId}`);
    });
  };
  
  return {
    isEdit,
    courseInfo,
    assignmentFiles,
    setCourseInfo,
    handleCreate,
    handleUpdate,
  };
};