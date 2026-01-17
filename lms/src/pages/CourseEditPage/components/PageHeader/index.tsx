import React, {useMemo} from "react";
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {useCourseEdit} from "../../hooks/useCourseEdit";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import styles from "./styles.module.scss";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const PageHeader: React.FC = () => {
  const navigate = useNavigate();
  const {t} = useTranslation("course");
  const {
    courseInfo,
  } = useCourseEdit();
  const {mode, setMode} = useCoursePageMode();
  
  const renderActionButtons = useMemo(() => {
    if (mode === "view") {
      return (
        <React.Fragment>
          <button className={styles.publishButton}>
            {t("detail.manageGroup")}
          </button>
          <button
            className={styles.publishButton}
            onClick={() => setMode("edit")}
          >
            {t("detail.editCourse")}
          </button>
        </React.Fragment>
      );
    }
    
    return (
      <React.Fragment>
        <button
          className={styles.cancelButton}
          onClick={() => setMode("view")}
        >
          {t("addContent.cancelButton")}
        </button>
        <button className={styles.publishButton}>
          {mode === "edit"
            ? t("addContent.saveButton")
            : t("addContent.publishButton")
          }
        </button>
      </React.Fragment>
    );
  }, [mode, t, navigate, setMode]);
  
  return (
    <div className={styles.header}>
      <button
        className={styles.backButton}
        onClick={() => navigate(-1)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
      </button>
      
      <div className={styles.titleContainer}>
        <span className={`${styles.courseTitle} ${!courseInfo.name ? styles.placeholderTitle : ''}`}>
          {courseInfo.name || t('addContent.untitledCourse')}
        </span>
        <svg className={styles.titleArrow} width="16" height="16" viewBox="0 0 24 24" fill="none"
             stroke="currentColor">
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </div>
      
      <div className={styles.headerActions}>
        <LanguageSwitcher/>
        {renderActionButtons}
      </div>
    </div>
  );
};

export default PageHeader;
