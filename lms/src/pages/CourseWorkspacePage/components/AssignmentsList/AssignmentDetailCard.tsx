import React, { useCallback, useEffect, useState } from "react";
import styles from "./AssignmentDetailCard.module.scss";
import { useTranslation } from "react-i18next";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import { assignmentApiService } from "@/apis/services/assignment-api";
import { V2ApiClient8083 } from "@/apis/v2-api-client-8083";
import { FileBlock } from "@/components/FileSection/FileBlock";
import { FileView } from "@/types/file";
import { FileResponse } from "@/apis/types/assignment";

interface AssignmentDetailCardProps {
  assignmentId: number;
  onClose: () => void;
}

const getBadgeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    homework: styles.homeworkBadge,
    quiz: styles.quizBadge,
    project: styles.projectBadge,
    exam: styles.examBadge,
    lab: styles.labBadge,
  };
  return colorMap[type.toLowerCase()] || styles.defaultBadge;
};

const toFileView = (f: FileResponse): FileView => ({
  id: f.id,
  filename: (f as any).fileName ?? f.filename,
  mimeType: f.mimeType,
  fileSize: f.fileSize,
  updatedAt: new Date(f.updatedAt),
  filePath: f.filePath,
});

export const AssignmentDetailCard: React.FC<AssignmentDetailCardProps> = ({
  assignmentId,
  onClose,
}) => {
  const { t } = useTranslation("course");
  const { get, role, openDetailWorkspace } = useCourseWorkspaceStore();

  const assignment = get("assignments", assignmentId);

  const [files, setFiles] = useState<FileView[]>([]);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState(assignment?.description || "");

  const handleFileOpen = useCallback(async (file: FileView) => {
    try {
      const response = await V2ApiClient8083.getClient().get(
        `/v2/assignments/download/assignmentFile`,
        {
          params: { fileId: file.id },
          responseType: "blob",
        },
      );
      const blob = new Blob([response.data], { type: file.mimeType });
      const url = URL.createObjectURL(blob);

      const isPdf =
        file.mimeType === "application/pdf" ||
        file.filename?.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        window.open(url, "_blank");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = file.filename || "download";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      console.error("Failed to download file:", err);
    }
  }, []);

  const handleFileDownload = useCallback(async (file: FileView) => {
    try {
      const response = await V2ApiClient8083.getClient().get(
        `/v2/assignments/download/assignmentFile`,
        {
          params: { fileId: file.id },
          responseType: "blob",
        },
      );
      const blob = new Blob([response.data], { type: file.mimeType });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.filename || "download";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      console.error("Failed to download file:", err);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    assignmentApiService
      .getAssignmentForEdit(assignmentId)
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        if (data.description) setDescription(data.description);
        setFiles((data.attachments || []).map(toFileView));
      })
      .catch((err) => {
        console.error("Failed to load assignment details:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assignmentId]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleViewDetails = () => {
    onClose();
    if (role === "teacher") {
      openDetailWorkspace({
        type: "teacher-assignment-review",
        query: { assignmentId },
      });
    } else {
      openDetailWorkspace({
        type: "student-assignment",
        query: { assignmentId },
      });
    }
  };

  const formattedDueTime = assignment?.dueTime
    ? new Date(assignment.dueTime).toLocaleString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {assignment?.title || t("assignment.untitled")}
          </h2>
          <button onClick={onClose} className={styles.closeButton}>
            &times;
          </button>
        </div>

        <div className={styles.body}>
          {/* Due time */}
          <div className={styles.metaRow}>
            <div className={styles.metaLabel}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              <span>{t("assignment.dueTime") || "Due time"}</span>
            </div>
            <span className={styles.metaValue}>{formattedDueTime || "—"}</span>
          </div>

          {/* Type */}
          <div className={styles.metaRow}>
            <div className={styles.metaLabel}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
              <span>{t("assignment.type") || "Type"}</span>
            </div>
            <span className={`${styles.typeBadge} ${getBadgeColor(assignment?.type || "")}`}>
              {assignment?.type || "—"}
            </span>
          </div>

          <div className={styles.divider} />

          {/* Description */}
          <div className={styles.descriptionSection}>
            <span className={styles.sectionLabel}>
              {t("assignment.description") || "Description"}
            </span>
            {description ? (
              <div className={styles.description}>{description}</div>
            ) : (
              <span className={styles.emptyDescription}>
                {t("assignment.noDescription") || "No description"}
              </span>
            )}
          </div>

          {/* Files */}
          <div className={styles.filesSection}>
            <span className={styles.sectionLabel}>
              {t("assignment.attachments") || "Attachments"}
            </span>
            {loading ? (
              <span className={styles.loadingText}>
                {t("common.loading") || "Loading..."}
              </span>
            ) : files.length > 0 ? (
              <div className={styles.filesList}>
                {files.map((file) => (
                  <FileBlock key={file.id} block={file} disabled onOpen={handleFileOpen} onDownload={handleFileDownload} />
                ))}
              </div>
            ) : (
              <span className={styles.noFiles}>
                {t("assignment.noAttachments") || "No attachments"}
              </span>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.detailButton} onClick={handleViewDetails}>
            {t("assignment.viewDetails") || "View Details"}
          </button>
        </div>
      </div>
    </div>
  );
};
