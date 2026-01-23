import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./SettingsSection.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {PropertyRow} from "@/components/PropertyRow";
import {PropertyForm} from "@/components/PropertyForm";
import {IntegerInput} from "@/components/IntegerInput";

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
        <IntegerInput
          value={assignment.settings.allowedResubmissionCount}
          onUpdate={(value) => {
            update("assignments", assignment.id, {
              settings: {
                allowedResubmissionCount: value,
                allowLateSubmission: assignment.settings.allowLateSubmission,
              }
            });
          }}/>
      </PropertyRow>
    </PropertyForm>
  );
};