import React from "react";
import {useTranslation} from "react-i18next";
import {FileSection} from "@/components/FileSection";
import styles from "./index.module.scss";
import {useAssignmentEditStore} from "../../stores/useAssignmentEditStore";
import {ActionButtons} from "./ActionButtons";
import {PropertyRow} from "@/components/PropertyRow";
import {PropertyForm} from "@/components/PropertyForm";
import {RichTextEditor} from "@/components/RichTextEditor";
import {IntegerInput} from "@/components/IntegerInput";

const DOCUMENT_CATEGORIES = ["Homework", "Lab", "Project", "Others"];

export const AssignmentEdit: React.FC = () => {
  const {t} = useTranslation();
  
  const {update, assignment} = useAssignmentEditStore();
  
  return (
    <form
      className={styles.container}
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <div className={styles.titleContainer}>
        <input
          type="text"
          value={assignment.title}
          onChange={(e) => {
            update("assignments", assignment.id, {
              title: e.target.value,
            })
          }}
          placeholder={t("pages/DetailWorkspacePage:titlePlaceholder")}
          className={styles.titleInput}
          maxLength={50}
        />
      </div>
      
      <PropertyForm title={t("pages/DetailWorkspacePage:basics")}>
        <PropertyRow title={t("pages/DetailWorkspacePage:dueTimeLabel")}>
          <input
            type="datetime-local"
            value={assignment.dueTime.toString()}
            onChange={(e) => {
              update("assignments", assignment.id, {dueTime: new Date(e.target.value)});
            }}
            className={styles.datetimeInput}
            min={new Date().toISOString().slice(0, 16)}
            required
          />
        </PropertyRow>
        
        <PropertyRow title={t("pages/DetailWorkspacePage:typeLabel")}>
          <select
            value={assignment.type}
            onChange={(e) => {
              update("assignments", assignment.id, {type: e.target.value});
            }}
            className={styles.typeSelect}
          >
            {DOCUMENT_CATEGORIES.map((type) => (
              <option key={type} value={type}>
                {t(`pages/DetailWorkspacePage:categories.${type.toLowerCase()}`)}
              </option>
            ))}
          </select>
        </PropertyRow>
      </PropertyForm>
      
      <PropertyForm title={t('pages/DetailWorkspacePage:settings')}>
        <PropertyRow title={t('pages/DetailWorkspacePage:allowLateSubmission')}
                       description={t('pages/DetailWorkspacePage:allowLateSubmissionHint')}
        >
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
        <PropertyRow title={t('pages/DetailWorkspacePage:allowedResubmissionCount')}
                     description={t('pages/DetailWorkspacePage:allowedResubmissionCountHint')}
        >
          <IntegerInput value={assignment.settings.allowedResubmissionCount}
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
      
      <PropertyForm title={t('pages/DetailWorkspacePage:description')} transparent={true}>
        <RichTextEditor
          content={assignment.description}
          placeholder={t("pages/DetailWorkspacePage:placeholder")}
          onChange={(value) => {
            update("assignments", assignment.id, {
              description: value,
            })
          }}
        />
      </PropertyForm>
      
      <PropertyForm title={t('pages/DetailWorkspacePage:attachments')} transparent={true}>
        <FileSection
          files={[]}
          uploadFunction={async () => ""}
          onUploaded={() => {
          }}
        />
      </PropertyForm>
      
      <ActionButtons/>
    </form>
  );
};