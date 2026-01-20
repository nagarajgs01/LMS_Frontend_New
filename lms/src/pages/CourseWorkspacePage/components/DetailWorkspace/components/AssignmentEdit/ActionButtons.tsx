import React from "react";
import styles from "./ActionButtons.module.scss";

interface ActionButtonsProps {
  onCancel: () => void;
  onSave: () => void;
  isSaving: boolean;
  isDirty: boolean;
  disabled?: boolean;
  cancelText: string;
  saveText: string;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
                                                              onCancel,
                                                              onSave,
                                                              isSaving,
                                                              isDirty,
                                                              disabled = false,
                                                              cancelText,
                                                              saveText,
                                                            }) => (
  <div className={styles.footerContainer}>
    <div className={styles.errorMessage} id="assignment-error"></div>
    <div className={styles.buttonGroup}>
      <button
        type="button"
        className={styles.cancelButton}
        onClick={onCancel}
        disabled={isSaving}
      >
        {cancelText}
      </button>
      <button
        type="button"
        className={styles.saveButton}
        onClick={onSave}
        disabled={disabled || isSaving || !isDirty}
      >
        {isSaving ? (
          <>
            <span className={styles.spinner}></span>
            保存中...
          </>
        ) : (
          saveText
        )}
      </button>
    </div>
  </div>
);