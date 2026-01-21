import React from "react";
import styles from "./index.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {AssignmentReviewSidebar} from "./AssignmentReviewSidebar";
import {AssignmentReviewMain} from "./AssignmentReviewMain";
import {DetailWorkspaceConfig} from "../../types";
import {MockServiceFactory} from "@/pages/CourseWorkspacePage/api/mocks";

export const AssignmentReview: React.FC = () => {
  return (
    <div className={styles.container}>
      <AssignmentReviewSidebar/>
      <AssignmentReviewMain/>
    </div>
  );
};

export interface AssignmentReviewQuery {
  assignmentId: string;
  courseCode: string;
  courseUnitId: string;
}

const serviceFactory = new MockServiceFactory();

export const AssignmentReviewConfig: DetailWorkspaceConfig<"teacher-assignment-review"> = {
  type: "teacher-assignment-review",
  component: AssignmentReview,
  store: useAssignmentReviewStore,
  
  queryFn: (query) => async () => {
    return await serviceFactory.getAssignmentService().getAssignmentForReview({
      courseCode: query.courseCode,
      courseUnitId: query.courseUnitId,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => {
    return ['assignment-review', query.assignmentId, query.courseCode, query.courseUnitId];
  }
}