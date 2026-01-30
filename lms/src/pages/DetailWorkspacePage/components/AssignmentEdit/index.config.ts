import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "../../api";
import {AssignmentEdit} from "./index";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";

export interface AssignmentEditQuery {
  assignmentId?: string;
  courseCode: string;
  courseUnitId: string;
}

const serviceFactory = new MockServiceFactory();

export const AssignmentEditConfig: DetailWorkspaceConfig<"teacher-assignment-edit"> = {
  type: "teacher-assignment-edit",
  component: AssignmentEdit,
  store: useAssignmentEditStore,
  
  queryFn: (query) => async () => {

    if (!query.assignmentId) {
      return null; 
    }
    return await serviceFactory.getAssignmentService().getAssignmentForEdit({
      courseCode: query.courseCode,
      courseUnitId: query.courseUnitId,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => {
    return query.assignmentId
      ? ['assignment-edit', query.assignmentId, query.courseCode, query.courseUnitId]
      : ['assignment-edit', 'new', query.courseCode, query.courseUnitId];
  },
  
}