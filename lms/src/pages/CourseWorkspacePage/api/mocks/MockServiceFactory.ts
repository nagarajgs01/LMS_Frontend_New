import {IServiceFactory} from '../endpoints';
import {MockCourseService} from './MockCourseService';
import {MockCourseUnitService} from './MockCourseUnitService';
import {MockAssignmentService} from './MockAssignmentService';

export class MockServiceFactory implements IServiceFactory {
  private courseService: MockCourseService | null = null;
  private courseUnitService: MockCourseUnitService | null = null;
  private assignmentService: MockAssignmentService | null = null;
  
  getCourseService(): MockCourseService {
    if (!this.courseService) {
      this.courseService = new MockCourseService();
    }
    return this.courseService;
  }
  
  getCourseUnitService(): MockCourseUnitService {
    if (!this.courseUnitService) {
      this.courseUnitService = new MockCourseUnitService();
    }
    return this.courseUnitService;
  }
  
  getAssignmentService(): MockAssignmentService {
    if (!this.assignmentService) {
      this.assignmentService = new MockAssignmentService();
    }
    return this.assignmentService;
  }
  
  // Reset all services (useful for testing)
  reset(): void {
    this.courseService = null;
    this.courseUnitService = null;
    this.assignmentService = null;
  }
}