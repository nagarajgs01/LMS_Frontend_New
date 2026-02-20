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
import { FileView } from "@/types/file";
import { assignmentApiService } from "@/apis/services/assignment-api";

interface MainContentProps {
  studentName: string;
  submission: SubmissionEntity | null;
}

export const MainContent: React.FC<MainContentProps> = ({ studentName, submission }) => {
  const { t } = useTranslation("detailWorkspace");
  const { assignment, getRelated } = useAssignmentReviewStore();

  // ✅ 直接从 review API 的 store 关系里拿该 submission 的 files
  const submissionFiles = React.useMemo(() => {
    if (!submission) return [];
    return (getRelated("submissions", submission.id, "submissionFiles") as FileEntity[]) ?? [];
  }, [submission, getRelated]);

  // ✅ 显示用 FileView（注意 fileName 字段）
  const fileViews: FileView[] = React.useMemo(() => {
    return (submissionFiles ?? []).map((f: any) => ({
      id: f.id,
      filename: f.filename ?? f.fileName ?? "Unnamed file",
      mimeType: f.mimeType ?? "",
      fileSize: f.fileSize ?? 0,
      updatedAt: f.updatedAt ? new Date(f.updatedAt) : new Date(),
      uploadStatus: "success",
      uploadProgress: 100,
    }));
  }, [submissionFiles]);

  // ✅ 点击下载：用你新给的 download API（只需要 fileId）
  const onOpenFile = React.useCallback((file: FileView) => {
    const url = assignmentApiService.getAssignmentFileDownloadUrl(file.id);
    window.open(url, "_blank", "noopener,noreferrer");
  }, []);

  return (
    <div className={styles.mainContent}>
      <Header title={assignment.title}>
        <span className={styles.typeBadge}>{assignment.type}</span>
        <span className={styles.dueTime}>
          {t("assignment.dueTime")}: {new Date(assignment.dueTime).toLocaleString()}
        </span>
      </Header>

      <div className={styles.contentContainer}>
        <div className={styles.contentArea}>
          <PropertyForm title={`${t("assignmentReview.submission")} - ${studentName}`} transparent>
            {submission ? (
              <>
                <ReactMarkdown>{submission.submissionContent}</ReactMarkdown>

                {fileViews.length > 0 ? (
                  <FileSection
                    files={fileViews}
                    uploadFunction={async () => 0}
                    onUploaded={() => { }}
                    disabled
                    onOpen={onOpenFile}
                  />
                ) : (
                  <div style={{ opacity: 0.7, marginTop: 8 }}>No files.</div>
                )}
              </>
            ) : (
              <div className={styles.noSubmission}>{t("assignmentReview.noSubmission")}</div>
            )}
          </PropertyForm>

          <div className={styles.verticalDivider} />

          <PropertyForm title={t("assignmentReview.grading")} transparent>
            {submission ? (
              <ReviewSection submissionId={submission.id} />
            ) : (
              <div className={styles.noSubmission}>{t("assignmentReview.noSubmission")}</div>
            )}
          </PropertyForm>
        </div>
      </div>
    </div>
  );
};
