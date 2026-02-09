import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./MainContent.module.scss";
import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { Header } from "@/components/HeaderArea";
import { ReviewSection } from "./ReviewSection";
import { PropertyForm } from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import { FileEntity, SubmissionEntity } from "@/pages/DetailWorkspacePage/config";
import { FileSection } from "@/components/FileSection";

interface MainContentProps {
  studentName: string;
  submission: SubmissionEntity | null;
}

export const MainContent: React.FC<MainContentProps> = ({
  studentName,
  submission,
}) => {
  const { t } = useTranslation('detailWorkspace');
  const { assignment, getRelated } = useAssignmentReviewStore();

  const submissionFiles = React.useMemo(() => {
    if (!submission) return [];
    return getRelated("submissions", submission.id, "submissionFiles") as FileEntity[];
  }, [submission, getRelated]);

  return (
    <div className={styles.mainContent}>
      <Header title={assignment.title}>
        <span className={styles.typeBadge}>{assignment.type}</span>
        <span className={styles.dueTime}>
          {t('assignment.dueTime')}: {new Date(assignment.dueTime).toLocaleString()}
        </span>
      </Header>

      <div className={styles.contentContainer}>
        <div className={styles.contentArea}>
          <PropertyForm title={`${t('assignmentReview.submission')} - ${studentName}`} transparent>
            {submission ? (
              <>
                <ReactMarkdown>{submission.submissionContent}</ReactMarkdown>

                {submissionFiles.length > 0 && (
                  <FileSection
                    files={submissionFiles}
                    uploadFunction={async () => 0}
                    onUploaded={() => { }}
                    disabled
                  />
                )}
              </>
            ) : (
              <div className={styles.noSubmission}>
                {t('assignmentReview.noSubmission')}
              </div>
            )}
          </PropertyForm>

          <div className={styles.verticalDivider} />

          <PropertyForm title={t('assignmentReview.grading')} transparent>
            {submission ? (
              <ReviewSection submissionId={submission.id} />
            ) : (
              <div className={styles.noSubmission}>
                {t('assignmentReview.noSubmission')}
              </div>
            )}
          </PropertyForm>
        </div>
      </div>
    </div>
  );
};
