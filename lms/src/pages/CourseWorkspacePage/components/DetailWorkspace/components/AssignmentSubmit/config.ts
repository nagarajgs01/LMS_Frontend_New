import {AssignmentForStudent} from "../../../../types";
import {
  StudentAssignmentStore,
  useStudentAssignmentStore
} from "../../stores/useStudentAssignmentStore";
import {v4} from "uuid";
import {DetailWorkspaceConfig} from "../../../../config";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "../../../../constants";
import {AssignmentSubmit} from "./index";

export interface StudentAssignmentQuery {
  assignmentId: string;
}

export const StudentAssignmentConfig: DetailWorkspaceConfig<AssignmentForStudent, StudentAssignmentQuery, StudentAssignmentStore> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useStudentAssignmentStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForStudent({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-submission', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}