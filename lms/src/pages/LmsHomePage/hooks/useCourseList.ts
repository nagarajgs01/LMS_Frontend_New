import {useState, useEffect} from 'react';
import {Course} from '../types';
import axios from 'axios';
import {useAuth} from "@/contexts/AuthContext";

export const useCourseList = (apiDomain: string) => {
  const {user} = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${apiDomain}/course/selectByUserId/${user.id}`,
          {
            headers: {token: user.accessToken},
          }
        );
        
        if (response.data.data) {
          const transformedCourses: Course[] = response.data.data.map(
            (course: any) => ({
              id: course.id,
              instructor: course.instructorName,
              title: course.name,
              subtitle: `${course.courseUnitCount} ${
                course.courseUnitCount === 1 ? 'WEEK' : 'WEEKS'
              }`,
              avatar: '/icons/course/instructor.png',
            })
          );
          setCourses(transformedCourses.slice(0, 2));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch courses');
        // Consider using toast notification instead of silent error
        console.error('Failed to fetch courses:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCourses();
  }, [apiDomain, user]);
  
  return {courses, isLoading, error};
};