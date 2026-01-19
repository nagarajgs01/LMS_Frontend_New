import {ICourseService} from '../endpoints';
import {
  CourseThumbnailListResponse,
} from '../types/course';
import {mockCourses, mockCourseUnits} from '@/mocks/mockData';

export class MockCourseService implements ICourseService {
  async getCourseThumbnail(): Promise<CourseThumbnailListResponse> {
    // Simulate network delay
    await this.delay();
    
    return mockCourses.map(c => {
      return {
        courseCode: c.courseCode,
        teacherName: c.teacherName,
        name: c.name,
        courseUnitsCount: mockCourseUnits.filter(u => u.parentCourseCode === c.courseCode).length,
      }
    });
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}