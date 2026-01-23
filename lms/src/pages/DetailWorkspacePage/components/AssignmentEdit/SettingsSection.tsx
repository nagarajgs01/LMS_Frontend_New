import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./SettingsSection.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {PropertyRow} from "@/components/PropertyRow";
import {PropertyForm} from "@/components/PropertyForm";

export const SettingsSection: React.FC = () => {
  const {t} = useTranslation("detailWorkspace");
  const {assignment, update} = useAssignmentEditStore();
  
  return (
    <PropertyForm title={t('assignmentEdit.settings')} columns={1}>
      <PropertyRow title={t('assignmentEdit.allowLateSubmission')}
                   description={t('assignmentEdit.allowLateSubmissionHint')}>
        <input
          type="checkbox"
          checked={assignment.settings.allowLateSubmission}
          onChange={(e) => {
            update("assignments", assignment.id, {
              settings: {
                allowedResubmissionCount: assignment.settings.allowedResubmissionCount,
                allowLateSubmission: e.target.checked,
              }
            });
          }}
          className={styles.settingCheckbox}
        />
      </PropertyRow>
      <PropertyRow title={t('assignmentEdit.allowedResubmissionCount')}
                   description={t('assignmentEdit.allowedResubmissionCountHint')}>
        <div className={styles.resubmissionControl}>
          <button
            type="button"
            onClick={() => {
              update("assignments", assignment.id, {
                settings: {
                  allowedResubmissionCount: Math.max(0, assignment.settings.allowedResubmissionCount - 1),
                  allowLateSubmission: assignment.settings.allowLateSubmission,
                }
              });
            }}
            className={styles.resubmissionButton}
            disabled={assignment.settings.allowedResubmissionCount === 0}
          >
            -
          </button>
          <input
            type="number"
            min="0"
            max="10"
            value={assignment.settings.allowedResubmissionCount}
            onChange={(e) => {
              update("assignments", assignment.id, {
                settings: {
                  allowedResubmissionCount: parseInt(e.target.value) || 0,
                  allowLateSubmission: assignment.settings.allowLateSubmission,
                }
              });
            }}
            className={styles.resubmissionInput}
          />
          <button
            type="button"
            onClick={() => {
              update("assignments", assignment.id, {
                settings: {
                  allowedResubmissionCount: Math.min(10, assignment.settings.allowedResubmissionCount + 1),
                  allowLateSubmission: assignment.settings.allowLateSubmission,
                }
              });
            }}
            className={styles.resubmissionButton}
            disabled={assignment.settings.allowedResubmissionCount === 10}
          >
            +
          </button>
        </div>
      </PropertyRow>
    </PropertyForm>
  );
};