import React from "react";
import styles from "./index.module.scss";
import {AssignmentForReview} from "../../../../types";
import {AssignmentReviewStore, useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {DetailWorkspaceConfig} from "../../../../config";
import {AssignmentReviewSidebar} from "./AssignmentReviewSidebar";
import {AssignmentReviewMain} from "./AssignmentReviewMain";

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
}

export const AssignmentReviewConfig: DetailWorkspaceConfig<AssignmentForReview, AssignmentReviewQuery, AssignmentReviewStore> = {
  type: "teacher-assignment-review",
  component: AssignmentReview,
  store: useAssignmentReviewStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForReview({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-review', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}