import {ICourseService} from '../endpoints';
import {
  CourseQuery,
  CourseDetailResponse,
  CreateCourseRequest,
  CourseUpdateRequest,
} from '../types/course';
import {mockAssignments, mockCourses, mockCourseUnits, setMockCourseUnits} from '@/mocks/mockData';

export class MockCourseService implements ICourseService {
  async getCourseDetail(query: CourseQuery): Promise<CourseDetailResponse> {
    // Simulate network delay
    await this.delay();
    
    const course = mockCourses.find(c => c.courseCode === query.courseCode);
    if (!course) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    // Get course units for this course
    const unitsForCourse = mockCourseUnits
      .filter(u => u.parentCourseCode === query.courseCode)
      .map(unit => ({
        ...unit,
        assignments: this.getAssignmentsForUnit(unit.id),
      }));
    
    return {
      ...course,
      courseUnits: unitsForCourse,
    };
  }
  
  async createCourse(_query: Omit<CourseQuery, 'courseCode'>, courseInfo: CreateCourseRequest): Promise<void> {
    await this.delay();
    
    // Check if the course code already exists
    if (mockCourses.some(c => c.courseCode === courseInfo.courseCode)) {
      throw new Error(`Course with code ${courseInfo.courseCode} already exists`);
    }
    
    const newCourse: CourseDetailResponse = {
      ...courseInfo,
      courseUnits: [], // Empty units array for new course
    };
    
    mockCourses.push(newCourse);
  }
  
  async updateCourse(query: CourseQuery, updates: CourseUpdateRequest): Promise<void> {
    await this.delay();
    
    const courseIndex = mockCourses.findIndex(c => c.courseCode === query.courseCode);
    if (courseIndex === -1) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    mockCourses[courseIndex] = {
      ...mockCourses[courseIndex],
      ...updates,
    };
  }
  
  async deleteCourse(query: CourseQuery): Promise<void> {
    await this.delay();
    
    const courseIndex = mockCourses.findIndex(c => c.courseCode === query.courseCode);
    if (courseIndex === -1) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    mockCourses.splice(courseIndex, 1);
    setMockCourseUnits(mockCourseUnits.filter(u => u.parentCourseCode !== query.courseCode));
  }
  
  private getAssignmentsForUnit(unitId: string) {
    // Generate thumbnails for assignments in this unit
    return mockAssignments
      .filter(assignment => assignment.parentUnitId === unitId)
      .map((assignment, index) => ({
        id: assignment.id,
        index,
        title: assignment.title,
        type: assignment.type,
        dueTime: assignment.dueTime,
        roleSpecificInfo: {
          totalStudentsCount: 30,
          submittedCount: 25,
          gradedCount: 20,
          averageGrade: 85,
        },
      }));
  }
  
  private delay(ms = 300): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}