import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {AssignmentSubmit} from "./index";

export interface StudentAssignmentQuery {
  assignmentId: string;
  courseCode: string;
  courseUnitId: string;
}

const serviceFactory = new MockServiceFactory();

export const StudentAssignmentConfig: DetailWorkspaceConfig<"student-assignment"> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useAssignmentSubmitStore,
  
  queryFn: (query) => async () => {
    return await serviceFactory.getAssignmentService().getAssignmentForStudent({
      courseCode: query.courseCode,
      courseUnitId: query.courseUnitId,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => {
    return ['assignment-submission', query.assignmentId, query.courseCode, query.courseUnitId];
  }
}