import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import FileSection from "../FileSection";
import styles from "./index.module.scss";
import {SubmissionState} from "../../../../types/assignment";
import {FileInfo} from "@/types";
import {DEFAULT_ASSIGNMENT_FOR_STUDENT} from "../../../../constants";
import {formatFileSize} from "@/utils/formats/fileSize";
import {AssignmentForStudent} from "../../../../types";
import {
  StudentAssignmentStore,
  useStudentAssignmentStore
} from "../../stores/useStudentAssignmentStore";
import {DetailWorkspaceConfig} from "../../../../config";

const AssignmentHeader: React.FC<{
  assignment: AssignmentForStudent;
  t: (key: string) => string;
}> = ({ assignment, t }) => (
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

const AssignmentDescription: React.FC<{
  description: string;
  t: (key: string) => string;
}> = ({ description, t }) => (
  <div className={styles.descriptionSection}>
    <h3 className={styles.sectionTitle}>{t("assignment.description")}</h3>
    <div
      className={styles.descriptionContent}
      dangerouslySetInnerHTML={{__html: description}}
    />
  </div>
);

const AttachmentsSection: React.FC<{
  attachments: FileInfo[];
  t: (key: string) => string;
}> = ({ attachments, t }) => (
  <div className={styles.attachmentsSection}>
    <h3 className={styles.sectionTitle}>{t("assignment.attachments")}</h3>
    <div className={styles.attachmentList}>
      {attachments.map(file => (
        <a
          key={file.id}
          href={"#"}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.attachmentItem}
        >
          <span className={styles.fileName}>{file.name}</span>
          <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
        </a>
      ))}
    </div>
  </div>
);

