import React from "react";
import styles from "./AssignmentSettingsSection.module.scss";
import {AssignmentSettings} from "../../../../types";

interface AssignmentSettingsSectionProps {
  settings: AssignmentSettings;
  onSettingsChange: <K extends keyof AssignmentSettings>(field: K, value: AssignmentSettings[K]) => void;
}

export const AssignmentSettingsSection: React.FC<AssignmentSettingsSectionProps> = ({
                                                                               settings,
                                                                               onSettingsChange,
                                                                             }) => (
  <div className={styles.settingsSection}>
    <h3 className={styles.settingsTitle}>作业设置</h3>
    
    <div className={styles.settingsGrid}>
      <label className={styles.settingItem}>
        <input
          type="checkbox"
          checked={settings.allowLateSubmission}
          onChange={(e) => onSettingsChange('allowLateSubmission', e.target.checked)}
          className={styles.settingCheckbox}
        />
        <div className={styles.settingContent}>
          <span className={styles.settingText}>允许迟交</span>
          <span className={styles.settingHint}>学生可以在截止时间后提交作业</span>
        </div>
      </label>
      
      <div className={styles.settingItem}>
        <div className={styles.settingContent}>
          <span className={styles.settingText}>允许重新提交次数</span>
          <span className={styles.settingHint}>学生可以重新提交作业的最大次数</span>
        </div>
        <div className={styles.resubmissionControl}>
          <button
            type="button"
            onClick={() => onSettingsChange('allowedResubmissionCount', Math.max(0, settings.allowedResubmissionCount - 1))}
            className={styles.resubmissionButton}
            disabled={settings.allowedResubmissionCount === 0}
          >
            -
          </button>
          <input
            type="number"
            min="0"
            max="10"
            value={settings.allowedResubmissionCount}
            onChange={(e) => onSettingsChange('allowedResubmissionCount', parseInt(e.target.value) || 0)}
            className={styles.resubmissionInput}
          />
          <button
            type="button"
            onClick={() => onSettingsChange('allowedResubmissionCount', Math.min(10, settings.allowedResubmissionCount + 1))}
            className={styles.resubmissionButton}
            disabled={settings.allowedResubmissionCount === 10}
          >
            +
          </button>
        </div>
      </div>
    </div>
  </div>
);