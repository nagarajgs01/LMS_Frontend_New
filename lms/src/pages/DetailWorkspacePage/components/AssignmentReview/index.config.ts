import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { DetailWorkspaceConfig } from "../../types";
import { AssignmentReview } from "./index";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { useCourseWorkspaceStore } from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

export interface AssignmentReviewQuery {
  assignmentId: number;
}

export const AssignmentReviewConfig: DetailWorkspaceConfig<"teacher-assignment-review"> = {
  type: "teacher-assignment-review",
  component: AssignmentReview,
  store: useAssignmentReviewStore,

  queryFn: (query) => async () => {
    console.log("[AssignmentReviewConfig] queryFn called", query);

    const reviewRes = await assignmentApiService.getAssignmentForReview(query.assignmentId);
    const reviewData: any = reviewRes.data;


    reviewData.__assignmentId = query.assignmentId;

    const courseState = useCourseWorkspaceStore.getState();
    const courseId = courseState?.course?.id;

    console.log("[AssignmentReviewConfig] resolved courseId from course store =", courseId);

    if (!courseId) {
      console.error(
        "[AssignmentReviewConfig] courseId not found in useCourseWorkspaceStore. course =",
        courseState?.course
      );
      return {
        ...reviewData,
        students: [],
      };
    }

    const studentsRes = await assignmentApiService.selectStudentsByCourseId(courseId);
    const raw: any = studentsRes.data;

    const students =
      Array.isArray(raw) ? raw :
      Array.isArray(raw?.data) ? raw.data :
      Array.isArray(raw?.data?.data) ? raw.data.data :
      [];

    console.log("[AssignmentReviewConfig] students fetched:", students.length, "raw=", raw);

    return {
      ...reviewData,
      students,
    };
  },

  queryKey: (query) => {
    return ["assignment-review", query.assignmentId.toString(), "with-students-v3"];
  },
};
