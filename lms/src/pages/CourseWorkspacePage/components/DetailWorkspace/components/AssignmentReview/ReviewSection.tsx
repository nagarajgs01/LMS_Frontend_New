import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./ReviewSection.module.scss";
import {StudentState} from "../../../../types/assignment";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";

interface ReviewSectionProps {
  student: StudentState | null;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({student}) => {
  const {t} = useTranslation('course');
  const draftReview = useAssignmentReviewStore((state) => state.draftReview);
  const setDraftGrade = useAssignmentReviewStore((state) => state.setDraftGrade);
  const setDraftTeacherComment = useAssignmentReviewStore((state) => state.setDraftTeacherComment);
  const updateStudentReview = useAssignmentReviewStore((state) => state.updateStudentReview);
  
  const handleSave = React.useCallback(async () => {
    if (!student || !student.submission) return;
    
    const review = {
      grade: parseFloat(draftReview.grade) || 0,
      teacherComment: draftReview.teacherComment,
      gradedAt: new Date().toISOString(),
    };
    
    await updateStudentReview(student.studentId, review);
  }, [student, draftReview, updateStudentReview]);
  
  return (
    <React.Fragment>
      <div className={styles.gradeInputGroup}>
        <label className={styles.gradeLabel}>
          {t('assignment.grade')}
        </label>
        <div className={styles.gradeInputWrapper}>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={draftReview.grade}
            onChange={(e) => setDraftGrade(e.target.value)}
            className={styles.gradeInput}
            placeholder="0-100"
            disabled={!student?.submission || draftReview.isSaving}
          />
          <span className={styles.gradeSuffix}>/100</span>
        </div>
      </div>
      
      <div className={styles.commentSection}>
        <label className={styles.commentLabel}>
          {t('assignment.comment')}
        </label>
        <div className={styles.commentEditor}>
          <RichTextEditor
            content={draftReview.teacherComment}
            placeholder={t('assignment.commentPlaceholder')}
            onChange={setDraftTeacherComment}
            disabled={!student?.submission || draftReview.isSaving}
          />
        </div>
      </div>
      
      <div className={styles.actionButtons}>
        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!student?.submission || draftReview.isSaving}
        >
          {draftReview.isSaving
            ? t('assignment.saving')
            : t('assignment.saveGrade')}
        </button>
      </div>
      
      {student?.review && !draftReview.isSaving && (
        <div className={styles.previousReview}>
          <h4 className={styles.previousTitle}>{t('assignment.previousGrade')}</h4>
          <div className={styles.previousContent}>
            <div className={styles.previousGrade}>
              <span>{student.review.grade}</span>
              <span>/100</span>
            </div>
            {student.review.teacherComment && (
              <div className={styles.previousComment}>
                {student.review.teacherComment}
              </div>
            )}
            <div className={styles.gradedTime}>
              {new Date(student.review.gradedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
};
