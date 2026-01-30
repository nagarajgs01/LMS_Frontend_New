import {useParams} from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext";
import {useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {useCourseWorkspaceStore} from "../stores/useCourseWorkspaceStore";
import React from "react";
import {CourseDetailDTO} from "@/apis";
import {courseApiService} from "@/apis/services/course-api";

export const useCourseEdit = () => {
  const {user} = useAuth();
  const {courseId} = useParams();
  if (!courseId) throw new Error("Course id is required");
  
  const {loadCourseInfo} = useCourseWorkspaceStore();
  
  const queryClient = useQueryClient();
  const {data} = useSuspenseQuery<CourseDetailDTO>({
    queryKey: ['course-detail', courseId, user.id],
    queryFn: async () => (await courseApiService.getCourseDetail(parseInt(courseId))).data,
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