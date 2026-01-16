import React, {Suspense} from 'react';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import {useCourseEdit} from './hooks/useCourseEdit';
import {useCourseUnitsStore} from './store/useCourseUnitsStore';
import styles from './styles.module.scss';
import CourseUnitManager from "./components/CourseUnitManager";
import AssignmentsList from "./components/AssignmentsList";
import RichTextEditor from "@/components/RichTextEditor";

const CourseEditPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("course");
  const {
    isEdit,
    courseInfo,
    handleCreate,
    handleUpdate,
  } = useCourseEdit();
  const { activeUnitIndex } = useCourseUnitsStore();
  
  return (
    <Suspense fallback={
      <div className={styles.loadingOverlay}>
        <div className={styles.loadingSpinner} />
      </div>
    }>
      <div className={styles.container}>
        <div className={styles.header}>
          <button
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className={styles.titleContainer}>
            <span className={`${styles.courseTitle} ${!courseInfo.name ? styles.placeholderTitle : ''}`}>
              {courseInfo.name || t('addContent.untitledCourse')}
            </span>
            <svg className={styles.titleArrow} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
          
          <div className={styles.headerActions}>
            <LanguageSwitcher />
            <button
              className={styles.cancelButton}
              onClick={() => navigate(-1)}
            >
              {t("addContent.cancelButton")}
            </button>
            <button
              className={styles.publishButton}
              onClick={() => isEdit ? handleUpdate() : handleCreate()}
            >
              {isEdit ? t("addContent.saveButton") : t("addContent.publishButton")}
            </button>
          </div>
        </div>
        
        <div className={styles.contentArea}>
          <CourseUnitManager />
          <div className={styles.rightColumn}>
            <h3 className={styles.courseContentTitle}>
              {activeUnitIndex !== null ? t("assignments.title") : t("addContent.courseSummaryTitle")}
            </h3>
            <div className={styles.editorContainer}>
              {activeUnitIndex !== null ? <AssignmentsList /> : <RichTextEditor />}
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  );
};

export default CourseEditPage;