import {AssignmentBase} from "../../../../types";
import {AssignmentEditStore, useAssignmentEditStore,} from "../../stores/useAssignmentEditStore";
import {v4} from "uuid";
import {DetailWorkspaceConfig} from "../../../../config";
import {DEFAULT_ASSIGNMENT_BASE, DEFAULT_ASSIGNMENT_PREVIEW} from "../../../../constants";
import {AssignmentEdit} from "./index";

export interface AssignmentEditQuery {
  assignmentId: string;
  isNew: boolean;
}

export const AssignmentEditConfig: DetailWorkspaceConfig<AssignmentBase, AssignmentEditQuery, AssignmentEditStore> = {
  type: "teacher-assignment-edit",
  component: AssignmentEdit,
  store: useAssignmentEditStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    if (query.isNew) {
      const newId = v4();
      await context.serviceFactory.getAssignmentService().createAssignment({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo[activeUnitIndex].id,
      }, {
        ...DEFAULT_ASSIGNMENT_PREVIEW,
        id: newId,
        index: courseInfo.courseUnits[activeUnitIndex].assignments.length
      });
      const newAssignment: AssignmentBase = {
        ...DEFAULT_ASSIGNMENT_BASE,
        id: newId,
        updatedAt: new Date().toISOString(),
      }
      return newAssignment;
    }
    return await context.serviceFactory.getAssignmentService().getAssignmentForEdit({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-edit', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}