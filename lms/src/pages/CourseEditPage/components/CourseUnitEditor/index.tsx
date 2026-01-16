import {Assignment} from "@/pages/CourseEditPage/types";
import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./styles.module.scss";
import {v4} from "uuid";
import AssignmentsList from "@/pages/CourseEditPage/components/AssignmentsList";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";

export const CourseUnitEditor: React.FC = () => {
  const {t} = useTranslation("course");
  const {courseUnits, activeUnitIndex, addAssignment} = useCourseUnitsStore();
  const unit = courseUnits[activeUnitIndex];
  
  return (
    <div className={styles.unitEditor}>
      <div className={styles.unitHeader}>
        <input
          type="text"
          value={unit.name}
          onChange={(e) => {
            // TODO
          }}
          className={styles.unitTitleInput}
          placeholder={t('detail.unitPlaceholder')}
        />
        <input
          type="text"
          value={unit.title}
          onChange={(e) => {
            // TODO
          }}
          className={styles.unitSubtitleInput}
          placeholder={t('detail.unitPlaceholder')}
        />
      </div>
      
      <div className={styles.unitDescription}>
        <textarea
          value={unit.description}
          onChange={(e) => {
            // TODO
          }}
          className={styles.textarea}
          placeholder={t('form.descriptionLabel')}
          rows={3}
        />
      </div>
      
      <div className={styles.assignmentsSection}>
        <AssignmentsList/>
      </div>
    </div>
  );
};
export default CourseUnitEditor;