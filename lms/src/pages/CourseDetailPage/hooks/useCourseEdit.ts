import {useParams} from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext";
import {useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {useCourseDetail} from "../contexts/useCourseDetail";
import {MockServiceFactory} from "@/pages/CourseDetailPage/api/mocks";
import {CourseInfo} from "@/pages/CourseDetailPage/types";
import {useEffect, useState} from "react";

const serviceFactory = new MockServiceFactory();

const courseService = serviceFactory.getCourseService();

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  
  const {useCourseEditStore} = useCourseDetail();
  const {courseInfo, loadCourseInfo} = useCourseEditStore();
  
  const queryClient = useQueryClient();
  const {data} = useSuspenseQuery<CourseInfo>({
    queryKey: ['course-detail', courseId, user.id],
    queryFn: async () => await courseService.getCourseDetail({courseCode: courseId}),
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  }, queryClient);
  
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  useEffect(() => {
    if (data) {
      loadCourseInfo(data);
      setIsInitialLoad(false);
    }
  }, [data]);
  
  useEffect(() => {
    if (isInitialLoad) return;
    queryClient.setQueryData(['course-detail', courseId, user.id], courseInfo);
  }, [isInitialLoad, courseInfo, courseId, user.id, queryClient]);
  
  return {};
};