import { IServiceFactory, ICourseService, ICourseUnitService, IAssignmentService } from '../endpoints';
import { createApiClient } from './apiClient';
import { CourseService } from './CourseService';
import { CourseUnitService } from './CourseUnitService';
import { MockAssignmentService } from '../mocks/MockAssignmentService';

export interface ServiceFactoryConfig {
  accessToken: string;
  userId: number;
}

export class ServiceFactory implements IServiceFactory {
  private courseService: CourseService | null = null;
  private courseUnitService: CourseUnitService | null = null;
  private assignmentService: MockAssignmentService | null = null;

  private config: ServiceFactoryConfig;

  constructor(config: ServiceFactoryConfig) {
    this.config = config;
  }

  getCourseService(): ICourseService {
    if (!this.courseService) {
      const client = createApiClient(this.config.accessToken);
      this.courseService = new CourseService(client, this.config.userId);
    }
    return this.courseService;
  }

  getCourseUnitService(): ICourseUnitService {
    if (!this.courseUnitService) {
      const client = createApiClient(this.config.accessToken);
      this.courseUnitService = new CourseUnitService(client);
    }
    return this.courseUnitService;
  }

  
  getAssignmentService(): IAssignmentService {
    // Mock for now, Nagaraj doing this part
    if (!this.assignmentService) {
      this.assignmentService = new MockAssignmentService();
    }
    return this.assignmentService;
  }

  // Reset all services (useful for testing or when token changes)
  reset(): void {
    this.courseService = null;
    this.courseUnitService = null;
    this.assignmentService = null;
  }

  // Update config (useful when token refreshes)
  updateConfig(config: Partial<ServiceFactoryConfig>): void {
    this.config = { ...this.config, ...config };
    this.reset(); 
  }
}
