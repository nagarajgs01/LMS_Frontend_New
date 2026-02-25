import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./Editor.module.scss";
import AssignmentsList from "../AssignmentsList";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import FileUploadBox from "../../../../components/FileSection/FileUploadBox";
import { FileView } from "@/types/file";
import { FileBlock } from "@/components/FileSection/FileBlock";
import { FileDisplay } from "@/components/FileSection/FileDisplay";
import { courseApiService } from "@/apis/services/course-api";

interface EditorProps {
  activeUnitId: number;
}

export const Editor: React.FC<EditorProps> = ({
  activeUnitId,
}) => {
  const { t } = useTranslation("course");
  const { get, workspaceMode, commitUnitDraft } = useCourseWorkspaceStore();


  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftDescription, setDraftDescription] = React.useState("");

  const [weeklyFiles, setWeeklyFiles] = React.useState<FileView[]>([]);
  const [showAllFiles, setShowAllFiles] = React.useState(false);

  const isEditable = React.useMemo(() => {
    return workspaceMode === "edit" || workspaceMode === "create";
  }, [workspaceMode]);

  const unit = React.useMemo(() => {
    const u = get("courseUnits", activeUnitId);
    if (!u) throw new Error("Unknown course unit");
    return u;
  }, [activeUnitId, get]);

  React.useEffect(() => {
    const fetchFiles = async () => {
      try {
        const res = await courseApiService.getCourseUnitFiles(unit.id);
        const data = res?.data?.data ?? [];

        const mapped: FileView[] = data.map((f: any) => ({
          id: f.id,
          filename: f.fileName,
          fileSize: f.fileSize,
          mimeType: f.mimeType,
          createdAt: f.createdAt ? new Date(f.createdAt) : new Date(),
          uploadStatus: "done",
          uploadProgress: 100,
        }));

        setWeeklyFiles(mapped);
      } catch (err) {
        console.error("Failed to fetch weekly files", err);
      }
    };

    if (unit?.id) {
      fetchFiles();
    }
  }, [unit.id]);



  const filesToDisplay = showAllFiles
    ? weeklyFiles
    : weeklyFiles.slice(0, 2);

  const shouldShowToggle = weeklyFiles.length > 2;

  React.useEffect(() => {
    setDraftTitle(unit.title);
    setDraftDescription(unit.description);
  }, [unit.id]);

  React.useEffect(() => {
    if (workspaceMode === "edit") {
      setDraftTitle(unit.title);
      setDraftDescription(unit.description);
    }
  }, [workspaceMode]);
  const handleUploadStart = (fileInfo: FileView) => {
    setWeeklyFiles((prev) => [...prev, fileInfo]);
  };

  const handleUploadSucceed = (
    tempId: number,
    uploadedFileId: number
  ) => {
    setWeeklyFiles((prev) =>
      prev.map((file) =>
        file.id === tempId
          ? {
            ...file,
            id: uploadedFileId,
            uploadStatus: "done",
          }
          : file
      )
    );
  };

  const handleUploadError = (tempId: number, error: Error) => {
    setWeeklyFiles((prev) =>
      prev.map((file) =>
        file.id === tempId
          ? { ...file, uploadStatus: "error" }
          : file
      )
    );
  };

  const handleDelete = async (file: FileView) => {
    try {
      await courseApiService.deleteCourseUnitFile(file.id);

      setWeeklyFiles((prev) =>
        prev.filter((f) => f.id !== file.id)
      );
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const uploadFunction = async (
    file: File,
    abortSignal: AbortSignal
  ): Promise<number> => {
    const res = await courseApiService.uploadCourseUnitFile(
      unit.id,
      file,
      abortSignal
    );

    const uploadedId = res?.data?.data;

    const refresh = await courseApiService.getCourseUnitFiles(unit.id);
    const refreshedData = refresh?.data?.data ?? [];

    const mapped: FileView[] = refreshedData.map((f: any) => ({
      id: f.id,
      filename: f.fileName,
      fileSize: f.fileSize,
      mimeType: f.mimeType,
      createdAt: f.createdAt ? new Date(f.createdAt) : new Date(),
      uploadStatus: "done",
      uploadProgress: 100,
    }));

    setWeeklyFiles(mapped);

    return uploadedId;
  };

  return (
    <div className={styles.unitEditor}>
      <div className={styles.unitHeader}>
        <input
          type="text"
          value={draftTitle}
          disabled={!isEditable}
          onChange={(e) => {
            if (!isEditable) return;
            setDraftTitle(e.target.value);
          }}
          onBlur={() => {
            if (!isEditable) return;

            commitUnitDraft(unit.id, {
              title: draftTitle,
              description: draftDescription,
            });
          }}
          className={styles.unitTitleInput}
          placeholder={t('detail.unitPlaceholder')}
        />
      </div>

      <div className={styles.unitDescription}>
        <textarea
          value={draftDescription}
          disabled={!isEditable}
          onChange={(e) => {
            if (!isEditable) return;
            setDraftDescription(e.target.value);
          }}
          onBlur={() => {
            if (!isEditable) return;

            commitUnitDraft(unit.id, {
              title: draftTitle,
              description: draftDescription,
            });
          }}
          className={styles.textarea}
          placeholder={t('form.descriptionLabel')}
          rows={3}
        />

      </div>

      <div className={styles.weeklyContentSection}>
        <h3 className={styles.sectionTitle}>
          {t("weeklyContent.title", "Weekly Course Content")}
        </h3>

        {isEditable && (
          <FileUploadBox
            uploadFunction={uploadFunction}
            onUploadStart={handleUploadStart}
            onUploadSucceed={handleUploadSucceed}
            onUploadError={handleUploadError}
          />
        )}

        {weeklyFiles.length === 0 ? (
          <div className={styles.emptyState}>
            No weekly content available.
          </div>
        ) : (
          <>
            <div className={styles.fileListWrapper}>
              {filesToDisplay.map((file) =>
                isEditable ? (
                  <FileBlock
                    key={file.id}
                    block={file}
                    disabled={!isEditable}
                    onDelete={handleDelete}
                  />
                ) : (
                  <FileDisplay key={file.id} file={file} />
                )
              )}
            </div>

            {shouldShowToggle && (
              <div className={styles.showMoreWrapper}>
                <button
                  type="button"
                  className={styles.showMoreButton}
                  onClick={() => setShowAllFiles((prev) => !prev)}
                >
                  {showAllFiles
                    ? "Show Less"
                    : `Show More (${weeklyFiles.length - 2} more files)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className={styles.assignmentsSection}>
        <AssignmentsList activeUnitId={activeUnitId} />
      </div>
    </div>
  );
};
export default Editor;