import {MockServiceFactory} from './api/mocks';
import {IServiceFactory} from './api/endpoints';

const USE_MOCK = true;

let serviceFactory: IServiceFactory;

if (USE_MOCK) {
  console.log('Using Mock Services');
  serviceFactory = new MockServiceFactory();
} else {
  // TODO: Add real API calls here
  throw new Error('Not Implemented');
}

export const services = {
  course: serviceFactory.getCourseService(),
  assignment: serviceFactory.getAssignmentService(),
  submission: serviceFactory.getSubmissionService(),
};

export type {ICourseService, IAssignmentService, ISubmissionService} from './api/endpoints';