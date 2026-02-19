import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./Editor.module.scss";
import AssignmentsList from "../AssignmentsList";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";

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


  const isEditable = React.useMemo(() => {
    return workspaceMode === "edit" || workspaceMode === "create";
  }, [workspaceMode]);

  const unit = React.useMemo(() => {
    const u = get("courseUnits", activeUnitId);
    if (!u) throw new Error("Unknown course unit");
    return u;
  }, [activeUnitId, get]);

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

      <div className={styles.assignmentsSection}>
        <AssignmentsList activeUnitId={activeUnitId} />
      </div>
    </div>
  );
};
export default Editor;