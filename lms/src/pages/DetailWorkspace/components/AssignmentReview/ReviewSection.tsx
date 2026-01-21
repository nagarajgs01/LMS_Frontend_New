import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./ReviewSection.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";

export const ReviewSection: React.FC = () => {
  const {t} = useTranslation('course');
  
  const {
    selectedStudent,
    draftReview,
    updateStudentReview,
    setDraftGrade,
    setDraftTeacherComment
  } = useAssignmentReviewStore();
  
  const handleSave = React.useCallback(async () => {
    if (!selectedStudent || !selectedStudent.submission) return;
    
    const review = {
      grade: parseFloat(draftReview.grade) || 0,
      teacherComment: draftReview.teacherComment,
      gradedAt: new Date(),
    };
    
    await updateStudentReview(selectedStudent.studentId, review);
  }, [selectedStudent, draftReview, updateStudentReview]);
  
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
            disabled={!selectedStudent?.submission || draftReview.isSaving}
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
            disabled={!selectedStudent?.submission || draftReview.isSaving}
          />
        </div>
      </div>
      
      <div className={styles.actionButtons}>
        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!selectedStudent?.submission || draftReview.isSaving}
        >
          {draftReview.isSaving
            ? t('assignment.saving')
            : t('assignment.saveGrade')}
        </button>
      </div>
      
      {selectedStudent?.review && !draftReview.isSaving && (
        <div className={styles.previousReview}>
          <h4 className={styles.previousTitle}>{t('assignment.previousGrade')}</h4>
          <div className={styles.previousContent}>
            <div className={styles.previousGrade}>
              <span>{selectedStudent.review.grade}</span>
              <span>/100</span>
            </div>
            {selectedStudent.review.teacherComment && (
              <div className={styles.previousComment}>
                {selectedStudent.review.teacherComment}
              </div>
            )}
            <div className={styles.gradedTime}>
              {new Date(selectedStudent.review.gradedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
};
