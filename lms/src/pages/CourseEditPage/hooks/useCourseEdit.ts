import {useNavigate, useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useAuth} from "@/contexts/AuthContext";
import {useLoadingState} from './useLoadingState';
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import {useSuspenseQuery} from "@tanstack/react-query";

export const useCourseEdit = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const {courseId} = useParams();
  const {t} = useTranslation("course");
  
  const {
    courseInfo,
    assignmentFiles,
    setCourseInfo,
    setAssignmentFiles,
    hydrateFromBundle,
    handleCreateCourse,
    handleUpdateCourse
  } = useCourseUnitsStore();
  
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
      await handleCreateCourse(user, navigate);
    });
  };
  
  const handleUpdate = async () => {
    await withLoading(async () => {
      if (!courseId || !user) return;
      await handleUpdateCourse(courseId, user, navigate);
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