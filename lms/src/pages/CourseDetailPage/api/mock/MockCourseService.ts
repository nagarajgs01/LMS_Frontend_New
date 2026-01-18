import {ICourseService} from '../endpoints';
import {
  CourseQuery,
  CourseDetailResponse,
  CreateCourseRequest,
  CourseUpdateRequest,
} from '../types/course';
import {mockAssignments, mockCourses, mockCourseUnits} from './mockData';

export class MockCourseService implements ICourseService {
  private courses = [...mockCourses];
  private courseUnits = [...mockCourseUnits];
  
  async getCourseDetail(query: CourseQuery): Promise<CourseDetailResponse> {
    // Simulate network delay
    await this.delay();
    
    const course = this.courses.find(c => c.courseCode === query.courseCode);
    if (!course) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    // Get course units for this course
    const unitsForCourse = this.courseUnits.map(unit => ({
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
    if (this.courses.some(c => c.courseCode === courseInfo.courseCode)) {
      throw new Error(`Course with code ${courseInfo.courseCode} already exists`);
    }
    
    const newCourse: CourseDetailResponse = {
      ...courseInfo,
      courseUnits: [], // Empty units array for new course
    };
    
    this.courses.push(newCourse);
  }
  
  async updateCourse(query: CourseQuery, updates: CourseUpdateRequest): Promise<void> {
    await this.delay();
    
    const courseIndex = this.courses.findIndex(c => c.courseCode === query.courseCode);
    if (courseIndex === -1) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    this.courses[courseIndex] = {
      ...this.courses[courseIndex],
      ...updates,
    };
  }
  
  async deleteCourse(query: CourseQuery): Promise<void> {
    await this.delay();
    
    const courseIndex = this.courses.findIndex(c => c.courseCode === query.courseCode);
    if (courseIndex === -1) {
      throw new Error(`Course with code ${query.courseCode} not found`);
    }
    
    this.courses.splice(courseIndex, 1);
    
    // Also remove any course units associated with this course
    // (In a real implementation, this would be handled by cascade delete)
  }
  
  private getAssignmentsForUnit(unitId: string) {
    // Generate thumbnails for assignments in this unit
    return mockAssignments
      .filter(assignment => assignment.id.includes(unitId.substring(0, 3)))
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