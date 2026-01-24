import React from "react";
import styles from "./index.module.scss";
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