const SubmissionForm: React.FC<{
  assignment: AssignmentForStudent;
  submissionContent: string;
  submissionFiles: FileInfo[];
  isEditing: boolean;
  isSubmitting: boolean;
  errors: Record<string, string>;
  onContentChange: (content: string) => void;
  onFileUpload: (files: File[]) => void;
  onFileRemove: (fileId: string) => void;
  onSubmit: () => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  t: (key: string) => string;
}> = ({
        assignment,
        submissionContent,
        submissionFiles,
        isEditing,
        isSubmitting,
        errors,
        onContentChange,
                              onFileRemove,
        onSubmit,
        onStartEdit,
        onCancelEdit,
        t
      }) => {
  const hasExistingSubmission = !!assignment.submission;
  const canResubmit = assignment.submission &&
    assignment.submission.submissionCount < assignment.settings.allowedResubmissionCount;
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // TODO: Convert File objects to FileInfo and call onFileUpload
      console.log('Files to upload:', files);
    }
  };
  
  return (
    <div className={styles.submissionSection}>
      <div className={styles.submissionHeader}>
        <h3 className={styles.sectionTitle}>
          {hasExistingSubmission
            ? t("assignment.yourSubmission")
            : t("assignment.submit")}
        </h3>
        
        {hasExistingSubmission && !isEditing && canResubmit && (
          <button
            className={styles.editButton}
            onClick={onStartEdit}
            disabled={isSubmitting}
          >
            {t("assignment.resubmit")}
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
            <h4 className={styles.subsectionTitle}>{t("assignment.submissionContent")}</h4>
            <div dangerouslySetInnerHTML={{__html: assignment.submission.submissionContent}} />
          </div>
          
          {assignment.submission.submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.subsectionTitle}>{t("assignment.submittedFiles")}</h4>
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
              {t("assignment.submittedAt")}: {new Date(assignment.submission.submittedAt).toLocaleString()}
            </span>
            <span className={styles.metaItem}>
              {t("assignment.attempt")}: {assignment.submission.submissionCount}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.editorWrapper}>
            <RichTextEditor
              content={submissionContent}
              placeholder={t("assignment.submissionPlaceholder")}
              onChange={onContentChange}
              disabled={!isEditing && hasExistingSubmission}
            />
          </div>
          
          <div className={styles.fileSubmission}>
            <div className={styles.fileUploadSection}>
              <h4 className={styles.subsectionTitle}>{t("assignment.uploadFiles")}</h4>
              <div className={styles.uploadArea}>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  disabled={!isEditing && hasExistingSubmission}
                  className={styles.fileInput}
                />
                <span className={styles.uploadHint}>
                  {t("assignment.uploadHint")}
                </span>
              </div>
              
              {submissionFiles.length > 0 && (
                <div className={styles.uploadedFiles}>
                  {submissionFiles.map(file => (
                    <div key={file.id} className={styles.uploadedFile}>
                      <span className={styles.fileName}>{file.name}</span>
                      <button
                        type="button"
                        onClick={() => onFileRemove(file.id)}
                        className={styles.removeFileButton}
                        disabled={!isEditing && hasExistingSubmission}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
              {Math.max(0, assignment.settings.allowedResubmissionCount - assignment.submission.submissionCount)}
            </span>
          </div>
        )}
      </div>
      
      {/* Action buttons */}
      <div className={styles.actionButtons}>
        {(isEditing || !hasExistingSubmission) && (
          <>
            <button
              className={`${styles.submitButton} ${isSubmitting ? styles.loading : ''}`}
              onClick={onSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className={styles.spinner}></span>
                  {t("assignment.submitting")}
                </>
              ) : (
                hasExistingSubmission ? t("assignment.resubmitButton") : t("assignment.submitButton")
              )}
            </button>
            
            {hasExistingSubmission && isEditing && (
              <button
                className={styles.cancelButton}
                onClick={onCancelEdit}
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

export const AssignmentSubmit: React.FC = () => {
  const { t } = useTranslation("course");
  const store = useStudentAssignmentStore();
  
  const {
    assignment,
    submissionContent,
    submissionFiles,
    isSubmitting,
    isEditing,
    errors,
    setSubmissionContent,
    removeSubmissionFile,
    startEditing,
    cancelEditing,
    submitAssignment
  } = store;
  
  const handleSubmit = () => {
    // TODO: Pass actual context from props or higher component
    submitAssignment({ /* context */ });
  };
  
  return (
    <div className={styles.container}>
      <AssignmentHeader assignment={assignment} t={t} />
      
      <AssignmentDescription description={assignment.description} t={t} />
      
      {assignment.attachments && assignment.attachments.length > 0 && (
        <AttachmentsSection attachments={assignment.attachments} t={t} />
      )}
      
      <SubmissionForm
        assignment={assignment}
        submissionContent={submissionContent}
        submissionFiles={submissionFiles}
        isEditing={isEditing}
        isSubmitting={isSubmitting}
        errors={errors}
        onContentChange={setSubmissionContent}
        onFileUpload={() => {}} // TODO: Implement
        onFileRemove={removeSubmissionFile}
        onSubmit={handleSubmit}
        onStartEdit={startEditing}
        onCancelEdit={cancelEditing}
        t={t}
      />
    </div>
  );
};

export interface StudentAssignmentQuery {
  assignmentId: string;
}

export const StudentAssignmentConfig: DetailWorkspaceConfig<AssignmentForStudent, StudentAssignmentQuery, StudentAssignmentStore> = {
  type: "student-assignment",
  component: AssignmentSubmit,
  store: useStudentAssignmentStore,
  
  queryFn: (query) => async (context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return await context.serviceFactory.getAssignmentService().getAssignmentForStudent({
      courseCode: courseInfo.courseCode,
      courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
      assignmentId: query.assignmentId,
    });
  },
  
  queryKey: (query) => (_context, store) => {
    const {courseInfo, activeUnitIndex} = store;
    return ['assignment-submission', query.assignmentId, courseInfo.courseCode, courseInfo.courseUnits[activeUnitIndex].id];
  }
}