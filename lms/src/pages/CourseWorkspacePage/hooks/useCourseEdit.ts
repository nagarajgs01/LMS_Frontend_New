import {useParams} from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext";
import {useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {useCourseWorkspaceStore} from "../stores/useCourseWorkspaceStore";
import {CourseInfo} from "../types";
import React from "react";

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  if (!courseId) throw new Error("Course id is required");
  
  const {loadCourseInfo, serviceFactory} = useCourseWorkspaceStore();
  
  const queryClient = useQueryClient();
  const {data} = useSuspenseQuery<CourseInfo>({
    queryKey: ['course-detail', courseId, user.id],
    queryFn: async () => await serviceFactory.getCourseService().getCourseDetail({courseCode: courseId}),
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  }, queryClient);
  
  React.useEffect(() => {
    if (data) {
      loadCourseInfo(data);
    }
  }, [data]);
};