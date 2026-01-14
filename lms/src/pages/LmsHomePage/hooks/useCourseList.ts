import {Course} from '../types';
import axios from 'axios';
import {useAuth} from "@/contexts/AuthContext";
import {useSuspenseQuery} from "@tanstack/react-query";

interface ApiCourse {
  id: string;
  instructorName: string;
  name: string;
  courseUnitCount: number;
}

const COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

export const useCourseList = () => {
  const {user} = useAuth();
  
  const fetchCourses = async (): Promise<Course[]> => {
    const response = await axios.get(
      `${COURSE_API_DOMAIN}/course/selectByUserId/${user.id}`,
      {
        headers: {token: user.accessToken},
      }
    );
    
    if (!response.data.data) {
      return [];
    }
    
    return response.data.data.map((course: ApiCourse) => ({
      id: course.id,
      instructor: course.instructorName,
      title: course.name,
      subtitle: `${course.courseUnitCount} ${
        course.courseUnitCount === 1 ? 'WEEK' : 'WEEKS'
      }`,
      avatar: '/icons/course/instructor.png',
    })).slice(0, 2);
  };
  
  const query = useSuspenseQuery<Course[]>({
    queryKey: ['courses', user.id],
    queryFn: fetchCourses,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  return {
    courses: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};