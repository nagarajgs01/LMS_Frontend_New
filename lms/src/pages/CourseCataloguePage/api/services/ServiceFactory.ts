import {ICourseService, IServiceFactory} from "../endpoints";
import {CourseService} from "../services/CourseService";

export class ServiceFactory implements IServiceFactory {
  private courseService: ICourseService | null = null;
  
  getCourseService(): ICourseService {
    if (this.courseService !== null) return this.courseService;
    this.courseService = new CourseService();
    return this.courseService;
  }
}