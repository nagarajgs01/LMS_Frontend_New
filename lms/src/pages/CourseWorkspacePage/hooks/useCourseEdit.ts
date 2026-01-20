import {useParams} from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext";
import {useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {useCourseWorkspace} from "../contexts/useCourseWorkspace";
import {CourseInfo} from "../types";
import {useEffect, useState} from "react";

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  
  const {useCourseWorkspaceStore} = useCourseWorkspace();
  const {courseInfo, loadCourseInfo, serviceFactory} = useCourseWorkspaceStore();
  
  const queryClient = useQueryClient();
  const {data} = useSuspenseQuery<CourseInfo>({
    queryKey: ['course-detail', courseId, user.id],
    queryFn: async () => await serviceFactory.getCourseService().getCourseDetail({courseCode: courseId}),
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