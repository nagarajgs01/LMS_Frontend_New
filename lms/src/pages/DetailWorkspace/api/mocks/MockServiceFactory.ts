import {IServiceFactory} from '../endpoints';
import {MockAssignmentService} from './MockAssignmentService';

export class MockServiceFactory implements IServiceFactory {
  private assignmentService: MockAssignmentService | null = null;
  
  getAssignmentService(): MockAssignmentService {
    if (!this.assignmentService) {
      this.assignmentService = new MockAssignmentService();
    }
    return this.assignmentService;
  }
}
