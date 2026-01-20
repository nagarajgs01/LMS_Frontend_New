import React, {useState} from "react";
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

export const AssignmentSubmit: React.FC = () => {
  const {t} = useTranslation("course");
  
  const [assignment,] = useState({...DEFAULT_ASSIGNMENT_FOR_STUDENT});
  
  const [submissionContent, setSubmissionContent] = useState(
    assignment.submission?.submissionContent || ""
  );
  const [submissionFiles, setSubmissionFiles] = useState<FileInfo[]>(
    assignment.submission?.submissionFiles || []
  );
  
  const handleSubmit = () => {
    const submission: SubmissionState = {
      submissionCount: (assignment.submission?.submissionCount || 0) + 1,
      submittedAt: new Date().toISOString(),
      submissionContent,
      submissionFiles,
    };
  };
  
  return (
    <div className={styles.container}>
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
      
      <div className={styles.descriptionSection}>
        <h3 className={styles.sectionTitle}>{t("assignment.description")}</h3>
        <div
          className={styles.descriptionContent}
          dangerouslySetInnerHTML={{__html: assignment.description}}
        />
      </div>
      
      {assignment.attachments && assignment.attachments.length > 0 && (
        <div className={styles.attachmentsSection}>
          <h3 className={styles.sectionTitle}>{t("assignment.attachments")}</h3>
          <div className={styles.attachmentList}>
            {assignment.attachments.map(file => (
              <a
                key={file.id}
                href={""}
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
      )}
      
      <div className={styles.submissionSection}>
        <h3 className={styles.sectionTitle}>
          {assignment.submission
            ? t("assignment.resubmit")
            : t("assignment.submit")}
        </h3>
        
        <div className={styles.editorWrapper}>
          <RichTextEditor
            content={submissionContent}
            placeholder={t("assignment.submissionPlaceholder")}
            onChange={setSubmissionContent}
          />
        </div>
        
        <div className={styles.fileSubmission}>
          <FileSection/>
        </div>
        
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
        </div>
      </div>
      
      <div className={styles.footerContainer}>
        <button
          className={styles.submitButton}
          onClick={handleSubmit}
          disabled={true}
        >
          {true
            ? t("assignment.submitting")
            : assignment.submission
              ? t("assignment.resubmitButton")
              : t("assignment.submitButton")}
        </button>
      </div>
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