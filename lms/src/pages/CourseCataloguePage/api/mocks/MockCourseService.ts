import {ICourseService} from '../endpoints';
import {mockCourses, mockCourseUnits} from '@/mocks/mockData';
import {CourseMetadataPreview} from "@/pages/CourseCataloguePage/types";

export class MockCourseService implements ICourseService {
  async getCourseThumbnail(): Promise<CourseMetadataPreview[]> {
    // Simulate network delay
    await this.delay();
    
    return mockCourses.map(c => {
      return {
        id: 1,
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