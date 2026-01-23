import React from "react";
import {RichTextEditor} from "@/components/RichTextEditor";
import styles from "./SubmissionForm.module.scss";
import {formatFileSize} from "@/utils/file-utils";
import {useAssignmentSubmitStore} from "../../stores/useAssignmentSubmitStore";
import {useTranslation} from "react-i18next";
import {FileSection} from "@/components/FileSection";
import {FileEntity, SubmissionEntity} from "@/pages/DetailWorkspacePage/config";

export const SubmissionForm: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment, getRelated} = useAssignmentSubmitStore();
  
  const submission = React.useMemo(() => {
    const s: SubmissionEntity = getRelated("assignments", assignment.id, "assignmentSubmissions")[0];
    if (!s) return null;
    return s;
  }, [assignment, getRelated]);
  
  const submissionFiles = React.useMemo(() => {
    if (submission == null) return Array<FileEntity>();
    const files: FileEntity[] = getRelated("submissions", submission.id, "submissionFiles");
    return files;
  }, [submission]);
  
  return (
    <div className={styles.submissionSection}>
      <div className={styles.submissionHeader}>
        <h3 className={styles.sectionTitle}>
          {submission !== null
            ? t("assignmentSubmit.yourSubmission")
            : t("assignmentSubmit.submit")}
        </h3>
        
        {submission !== null && (
          <button
            className={styles.editButton}
            onClick={() => {
            }}
          >
            {t("assignmentSubmit.resubmit")}
          </button>
        )}
      </div>
      
      {submission !== null ? (
        <div className={styles.existingSubmission}>
          <div className={styles.submissionContent}>
            <h4 className={styles.subsectionTitle}>{t("assignmentSubmit.submissionContent")}</h4>
            <div dangerouslySetInnerHTML={{__html: submission.submissionContent}}/>
          </div>
          
          {submissionFiles.length > 0 && (
            <div className={styles.submissionFiles}>
              <h4 className={styles.subsectionTitle}>{t("assignmentSubmit.submittedFiles")}</h4>
              <div className={styles.fileList}>
                {submissionFiles.map(file => (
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
              {t("assignmentSubmit.submittedAt")}: {new Date(submission.submittedAt).toLocaleString()}
            </span>
            <span className={styles.metaItem}>
              {t("assignmentSubmit.attempt")}: {submission.submissionCount}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.editorWrapper}>
            <RichTextEditor
              content={""}
              placeholder={t("assignment.submissionPlaceholder")}
              onChange={() => {
              }}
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
        {submission !== null && (
          <div className={styles.settingItem}>
            <span className={styles.settingLabel}>
              {t("assignment.remainingResubmissions")}
            </span>
            <span className={styles.settingValue}>
              {Math.max(0, assignment.settings.allowedResubmissionCount - (submission.submissionCount))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};