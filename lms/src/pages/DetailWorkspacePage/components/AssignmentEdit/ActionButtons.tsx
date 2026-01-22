import React from "react";
import styles from "./ActionButtons.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {useTranslation} from "react-i18next";

export const ActionButtons: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {
    isSaving,
    isDirty,
    saveAssignment,
  } = useAssignmentEditStore();
  
  return (
    <div className={styles.footerContainer}>
      <div className={styles.errorMessage} id="assignment-error"></div>
      <div className={styles.buttonGroup}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={() => {
          }}
          disabled={isSaving}
        >
          {t("assignmentModal.cancelButton")}
        </button>
        <button
          type="button"
          className={styles.saveButton}
          onClick={saveAssignment}
          disabled={isSaving || !isDirty}
        >
          {isSaving ? (
            <>
              <span className={styles.spinner}></span>
              {t('assignmentEdit.saving')}
            </>
          ) : (
            t("assignmentModal.saveButton")
          )}
        </button>
      </div>
    </div>
  );
};