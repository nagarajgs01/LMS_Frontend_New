import React, {useMemo, useState} from "react";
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
  
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  
  const unit = useMemo(() => {
    const u = courseInfo.courseUnits[activeUnitIndex];
    setTitle(u.title);
    setDescription(u.description);
    return u;
  }, [courseInfo.courseUnits, activeUnitIndex, setTitle, setDescription]);
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      updateCourseUnit(unit.index, {title, description});
    } else if (e.key === 'Escape') {
      setTitle(unit.title);
      setDescription(unit.description);
    }
  };
  
  return (
    <div className={styles.unitEditor}>
      <div className={styles.unitHeader}>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          className={styles.unitTitleInput}
          placeholder={t('detail.unitPlaceholder')}
        />
      </div>
      
      <div className={styles.unitDescription}>
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
          }}
          onKeyDown={handleKeyDown}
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