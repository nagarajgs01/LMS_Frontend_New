import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./Editor.module.scss";
import AssignmentsList from "../AssignmentsList";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import FileUploadBox from "../../../../components/FileSection/FileUploadBox";
import { FileView } from "@/types/file";
import { FileBlock } from "@/components/FileSection/FileBlock";
import { FileDisplay } from "@/components/FileSection/FileDisplay";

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

  const handleDelete = (file: FileView) => {
    setWeeklyFiles((prev) =>
      prev.filter((f) => f.id !== file.id)
    );
  };

  // Mock upload function (until backend is ready)
  const mockUploadFunction = async (
    file: File,
    abortSignal: AbortSignal
  ): Promise<number> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return Date.now();
  };

  const removeFile = (fileId: number) => {
    setWeeklyFiles((prev) =>
      prev.filter((file) => file.id !== fileId)
    );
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
            uploadFunction={mockUploadFunction}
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