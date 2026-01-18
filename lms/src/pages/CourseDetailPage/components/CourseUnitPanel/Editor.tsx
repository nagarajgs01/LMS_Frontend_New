import React, {useMemo} from "react";
import {useTranslation} from "react-i18next";
import styles from "./Editor.module.scss";
import AssignmentsList from "../AssignmentsList";
import {useCourseDetail} from "@/pages/CourseDetailPage/contexts/useCourseDetail";

export const Editor: React.FC = () => {
  const {t} = useTranslation("course");
  const {useCourseEditStore} = useCourseDetail();
  const {
    courseInfo,
    activeUnitIndex,
    updateCourseUnit
  } = useCourseEditStore();
  
  const unit = useMemo(() => {
    return courseInfo.courseUnits[activeUnitIndex];
  }, [courseInfo.courseUnits, activeUnitIndex]);
  
  return (
    <div className={styles.unitEditor}>
      <div className={styles.unitHeader}>
        <input
          type="text"
          value={unit.title}
          onChange={(e) => {
            updateCourseUnit(unit.index, {title: e.target.value});
          }}
          className={styles.unitTitleInput}
          placeholder={t('detail.unitPlaceholder')}
        />
      </div>
      
      <div className={styles.unitDescription}>
        <textarea
          value={unit.description}
          onChange={(e) => {
            updateCourseUnit(unit.index, {description: e.target.value});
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
export default Editor;