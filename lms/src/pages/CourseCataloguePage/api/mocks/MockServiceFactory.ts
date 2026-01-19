import {MockCourseService} from './MockCourseService';
import {IServiceFactory} from "../endpoints";

export class MockServiceFactory implements IServiceFactory {
  private courseService: MockCourseService | null = null;
  
  getCourseService(): MockCourseService {
    if (!this.courseService) {
      this.courseService = new MockCourseService();
    }
    return this.courseService;
  }
}