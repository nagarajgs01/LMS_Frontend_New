import React from "react";
import styles from "./AssignmentHeader.module.scss";
import {useStudentAssignmentStore} from "../../stores/useStudentAssignmentStore";
import {useTranslation} from "react-i18next";

export const AssignmentHeader: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment} = useStudentAssignmentStore();
  
  return (
    <div className={styles.headerSection}>
      <div className={styles.assignmentInfo}>
        <h1 className={styles.assignmentTitle}>{assignment.title}</h1>
        <div className={styles.metaInfo}>
          <span className={styles.typeBadge}>{assignment.type}</span>
          <span className={styles.dueTime}>
            {t("assignment.dueTime")}: {new Date(assignment.dueTime).toLocaleString()}
          </span>
          {assignment.submission && (
            <span className={styles.submissionCount}>
              {t("assignment.submissionCount")}: {assignment.submission.submissionCount}
            </span>
          )}
        </div>
      </div>
      
      {assignment.review && (
        <div className={styles.reviewSummary}>
          <div className={styles.gradeDisplay}>
            <span className={styles.gradeLabel}>{t("assignment.grade")}</span>
            <span className={styles.gradeValue}>{assignment.review.grade}</span>
          </div>
          {assignment.review.teacherComment && (
            <div className={styles.commentPreview}>
              {assignment.review.teacherComment}
            </div>
          )}
        </div>
      )}
    </div>
  );
};