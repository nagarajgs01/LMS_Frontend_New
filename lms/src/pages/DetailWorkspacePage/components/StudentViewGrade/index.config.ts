import { assignmentApiService } from "@/apis/services/assignment-api";
import { StudentViewGrade } from "./index";
import { useAssignmentEditStore } from "../../stores/useAssignmentEditStore";

export const StudentViewGradeConfig = {
  type: "student-view-grade",
  component: StudentViewGrade,
  store: useAssignmentEditStore,
  queryKey: (query: { assignmentId: number }) => [
    "assignment-submission",
    query.assignmentId,
  ],
  queryFn: (query: { assignmentId: number }) => () =>
    assignmentApiService.getAssignmentForSubmission(query.assignmentId),
};
