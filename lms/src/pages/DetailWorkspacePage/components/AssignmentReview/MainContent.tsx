import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./MainContent.module.scss";
import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { Header } from "@/components/HeaderArea";
import { ReviewSection } from "./ReviewSection";
import { PropertyForm } from "@/components/PropertyForm";
import ReactMarkdown from "react-markdown";
import { FileEntity, SubmissionEntity } from "@/pages/DetailWorkspacePage/config";
import { FileView } from "@/types/file";
import { FilePreviewer } from "@/components/FilePreviewer";
import { assignmentApiService } from "@/apis/services/assignment-api";

interface MainContentProps {
  studentName: string;
  submission: SubmissionEntity | null;
}

export const MainContent: React.FC<MainContentProps> = ({ studentName, submission }) => {
  const { t } = useTranslation("detailWorkspace");
  const { assignment, getRelated, load } = useAssignmentReviewStore();


  const initialPublished = Boolean((assignment as any)?.gradePublish === 1);
  const [published, setPublished] = React.useState<boolean>(initialPublished);
  const [publishing, setPublishing] = React.useState(false);
  const [publishError, setPublishError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPublished(Boolean((assignment as any)?.gradePublish === 1));
  }, [assignment?.id, (assignment as any)?.gradePublish]);

  const handleTogglePublish = async () => {
    const assignmentId = assignment?.id;
    if (!assignmentId || assignmentId <= 0) {
      setPublishError(`Invalid assignmentId: ${assignmentId}`);
      return;
    }

    const next = published ? 0 : 1;
    setPublishing(true);
    setPublishError(null);

    try {
      const res = await assignmentApiService.setGradePublish(assignmentId, next);
      if (res.code !== 200) {
        throw new Error(res.message || `Publish failed (code ${res.code})`);
      }

      setPublished(next === 1);

      load("assignments", {
        ...(assignment as any),
        gradePublish: next,
        updatedAt: new Date(),
      } as any);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setPublishError(msg);
    } finally {
      setPublishing(false);
    }
  };


  const submissionFiles = React.useMemo(() => {
    if (!submission) return [];
    return (getRelated("submissions", submission.id, "submissionFiles") as FileEntity[]) ?? [];
  }, [submission, getRelated]);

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


  const [previewIndex, setPreviewIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    setPreviewIndex(null);
  }, [submission?.id]);

  const handlePreview = (index: number) => {
    setPreviewIndex(index);
  };

  const handleDownload = async (file: FileView) => {

    try {
      const url = assignmentApiService.getAssignmentFileDownloadUrl(file.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className={styles.mainContent}>
      <Header title={assignment.title}>
        <span className={styles.typeBadge}>{assignment.type}</span>

        <span className={styles.dueTime}>
          {t("assignment.dueTime")}: {new Date(assignment.dueTime).toLocaleString()}
        </span>

        <button
          type="button"
          onClick={handleTogglePublish}
          disabled={publishing}
          className={`${styles.publishButton} ${published ? styles.publishButtonActive : ""}`}
        >
          {publishing ? "Saving..." : published ? "Unpublish" : "Publish"}
        </button>
      </Header>

      {publishError && (
        <div style={{ marginTop: 8, color: "#e53e3e", fontSize: 13 }}>{publishError}</div>
      )}

      <div className={styles.contentContainer}>
        <div className={styles.contentArea}>
          <PropertyForm title={`${t("assignmentReview.submission")} - ${studentName}`} transparent>
            {submission ? (
              <>
                <ReactMarkdown>{submission.submissionContent}</ReactMarkdown>

                {fileViews.length > 0 ? (
                  <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                    {fileViews.map((f, idx) => (
                      <div
                        key={f.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          border: "1px solid rgba(0,0,0,0.08)",
                          borderRadius: 10,
                          padding: "10px 12px",
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          <div style={{ fontWeight: 600 }}>
                            {f.filename && f.filename.trim().length > 0 ? f.filename : "Unnamed file"}
                          </div>
                          <div style={{ opacity: 0.7, fontSize: 12 }}>
                            {(f.fileSize / (1024 * 1024)).toFixed(2)} MB{" "}
                            {f.mimeType ? `• ${f.mimeType}` : ""}
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handlePreview(idx)}
                            style={{
                              padding: "8px 10px",
                              borderRadius: 10,
                              border: "1px solid rgba(0,0,0,0.12)",
                              background: "white",
                              cursor: "pointer",
                              fontWeight: 600,
                            }}
                          >
                            Preview
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownload(f)}
                            style={{
                              padding: "8px 10px",
                              borderRadius: 10,
                              border: "1px solid rgba(0,0,0,0.12)",
                              background: "white",
                              cursor: "pointer",
                              fontWeight: 600,
                            }}
                          >
                            Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ opacity: 0.7, marginTop: 8 }}>No files.</div>
                )}

                {previewIndex !== null && fileViews.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <FilePreviewer
                      files={fileViews}
                      currentIndex={previewIndex}
                      onChangeIndex={setPreviewIndex}
                      onClose={() => setPreviewIndex(null)}
                      getFileUrl={(fileId) => assignmentApiService.getAssignmentFileDownloadUrl(fileId)}
                      downloadBlob={(fileId) => assignmentApiService.downloadAssignmentFileBlob(fileId)}
                    />
                  </div>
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