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

  const {
    assignment,
    getRelated,
    load,
    addRelations,
    loadedSubmissionFiles,
    markSubmissionFilesLoaded,
  } = useAssignmentReviewStore();

  const [loadingFiles, setLoadingFiles] = React.useState(false);
  const [filesError, setFilesError] = React.useState<string | null>(null);

  const submissionFiles = React.useMemo(() => {
    if (!submission) return [];
    return getRelated("submissions", submission.id, "submissionFiles") as FileEntity[];
  }, [submission, getRelated]);

  React.useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!submission) return;

      if (loadedSubmissionFiles?.[submission.id]) return;

      setLoadingFiles(true);
      setFilesError(null);

      try {
        const res = await assignmentApiService.getAssignmentSubmissionFiles(
          assignment.id,
          submission.id
        );

        const files = res.data ?? [];

        for (const f of files as any[]) {
          const normalized = {
            ...f,
            filename: f.filename ?? f.fileName ?? "",
          };

          load("files", normalized);
          addRelations("submissionFiles", submission.id, [normalized.id]);
        }

        markSubmissionFilesLoaded(submission.id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (!cancelled) setFilesError(msg);
      } finally {
        if (!cancelled) setLoadingFiles(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [submission?.id, assignment.id, loadedSubmissionFiles, load, addRelations, markSubmissionFilesLoaded]);

  const fileViews: FileView[] = React.useMemo(() => {
    return (submissionFiles ?? []).map((f: any) => ({
      id: f.id,
      filename: f.filename ?? "",
      mimeType: f.mimeType ?? "",
      fileSize: f.fileSize ?? 0,
      updatedAt: f.updatedAt ? new Date(f.updatedAt) : new Date(),
      uploadStatus: "success",
      uploadProgress: 100,
    }));
  }, [submissionFiles]);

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

                {loadingFiles && <div style={{ marginTop: 8 }}>Loading files...</div>}
                {filesError && <div style={{ marginTop: 8, color: "#e53e3e" }}>{filesError}</div>}

                {!loadingFiles && !filesError && fileViews.length > 0 && (
                  <FileSection
                    files={fileViews}
                    uploadFunction={async () => 0}
                    onUploaded={() => { }}
                    disabled
                    onOpen={onOpenFile}
                  />
                )}

                {!loadingFiles && !filesError && fileViews.length === 0 && (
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
