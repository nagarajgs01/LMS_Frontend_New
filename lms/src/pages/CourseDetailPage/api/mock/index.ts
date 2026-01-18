import {MockCourseService} from './courseService';
import {MockAssignmentService} from './assignmentService';
import {MockSubmissionService} from './submissionService';
import {IServiceFactory} from '../endpoints';

export class MockServiceFactory implements IServiceFactory {
  getCourseService() {
    return new MockCourseService();
  }
  
  getAssignmentService() {
    return new MockAssignmentService();
  }
  
  getSubmissionService() {
    return new MockSubmissionService();
  }
}