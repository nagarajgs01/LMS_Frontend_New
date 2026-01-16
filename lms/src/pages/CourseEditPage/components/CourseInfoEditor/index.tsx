import React from "react";
import {useTranslation} from "react-i18next";
import RichTextEditor from "@/components/RichTextEditor";
import styles from "./styles.module.scss";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";

export const CourseInfoEditor: React.FC = () => {
  const {t} = useTranslation("course");
  const {courseInfo} = useCourseUnitsStore();
  
  return (
    <div className={styles.courseInfoEditor}>
      <div className={styles.formSection}>
        <label className={styles.formLabel}>
          {t('addContent.courseName')}
          <input
            type="text"
            value={courseInfo.name || ''}
            onChange={(e) => {
              // TODO
            }}
            className={styles.textInput}
            placeholder={t('addContent.untitledCourse')}
          />
        </label>
        
        <label className={styles.formLabel}>
          {t('addContent.courseCode')}
          <input
            type="text"
            value={courseInfo.courseCode || ''}
            onChange={(e) => {
              // TODO
            }}
            className={styles.textInput}
          />
        </label>
      </div>
      
      <div className={styles.richEditorSection}>
        <h4 className={styles.sectionTitle}>
          {t('addContent.courseDescription')}
        </h4>
        <RichTextEditor
          content={courseInfo.contents[0].content}
          onChange={(contents: string) => {
            // TODO
          }}
        />
      </div>
    </div>
  );
};