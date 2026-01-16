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
          placeholder={t('addContent.unitNamePlaceholder')}
        />
        <input
          type="text"
          value={unit.title}
          onChange={(e) => {
            // TODO
          }}
          className={styles.unitSubtitleInput}
          placeholder={t('addContent.unitTitlePlaceholder')}
        />
      </div>
      
      <div className={styles.unitDescription}>
        <textarea
          value={unit.description}
          onChange={(e) => {
            // TODO
          }}
          className={styles.textarea}
          placeholder={t('addContent.unitDescriptionPlaceholder')}
          rows={3}
        />
      </div>
      
      <div className={styles.assignmentsSection}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            {t('assignments.title')}
          </h4>
          <button
            className={styles.addButton}
            onClick={() => {
              const newAssignment: Assignment = {
                id: v4(),
                title: t('assignments.newAssignment'),
                type: 'homework',
                dueTime: '',
                unitId: unit.id,
                contents: []
              };
              addAssignment(activeUnitIndex, newAssignment);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            {t('assignments.addAssignment')}
          </button>
        </div>
        
        <AssignmentsList/>
      </div>
    </div>
  );
};

export default CourseUnitEditor;