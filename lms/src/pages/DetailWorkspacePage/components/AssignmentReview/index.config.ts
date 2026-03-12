import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { DetailWorkspaceConfig } from "../../types";
import { AssignmentReview } from "./index";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

export interface AssignmentReviewQuery {
  courseId: number;
  assignmentId: number;
}

export const AssignmentReviewConfig: DetailWorkspaceConfig<"teacher-assignment-review"> = {
  type: "teacher-assignment-review",
  component: AssignmentReview,
  store: useAssignmentReviewStore,

  queryFn: (query) => async () => {
    console.log("[AssignmentReviewConfig] queryFn called", query);

    const reviewRes = await assignmentApiService.getAssignmentForReview(
      query.courseId,
      query.assignmentId
    );

    const reviewData: any = reviewRes.data;

    // 保留 assignmentId，防止 response 里 assignment.id 缺失
    reviewData.__assignmentId = query.assignmentId;
    reviewData.__courseId = query.courseId;

    const studentsRes = await assignmentApiService.selectStudentsByCourseId(query.courseId);
    const raw: any = studentsRes.data;

    const students =
      Array.isArray(raw) ? raw :
        Array.isArray(raw?.data) ? raw.data :
          Array.isArray(raw?.data?.data) ? raw.data.data :
            [];

    return {
      ...reviewData,
      students,
    };
  },

  queryKey: (query) => {
    return [
      "assignment-review",
      query.courseId.toString(),
      query.assignmentId.toString(),
      "with-students-v3",
    ];
  },
};
