import React from "react";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./SubmissionForm.module.scss";
import {formatFileSize} from "@/utils/formats/fileSize";
import {useStudentAssignmentStore} from "../../stores/useStudentAssignmentStore";
import {useTranslation} from "react-i18next";
import {FileSection} from "@/components/FileSection";

export const SubmissionForm: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const store = useStudentAssignmentStore();
  
  const {
    assignment,
    submissionContent,
    isEditing,
    isSubmitting,
    errors,
    setSubmissionContent,
    submitAssignment,
    startEditing,
    cancelEditing
  } = store;
  
  const hasExistingSubmission = !!assignment.submission;
  const canResubmit = assignment.submission &&
    assignment.submission.submissionCount < assignment.settings.allowedResubmissionCount;
  
  return (
    <div className={styles.submissionSection}>
      <div className={styles.submissionHeader}>
        <h3 className={styles.sectionTitle}>
          {hasExistingSubmission
            ? t("assignmentSubmit.yourSubmission")
            : t("assignmentSubmit.submit")}
        </h3>
        
        {hasExistingSubmission && !isEditing && canResubmit && (
          <button
            className={styles.editButton}
            onClick={startEditing}
            disabled={isSubmitting}
          >
            {t("assignmentSubmit.resubmit")}
          </button>
        )}
      </div>
      
      {Object.keys(errors).length > 0 && (
        <div className={styles.errorContainer}>
          {Object.values(errors).map((error, index) => (
            <div key={index} className={styles.errorMessage}>
              {error}
            </div>
          ))}
        </div>
      )}
      
      {hasExistingSubmission && assignment.submission && !isEditing ? (
        <div className={styles.existingSubmission}>
          <div className={styles.submissionContent}>
            <h4 className={styles.subsectionTitle}>{t("assignmentSubmit.submissionContent")}</h4>
            <div dangerouslySetInnerHTML={{__html: assignment.submission.submissionContent}}/>
          </div>
          
          {assignment.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.subsectionTitle}>{t("assignmentSubmit.submittedFiles")}</h4>
              <div className={styles.fileList}>
                {assignment.submission.submissionFiles.map(file => (
                  <div key={file.id} className={styles.fileItem}>
                    <span className={styles.fileName}>{file.name}</span>
                    <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className={styles.submissionMeta}>
            <span className={styles.metaItem}>
              {t("assignmentSubmit.submittedAt")}: {new Date(assignment.submission.submittedAt).toLocaleString()}
            </span>
            <span className={styles.metaItem}>
              {t("assignmentSubmit.attempt")}: {assignment.submission.submissionCount}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.editorWrapper}>
            <RichTextEditor
              content={submissionContent}
              placeholder={t("assignment.submissionPlaceholder")}
              onChange={setSubmissionContent}
              disabled={!isEditing && hasExistingSubmission}
            />
          </div>
          
          <div className={styles.fileSubmission}>
            <FileSection
              files={[]}
              uploadFunction={async () => ""}
              onUploaded={() => {
              }}
            />
          </div>
        </>
      )}
      
      <div className={styles.submissionInfo}>
        <div className={styles.settingItem}>
          <span className={styles.settingLabel}>
            {t("assignment.allowLateSubmission")}
          </span>
          <span className={styles.settingValue}>
            {assignment.settings.allowLateSubmission
              ? t("common.yes")
              : t("common.no")}
          </span>
        </div>
        <div className={styles.settingItem}>
          <span className={styles.settingLabel}>
            {t("assignment.allowedResubmissionCount")}
          </span>
          <span className={styles.settingValue}>
            {assignment.settings.allowedResubmissionCount}
          </span>
        </div>
        {hasExistingSubmission && (
          <div className={styles.settingItem}>
            <span className={styles.settingLabel}>
              {t("assignment.remainingResubmissions")}
            </span>
            <span className={styles.settingValue}>
              {Math.max(0, assignment.settings.allowedResubmissionCount - (assignment.submission?.submissionCount ?? 0))}
            </span>
          </div>
        )}
      </div>
      
      <div className={styles.actionButtons}>
        {(isEditing || !hasExistingSubmission) && (
          <>
            <button
              className={`${styles.submitButton} ${isSubmitting ? styles.loading : ''}`}
              onClick={submitAssignment}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className={styles.spinner}></span>
                  {t("assignmentSubmit.submitting")}
                </>
              ) : (
                hasExistingSubmission ? t("assignmentSubmit.resubmitButton") : t("assignmentSubmit.submitButton")
              )}
            </button>
            
            {hasExistingSubmission && isEditing && (
              <button
                className={styles.cancelButton}
                onClick={cancelEditing}
                disabled={isSubmitting}
              >
                {t("common.cancel")}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};