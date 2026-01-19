import {useParams} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useAuth} from "@/contexts/AuthContext";
import {useLoadingState} from './useLoadingState';
import {useSuspenseQuery} from "@tanstack/react-query";
import {useCourseDetail} from "../contexts/useCourseDetail";
import {MockServiceFactory} from "@/pages/CourseDetailPage/api/mocks";
import {CourseInfo} from "@/pages/CourseDetailPage/types";
import {useEffect} from "react";

const serviceFactory = new MockServiceFactory();

const courseService = serviceFactory.getCourseService();

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  
  const {useCourseEditStore} = useCourseDetail();
  const {loadCourseInfo} = useCourseEditStore();
  
  useLoadingState(false);
  
  const {data} = useSuspenseQuery<CourseInfo>({
    queryKey: ['courses', courseId, user.id],
    queryFn: async () => await courseService.getCourseDetail({courseCode: courseId}),
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (data) loadCourseInfo(data);
  }, [data]);
  
  return {};
};