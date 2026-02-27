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
  const { get, workspaceMode, commitUnitDraft, stageFileDelete } = useCourseWorkspaceStore();
  const {
    create,
    delete: deleteEntity,
    addRelations,
    removeRelations,
    getRelated,
    load,
  } = useCourseWorkspaceStore();

  const relationsVersion = useCourseWorkspaceStore(state => state.__relations);

  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftDescription, setDraftDescription] = React.useState("");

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
        const data = res?.data ?? [];
     
        data.forEach((f: any) => {
          const existing = get("files", f.id);
  
          if (!existing) {
            load("files", {
              id: f.id,
              filename: f.fileName,
              fileSize: f.fileSize,
              mimeType: f.mimeType,
              filePath: f.filePath,
              createdAt: new Date(f.createdAt),
              updatedAt: new Date(f.updatedAt),
            });
          }
  
          addRelations("courseUnitFiles", unit.id, [f.id]);
        });
  
      } catch (err) {
        console.error("Failed to fetch weekly files", err);
      }
    };
  
    if (unit?.id) {
      fetchFiles();
    }
  }, [unit.id]);

  const unitFiles = React.useMemo(() => {
    return getRelated("courseUnits", unit.id, "courseUnitFiles");
  }, [unit.id, relationsVersion]);

  const filesToDisplay = showAllFiles
    ? unitFiles
    : unitFiles.slice(0, 2);

  const shouldShowToggle = unitFiles.length > 2;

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


const handleDelete = (file: any) => {
  removeRelations("courseUnitFiles", unit.id, [file.id]);
  stageFileDelete(file.id);
};

  const uploadFunction = async (
    file: File,
    abortSignal: AbortSignal
  ): Promise<number> => {

    const newFile = create("files", {
      filename: file.name,
      fileSize: file.size,
      mimeType: file.type,
      filePath: "",
      _rawFile: file,
    });

    addRelations("courseUnitFiles", unit.id, [newFile.id]);

    return newFile.id;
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
          />
        )}

        {unitFiles.length === 0 ? (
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
                    : `Show More (${unitFiles.length - 2} more files)`}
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