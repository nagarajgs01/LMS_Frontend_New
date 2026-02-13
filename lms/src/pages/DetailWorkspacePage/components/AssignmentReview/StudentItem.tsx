import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import styles from "./StudentItem.module.scss";
import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { StudentEntity, SubmissionEntity } from "@/pages/DetailWorkspacePage/config";

const STATUS_COLORS: Record<string, string> = {
  'not-submitted': '#e53e3e',
  'submitted': '#3182ce',
  'graded': '#38a169',
};

interface StudentItemProps {
  student: StudentEntity;
  submission: SubmissionEntity | null;
  selected: boolean;
  onSelected: (studentName: string) => void;
}

export const StudentItem: React.FC<StudentItemProps> = ({
  student,
  submission,
  selected,
  onSelected,
}) => {
  const { t } = useTranslation('detailWorkspace');
  const { getRelated } = useAssignmentReviewStore();

  const status = useMemo(() => {
    if (!submission) return 'not-submitted';
    const reviewed =
      getRelated("submissions", submission.id, "submissionReviews").length > 0;
    return reviewed ? 'graded' : 'submitted';
  }, [submission, getRelated]);

  return (
    <button
      className={`${styles.studentItem} ${selected ? styles.selected : ''}`}
      onClick={() => onSelected(student.name)}
    >
      <div className={styles.studentInfo}>
        <span className={styles.studentName}>{student.name}</span>
        <span className={styles.submissionTime}>
          {submission ? new Date(submission.updatedAt).toLocaleDateString() : '—'}
        </span>
      </div>

      <div className={styles.statusIndicator}>
        <span
          className={styles.statusDot}
          style={{ backgroundColor: STATUS_COLORS[status] }}
        />
        <span className={styles.statusText}>
          {t(`assignmentReview.status.${status}`)}
        </span>
      </div>
    </button>
  );
};
