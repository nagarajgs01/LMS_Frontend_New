import {useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useAuth} from "@/contexts/AuthContext";
import {useLoadingState} from './useLoadingState';
import {useSuspenseQuery} from "@tanstack/react-query";
import {useCourseDetail} from "../contexts/useCourseDetail";

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  const {t} = useTranslation("course");
  
  const {useCourseEditStore} = useCourseDetail();
  const {loadCourseInfo} = useCourseEditStore();
  
  useLoadingState(false);
  
  const fetch = async () => {
    console.log(courseId);
    if (!courseId) return;
    await loadCourseInfo({courseCode: courseId});
    return {hydrated: true};
  }
  
  useSuspenseQuery<{ hydrated: boolean }>({
    queryKey: ['courses', courseId, user.id, t.name],
    queryFn: fetch,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  return {};
};